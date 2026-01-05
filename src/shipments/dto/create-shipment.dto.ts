import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ShipmentStatus } from '@prisma/client';

export class CreateShipmentDto {
  @ApiPropertyOptional({ description: 'Tracking number' })
  @IsOptional()
  @IsString()
  tracking_number?: string;

  @ApiPropertyOptional({ description: 'Carrier name (e.g., FedEx, UPS, DHL)' })
  @IsOptional()
  @IsString()
  carrier?: string;

  @ApiProperty({
    enum: ShipmentStatus,
    description: 'Shipment status',
    default: 'PENDING',
  })
  @IsOptional()
  @IsEnum(ShipmentStatus)
  status?: ShipmentStatus;
}
