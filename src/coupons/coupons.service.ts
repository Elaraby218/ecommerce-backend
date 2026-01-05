import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { DiscountType } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class CouponsService {
  constructor(private prisma: PrismaService) {}

  async createCoupon(dto: CreateCouponDto) {
    // Check if code already exists
    const existing = await this.prisma.coupon.findUnique({
      where: { code: dto.code.toUpperCase() },
    });
    if (existing) throw new BadRequestException('Coupon code already exists');

    return this.prisma.coupon.create({
      data: {
        code: dto.code.toUpperCase(),
        discount_type: dto.discount_type,
        discount_value: dto.discount_value,
        min_order_value: dto.min_order_value,
        max_discount: dto.max_discount,
        usage_limit: dto.usage_limit,
        start_date: new Date(dto.start_date),
        end_date: new Date(dto.end_date),
        is_active: dto.is_active ?? true,
      },
    });
  }

  async getAllCoupons() {
    return this.prisma.coupon.findMany({
      orderBy: { created_at: 'desc' },
    });
  }

  async getCoupon(id: number) {
    const coupon = await this.prisma.coupon.findUnique({
      where: { id },
      include: {
        orders: {
          select: { id: true, created_at: true, total_price: true },
        },
      },
    });
    if (!coupon) throw new NotFoundException('Coupon not found');
    return coupon;
  }

  async updateCoupon(id: number, dto: Partial<CreateCouponDto>) {
    const coupon = await this.prisma.coupon.findUnique({ where: { id } });
    if (!coupon) throw new NotFoundException('Coupon not found');

    const updateData: any = {};
    if (dto.discount_value !== undefined)
      updateData.discount_value = dto.discount_value;
    if (dto.min_order_value !== undefined)
      updateData.min_order_value = dto.min_order_value;
    if (dto.max_discount !== undefined)
      updateData.max_discount = dto.max_discount;
    if (dto.usage_limit !== undefined) updateData.usage_limit = dto.usage_limit;
    if (dto.start_date) updateData.start_date = new Date(dto.start_date);
    if (dto.end_date) updateData.end_date = new Date(dto.end_date);
    if (dto.is_active !== undefined) updateData.is_active = dto.is_active;

    return this.prisma.coupon.update({
      where: { id },
      data: updateData,
    });
  }

  async deleteCoupon(id: number) {
    const coupon = await this.prisma.coupon.findUnique({ where: { id } });
    if (!coupon) throw new NotFoundException('Coupon not found');

    return this.prisma.coupon.delete({ where: { id } });
  }

  async validateCoupon(code: string, orderTotal: number) {
    const coupon = await this.prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon) throw new NotFoundException('Invalid coupon code');
    if (!coupon.is_active)
      throw new BadRequestException('Coupon is not active');

    const now = new Date();
    if (now < coupon.start_date) {
      throw new BadRequestException('Coupon is not yet valid');
    }
    if (now > coupon.end_date) {
      throw new BadRequestException('Coupon has expired');
    }

    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      throw new BadRequestException('Coupon usage limit reached');
    }

    if (coupon.min_order_value && orderTotal < Number(coupon.min_order_value)) {
      throw new BadRequestException(
        `Minimum order value of ${coupon.min_order_value} required`,
      );
    }

    // Calculate discount
    const discount = this.calculateDiscount(coupon, orderTotal);

    return {
      valid: true,
      coupon_id: coupon.id,
      code: coupon.code,
      discount_amount: discount,
      final_total: orderTotal - discount,
    };
  }

  calculateDiscount(coupon: any, orderTotal: number): number {
    let discount = 0;

    if (coupon.discount_type === DiscountType.PERCENTAGE) {
      discount = (orderTotal * Number(coupon.discount_value)) / 100;
      if (coupon.max_discount && discount > Number(coupon.max_discount)) {
        discount = Number(coupon.max_discount);
      }
    } else {
      // FIXED_AMOUNT
      discount = Number(coupon.discount_value);
    }

    // Discount cannot exceed order total
    return Math.min(discount, orderTotal);
  }

  async incrementUsage(couponId: number) {
    return this.prisma.coupon.update({
      where: { id: couponId },
      data: { used_count: { increment: 1 } },
    });
  }

  async getCouponUsage(id: number) {
    const coupon = await this.prisma.coupon.findUnique({
      where: { id },
      include: {
        orders: {
          select: {
            id: true,
            created_at: true,
            total_price: true,
            discount_amount: true,
            user: { select: { id: true, full_name: true, email: true } },
          },
          orderBy: { created_at: 'desc' },
        },
      },
    });

    if (!coupon) throw new NotFoundException('Coupon not found');

    return {
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        used_count: coupon.used_count,
        usage_limit: coupon.usage_limit,
      },
      usage: coupon.orders,
      total_discount_given: coupon.orders.reduce(
        (sum, order) => sum + Number(order.discount_amount),
        0,
      ),
    };
  }
}
