import { IsEnum, IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentTransactionStatus } from '@prisma/client';

export class UpdatePaymentStatusDto {
  @ApiProperty({ 
    enum: PaymentTransactionStatus,
    description: 'New payment transaction status',
    example: 'SUCCESS'
  })
  @IsEnum(PaymentTransactionStatus)
  status: PaymentTransactionStatus;

  @ApiPropertyOptional({ 
    description: 'Optional note/reason for the status change',
    example: 'Payment confirmed via wire transfer'
  })
  @IsString()
  @IsOptional()
  note?: string;
}

