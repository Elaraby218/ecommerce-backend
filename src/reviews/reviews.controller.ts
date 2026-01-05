import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { ModerateReviewDto } from './dto/moderate-review.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role, ReviewStatus } from '@prisma/client';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('15. Reviews & Ratings')
@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  // --- Public Endpoints ---

  @Get('products/:productId/reviews')
  @ApiOperation({ summary: 'Get approved product reviews' })
  getProductReviews(@Param('productId', ParseIntPipe) productId: number) {
    return this.reviewsService.getProductReviews(productId);
  }

  // --- User Endpoints ---

  @Post('products/:productId/reviews')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Create product review' })
  createReview(
    @Request() req,
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.createReview(req.user.id, productId, dto);
  }

  @Get('reviews/my')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get my reviews' })
  getMyReviews(@Request() req) {
    return this.reviewsService.getMyReviews(req.user.id);
  }

  @Patch('reviews/:reviewId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Update my review' })
  updateMyReview(
    @Request() req,
    @Param('reviewId', ParseIntPipe) reviewId: number,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.updateMyReview(req.user.id, reviewId, dto);
  }

  @Delete('reviews/:reviewId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete my review' })
  deleteMyReview(
    @Request() req,
    @Param('reviewId', ParseIntPipe) reviewId: number,
  ) {
    return this.reviewsService.deleteMyReview(req.user.id, reviewId);
  }

  // --- Admin Endpoints ---

  @Get('admin/reviews')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List all reviews (Admin)' })
  @ApiQuery({ name: 'status', enum: ReviewStatus, required: false })
  getAllReviews(@Query('status') status?: ReviewStatus) {
    return this.reviewsService.getAllReviews(status);
  }

  @Patch('admin/reviews/:reviewId/moderate')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Moderate review (Admin)' })
  moderateReview(
    @Param('reviewId', ParseIntPipe) reviewId: number,
    @Body() dto: ModerateReviewDto,
  ) {
    return this.reviewsService.moderateReview(reviewId, dto);
  }

  @Patch('admin/reviews/:reviewId/approve')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Approve review (Admin)' })
  approveReview(@Param('reviewId', ParseIntPipe) reviewId: number) {
    return this.reviewsService.approveReview(reviewId);
  }

  @Patch('admin/reviews/:reviewId/reject')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Reject review (Admin)' })
  rejectReview(@Param('reviewId', ParseIntPipe) reviewId: number) {
    return this.reviewsService.rejectReview(reviewId);
  }

  @Delete('admin/reviews/:reviewId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete review (Admin)' })
  deleteReview(@Param('reviewId', ParseIntPipe) reviewId: number) {
    return this.reviewsService.deleteReview(reviewId);
  }
}
