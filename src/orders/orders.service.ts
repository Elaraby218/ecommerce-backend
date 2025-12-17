import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OrderStatus, ChangedBy, PaymentStatus } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, addressId: number) {
    // 1. Get Cart
    const cart = await this.prisma.cart.findUnique({
      where: { user_id: userId },
      include: { items: { include: { product: true } } },
    });

    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // 2. Calculate Total
    let total = 0;
    const orderItemsData = cart.items.map((item) => {
      total += Number(item.product.price) * item.quantity;
      return {
        product_id: item.product_id,
        quantity: item.quantity,
        price_at_purchase: item.product.price,
      };
    });

    // 3. Create Order
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          user_id: userId,
          address_id: addressId,
          total_price: total,
          status_history: {
            create: { status: 'PENDING', changed_by: 'SYSTEM', note: 'Order Created' },
          },
          items: {
            create: orderItemsData,
          },
        },
        include: { items: true },
      });

      // 4. Decrease Stock
      for (const item of cart.items) {
        await tx.inventory.update({
          where: { product_id: item.product_id },
          data: { stock_quantity: { decrement: item.quantity } },
        });
      }

      // 5. Clear Cart
      await tx.cartItem.deleteMany({ where: { cart_id: cart.id } });

      return order;
    });
  }

  async findAllUser(userId: number) {
    return this.prisma.order.findMany({
      where: { user_id: userId },
      include: { items: true, status_history: true },
      orderBy: { created_at: 'desc' },
    });
  }

  async findOneUser(userId: number, orderId: number) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { product: true } }, status_history: true, address: true },
    });
    if (!order || order.user_id !== userId) throw new NotFoundException('Order not found');
    return order;
  }

  // --- Admin ---

  async findAllAdmin(userId?: number) {
    // Check if filtering by user
    const where = userId ? { user_id: userId } : {};
    return this.prisma.order.findMany({
      where,
      include: { user: true, items: true },
      orderBy: { created_at: 'desc' },
    });
  }

  async findOneAdmin(orderId: number) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true, items: { include: { product: true } }, status_history: true, address: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async updateStatus(orderId: number, status: OrderStatus, adminId?: number, note?: string) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: orderId },
        data: { order_status: status },
      });

      await tx.orderStatusHistory.create({
        data: {
          order_id: orderId,
          status,
          changed_by: 'ADMIN',
          note: note || `Status updated to ${status}`,
        },
      });

      return order;
    });
  }

  async addNote(orderId: number, note: string) {
    return this.prisma.orderStatusHistory.create({
      data: {
        order_id: orderId,
        status: (await this.getOrderCurrentStatus(orderId)),
        changed_by: 'ADMIN',
        note,
      },
    });
  }

  async refund(orderId: number) {
    // Stub: In real app, trigger Stripe/PayPal refund here
    return this.prisma.$transaction(async (tx) => {
       await tx.order.update({
        where: { id: orderId },
        data: { payment_status: 'REFUNDED', order_status: 'CANCELLED' },
      });
      
      await tx.orderStatusHistory.create({
         data: {
           order_id: orderId,
           status: 'CANCELLED',
           changed_by: 'ADMIN',
           note: 'Refund Processed',
         }
      });
    });
  }
  
  private async getOrderCurrentStatus(orderId: number): Promise<OrderStatus> {
      const order = await this.prisma.order.findUnique({ where: { id: orderId } });
      return order?.order_status || 'PENDING';
  }
}
