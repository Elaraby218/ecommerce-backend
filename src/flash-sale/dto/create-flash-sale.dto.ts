import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsUrl,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateFlashSaleDto {
  @ApiProperty({ example: '2026-01-10T00:00:00Z' })
  @Type(() => Date)
  @IsNotEmpty()
  sale_start_time: Date;

  @ApiProperty({ example: '2026-01-15T23:59:59Z' })
  @Type(() => Date)
  @IsNotEmpty()
  sale_end_time: Date;

  @ApiProperty({ example: 'https://s3.amazonaws.com/bucket/flash-sale.jpg' })
  @IsUrl()
  @IsNotEmpty()
  image_url: string;

  @ApiProperty({ example: 50, description: 'Discount percentage (0-100)' })
  @IsInt()
  @Min(0)
  @Max(100)
  @IsNotEmpty()
  discount_percentage: number;

  @ApiPropertyOptional({ example: true, default: true })
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  image_mime?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  image_filename?: string;

  @ApiPropertyOptional()
  @IsOptional()
  image_size?: number;
}
