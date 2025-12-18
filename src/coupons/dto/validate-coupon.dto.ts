import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ValidateCouponDto {
  @ApiProperty({ description: 'Coupon code to validate' })
  @IsString()
  code: string;

  @ApiProperty({ description: 'Order total amount' })
  @IsString()
  order_total: number;
}
