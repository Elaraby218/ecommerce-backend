import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { ModerateReviewDto } from './dto/moderate-review.dto';
import { ReviewStatus, OrderStatus } from '@prisma/client';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async createReview(userId: number, productId: number, dto: CreateReviewDto) {
    // Verify product exists
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) throw new NotFoundException('Product not found');

    // Check if user has purchased and received the product
    const hasPurchased = await this.prisma.order.findFirst({
      where: {
        user_id: userId,
        order_status: OrderStatus.DELIVERED,
        items: {
          some: { product_id: productId },
        },
      },
    });

    if (!hasPurchased) {
      throw new BadRequestException('You can only review products that verify as purchased and delivered.');
    }

    // Check if user already reviewed this product
    const existingReview = await this.prisma.productReview.findFirst({
      where: { user_id: userId, product_id: productId },
    });
    if (existingReview) {
      throw new BadRequestException('You have already reviewed this product');
    }

    // Create review
    return this.prisma.productReview.create({
      data: {
        user_id: userId,
        product_id: productId,
        rating: dto.rating,
        comment: dto.comment,
        status: ReviewStatus.PENDING,
      },
      include: {
        user: { select: { id: true, full_name: true } },
      },
    });
  }

  async getProductReviews(productId: number) {
    const reviews = await this.prisma.productReview.findMany({
      where: {
        product_id: productId,
        status: ReviewStatus.APPROVED,
      },
      include: {
        user: { select: { id: true, full_name: true } },
      },
      orderBy: { created_at: 'desc' },
    });

    // Calculate average rating
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    return {
      reviews,
      average_rating: Number(avgRating.toFixed(1)),
      total_reviews: reviews.length,
    };
  }

  async getMyReviews(userId: number) {
    return this.prisma.productReview.findMany({
      where: { user_id: userId },
      include: {
        product: {
          select: {
            id: true,
            name_en: true,
            name_ar: true,
            images: {
              orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
              select: { id: true, url: true, is_primary: true, display_order: true },
            },
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async updateMyReview(userId: number, reviewId: number, dto: CreateReviewDto) {
    const review = await this.prisma.productReview.findUnique({
      where: { id: reviewId },
    });

    if (!review) throw new NotFoundException('Review not found');
    if (review.user_id !== userId) {
      throw new ForbiddenException('You can only update your own reviews');
    }

    return this.prisma.productReview.update({
      where: { id: reviewId },
      data: {
        rating: dto.rating,
        comment: dto.comment,
        status: ReviewStatus.PENDING, // Reset to pending after edit
      },
    });
  }

  async deleteMyReview(userId: number, reviewId: number) {
    const review = await this.prisma.productReview.findUnique({
      where: { id: reviewId },
    });

    if (!review) throw new NotFoundException('Review not found');
    if (review.user_id !== userId) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    return this.prisma.productReview.delete({
      where: { id: reviewId },
    });
  }

  // Admin methods

  async getAllReviews(status?: ReviewStatus) {
    return this.prisma.productReview.findMany({
      where: status ? { status } : undefined,
      include: {
        user: { select: { id: true, full_name: true, email: true } },
        product: { select: { id: true, name_en: true, name_ar: true } },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async moderateReview(reviewId: number, dto: ModerateReviewDto) {
    const review = await this.prisma.productReview.findUnique({
      where: { id: reviewId },
    });
    if (!review) throw new NotFoundException('Review not found');

    return this.prisma.productReview.update({
      where: { id: reviewId },
      data: { status: dto.status },
    });
  }

  async approveReview(reviewId: number) {
    return this.moderateReview(reviewId, { status: ReviewStatus.APPROVED });
  }

  async rejectReview(reviewId: number) {
    return this.moderateReview(reviewId, { status: ReviewStatus.REJECTED });
  }

  async deleteReview(reviewId: number) {
    const review = await this.prisma.productReview.findUnique({
      where: { id: reviewId },
    });
    if (!review) throw new NotFoundException('Review not found');

    return this.prisma.productReview.delete({
      where: { id: reviewId },
    });
  }
}
