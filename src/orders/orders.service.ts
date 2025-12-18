import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OrderStatus, ChangedBy, PaymentStatus } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, addressId: number, couponCode?: string) {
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

    // 3. Validate and Apply Coupon
    let couponId: number | undefined;
    let discountAmount = 0;

    if (couponCode) {
      const coupon = await this.prisma.coupon.findUnique({
        where: { code: couponCode.toUpperCase() },
      });

      if (!coupon) throw new BadRequestException('Invalid coupon code');
      if (!coupon.is_active) throw new BadRequestException('Coupon is not active');

      const now = new Date();
      if (now < coupon.start_date) throw new BadRequestException('Coupon is not yet valid');
      if (now > coupon.end_date) throw new BadRequestException('Coupon has expired');

      if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
        throw new BadRequestException('Coupon usage limit reached');
      }

      if (coupon.min_order_value && total < Number(coupon.min_order_value)) {
        throw new BadRequestException(`Minimum order value of ${coupon.min_order_value} required`);
      }

      // Calculate discount
      if (coupon.discount_type === 'PERCENTAGE') {
        discountAmount = (total * Number(coupon.discount_value)) / 100;
        if (coupon.max_discount && discountAmount > Number(coupon.max_discount)) {
          discountAmount = Number(coupon.max_discount);
        }
      } else {
        discountAmount = Number(coupon.discount_value);
      }

      discountAmount = Math.min(discountAmount, total);
      couponId = coupon.id;
    }

    // 4. Create Order
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          user_id: userId,
          address_id: addressId,
          coupon_id: couponId,
          total_price: total,
          discount_amount: discountAmount,
          status_history: {
            create: { status: 'PENDING', changed_by: 'SYSTEM', note: 'Order Created' },
          },
          items: {
            create: orderItemsData,
          },
        },
        include: { items: true, coupon: true },
      });

      // 5. Decrease Stock
      for (const item of cart.items) {
        await tx.inventory.update({
          where: { product_id: item.product_id },
          data: { stock_quantity: { decrement: item.quantity } },
        });
      }

      // 6. Increment Coupon Usage
      if (couponId) {
        await tx.coupon.update({
          where: { id: couponId },
          data: { used_count: { increment: 1 } },
        });
      }

      // 7. Clear Cart
      await tx.cartItem.deleteMany({ where: { cart_id: cart.id } });

      return {
        ...order,
        final_amount: total - discountAmount,
      };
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

  async findAllAdmin(filters?: {
    userId?: number;
    status?: string;
    paymentStatus?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const where: any = {};

    // Apply filters
    if (filters?.userId) {
      where.user_id = filters.userId;
    }
    if (filters?.status) {
      where.order_status = filters.status;
    }
    if (filters?.paymentStatus) {
      where.payment_status = filters.paymentStatus;
    }
    if (filters?.startDate || filters?.endDate) {
      where.created_at = {};
      if (filters.startDate) where.created_at.gte = new Date(filters.startDate);
      if (filters.endDate) where.created_at.lte = new Date(filters.endDate);
    }

    return this.prisma.order.findMany({
      where,
      include: { user: true, items: true, coupon: true },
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
