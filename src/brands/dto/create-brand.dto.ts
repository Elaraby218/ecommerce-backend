import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsUrl,
  IsInt,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBrandDto {
  @ApiProperty({ example: 'Samsung' })
  @IsString()
  @IsNotEmpty()
  name_en: string;

  @ApiProperty({ example: 'سامسونج' })
  @IsString()
  @IsNotEmpty()
  name_ar: string;

  @ApiProperty({ example: 'https://s3.amazonaws.com/bucket/samsung-logo.jpg' })
  @IsUrl()
  @IsNotEmpty()
  image_url: string;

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
