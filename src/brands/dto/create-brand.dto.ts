import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsInt,
  IsUrl,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBrandDto {
  @ApiProperty({ example: 'Samsung' })
  @IsString()
  @IsNotEmpty()
  brand_name: string;

  @ApiProperty({ example: 'brands/samsung-logo.jpg' })
  @IsString()
  @IsNotEmpty()
  image_url: string;

  @ApiPropertyOptional({ example: 'https://www.samsung.com' })
  @IsUrl()
  @IsOptional()
  website_url?: string;

  @ApiPropertyOptional({ example: true, default: true })
  @IsBoolean()
  @IsOptional()
  is_visible?: boolean;

  @ApiPropertyOptional({ example: 1, default: 0 })
  @IsInt()
  @IsOptional()
  display_order?: number;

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
