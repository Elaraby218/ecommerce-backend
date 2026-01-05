import {
  IsString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsDateString,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DiscountType } from '@prisma/client';

export class CreateCouponDto {
  @ApiProperty({ description: 'Coupon code (unique)' })
  @IsString()
  code: string;

  @ApiProperty({ enum: DiscountType, description: 'Discount type' })
  @IsEnum(DiscountType)
  discount_type: DiscountType;

  @ApiProperty({ description: 'Discount value (percentage or fixed amount)' })
  @IsNumber()
  @Min(0)
  discount_value: number;

  @ApiPropertyOptional({ description: 'Minimum order value required' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  min_order_value?: number;

  @ApiPropertyOptional({
    description: 'Maximum discount amount (for percentage)',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  max_discount?: number;

  @ApiPropertyOptional({ description: 'Usage limit (null = unlimited)' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  usage_limit?: number;

  @ApiProperty({ description: 'Start date (ISO format)' })
  @IsDateString()
  start_date: string;

  @ApiProperty({ description: 'End date (ISO format)' })
  @IsDateString()
  end_date: string;

  @ApiPropertyOptional({ description: 'Is active', default: true })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
