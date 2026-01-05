import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OrderStatus, ChangedBy, PaymentStatus } from '@prisma/client';
import { S3Service } from '../storage/s3.service';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private s3: S3Service,
  ) {}

  async create(
    userId: number,
    addressId: number,
    paymentMethod: string,
    couponCode?: string,
  ) {
    // 1. Get Cart
    const cart = await this.prisma.cart.findUnique({
      where: { user_id: userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
                },
              },
            },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // 2. Calculate Total and Check Currency Consistency
    let total = 0;
    const orderCurrency =
      cart.items.length > 0 ? cart.items[0].product.currency : 'USD';

    const orderItemsData = cart.items.map((item) => {
      if (item.product.currency !== orderCurrency) {
        throw new BadRequestException(
          'Multiple currencies in same order are not supported',
        );
      }
      total += Number(item.product.price) * item.quantity;
      return {
        product_id: item.product_id,
        quantity: item.quantity,
        price_at_purchase: item.product.price,
        currency: item.product.currency,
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
      if (!coupon.is_active)
        throw new BadRequestException('Coupon is not active');

      const now = new Date();
      if (now < coupon.start_date)
        throw new BadRequestException('Coupon is not yet valid');
      if (now > coupon.end_date)
        throw new BadRequestException('Coupon has expired');

      if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
        throw new BadRequestException('Coupon usage limit reached');
      }

      if (coupon.min_order_value && total < Number(coupon.min_order_value)) {
        throw new BadRequestException(
          `Minimum order value of ${coupon.min_order_value} required`,
        );
      }

      // Calculate discount
      if (coupon.discount_type === 'PERCENTAGE') {
        discountAmount = (total * Number(coupon.discount_value)) / 100;
        if (
          coupon.max_discount &&
          discountAmount > Number(coupon.max_discount)
        ) {
          discountAmount = Number(coupon.max_discount);
        }
      } else {
        discountAmount = Number(coupon.discount_value);
      }

      discountAmount = Math.min(discountAmount, total);
      couponId = coupon.id;
    }

    const finalAmount = total - discountAmount;
    const isPaidInstantly = ['CARD', 'PAYPAL'].includes(
      paymentMethod.toUpperCase(),
    );

    // 4. Create Order & Payment
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          user_id: userId,
          address_id: addressId,
          coupon_id: couponId,
          total_price: total,
          discount_amount: discountAmount,
          currency: orderCurrency as any,
          order_status: 'PENDING',
          payment_status: isPaidInstantly ? 'PAID' : 'PENDING',
          status_history: {
            create: [
              {
                status: 'PENDING',
                changed_by: 'SYSTEM',
                note: 'Order Created',
              },
            ],
          },
          items: {
            create: orderItemsData,
          },
          payments: {
            create: {
              amount: finalAmount,
              payment_method: paymentMethod,
              currency: orderCurrency as any,
              status: isPaidInstantly ? 'SUCCESS' : 'PENDING',
              transaction_reference: `SIM-${Date.now()}`,
            },
          },
        },
        include: {
          items: { include: { product: { include: { images: true } } } },
          coupon: true,
          payments: true,
        },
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

      // Map created order images
      const mappedOrder = await this.mapOrderImages(order);

      return {
        ...mappedOrder,
        final_amount: finalAmount,
      };
    });
  }

  async findAllUser(userId: number) {
    const orders = await this.prisma.order.findMany({
      where: { user_id: userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
                },
              },
            },
          },
        },
        status_history: true,
      },
      orderBy: { created_at: 'desc' },
    });

    return Promise.all(orders.map((order) => this.mapOrderImages(order)));
  }

  async findOneUser(userId: number, orderId: number) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
                },
              },
            },
          },
        },
        status_history: true,
        address: true,
      },
    });
    if (!order || order.user_id !== userId)
      throw new NotFoundException('Order not found');
    return this.mapOrderImages(order);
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

    const orders = await this.prisma.order.findMany({
      where,
      include: {
        user: true,
        items: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
                },
              },
            },
          },
        },
        coupon: true,
      },
      orderBy: { created_at: 'desc' },
    });

    return Promise.all(orders.map((order) => this.mapOrderImages(order)));
  }

  async findOneAdmin(orderId: number) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: true,
        items: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
                },
              },
            },
          },
        },
        status_history: true,
        address: true,
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    return this.mapOrderImages(order);
  }

  private async mapOrderImages(order: any) {
    if (!order.items) return order;

    const mappedItems = await Promise.all(
      order.items.map(async (item: any) => {
        if (!item.product || !item.product.images) return item;

        const mappedImages = await Promise.all(
          item.product.images.map(async (img: any) => ({
            ...img,
            url: await this.mapImageUrl(img.url),
          })),
        );

        return {
          ...item,
          product: {
            ...item.product,
            images: mappedImages,
          },
        };
      }),
    );

    return { ...order, items: mappedItems };
  }

  private async mapImageUrl(url: string | null): Promise<string | null> {
    if (!url) return null;
    if (url.startsWith('/uploads/')) return url;
    try {
      return await this.s3.getPresignedGet(url, 3600);
    } catch (err) {
      console.error(`Failed to get presigned URL for ${url}:`, err);
      return url;
    }
  }

  async updateStatus(
    orderId: number,
    status: OrderStatus,
    adminId?: number,
    note?: string,
  ) {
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
        status: await this.getOrderCurrentStatus(orderId),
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
        },
      });
    });
  }

  private async getOrderCurrentStatus(orderId: number): Promise<OrderStatus> {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });
    return order?.order_status || 'PENDING';
  }
}
