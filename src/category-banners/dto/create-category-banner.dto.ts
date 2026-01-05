import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsUrl,
  IsString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCategoryBannerDto {
  @ApiProperty({ example: 1, description: 'Category ID' })
  @IsInt()
  @IsNotEmpty()
  category_id: number;

  @ApiProperty({ example: 'https://s3.amazonaws.com/bucket/banner.jpg' })
  @IsUrl()
  @IsNotEmpty()
  image_url: string;

  @ApiPropertyOptional({ example: 'Shop Electronics' })
  @IsString()
  @IsOptional()
  title_en?: string;

  @ApiPropertyOptional({ example: 'تسوق الإلكترونيات' })
  @IsString()
  @IsOptional()
  title_ar?: string;

  @ApiPropertyOptional({ example: true, default: true })
  @IsBoolean()
  @IsOptional()
  is_visible?: boolean;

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
