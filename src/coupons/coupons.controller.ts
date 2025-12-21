import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CouponsService } from './coupons.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { ValidateCouponDto } from './dto/validate-coupon.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('17. Coupons & Promotions')
@Controller()
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  // --- User Endpoints ---

  @Post('coupons/validate')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Validate coupon code' })
  validateCoupon(@Body() dto: ValidateCouponDto) {
    return this.couponsService.validateCoupon(dto.code, dto.order_total);
  }

  // --- Admin Endpoints ---

  @Get('admin/coupons')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List all coupons (Admin)' })
  getAllCoupons() {
    return this.couponsService.getAllCoupons();
  }

  @Get('admin/coupons/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get coupon details (Admin)' })
  getCoupon(@Param('id', ParseIntPipe) id: number) {
    return this.couponsService.getCoupon(id);
  }

  @Post('admin/coupons')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create coupon (Admin)' })
  createCoupon(@Body() dto: CreateCouponDto) {
    return this.couponsService.createCoupon(dto);
  }

  @Patch('admin/coupons/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update coupon (Admin)' })
  updateCoupon(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: Partial<CreateCouponDto>,
  ) {
    return this.couponsService.updateCoupon(id, dto);
  }

  @Delete('admin/coupons/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete coupon (Admin)' })
  deleteCoupon(@Param('id', ParseIntPipe) id: number) {
    return this.couponsService.deleteCoupon(id);
  }

  @Get('admin/coupons/:id/usage')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get coupon usage statistics (Admin)' })
  getCouponUsage(@Param('id', ParseIntPipe) id: number) {
    return this.couponsService.getCouponUsage(id);
  }
}
