import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsUrl,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateHeroSectionDto {
  @ApiProperty({ example: 'https://s3.amazonaws.com/bucket/hero.jpg' })
  @IsUrl()
  @IsNotEmpty()
  image_url: string;

  @ApiPropertyOptional({ example: 'New Collection' })
  @IsString()
  @IsOptional()
  subtitle_en?: string;

  @ApiPropertyOptional({ example: 'مجموعة جديدة' })
  @IsString()
  @IsOptional()
  subtitle_ar?: string;

  @ApiProperty({ example: 'Shop the Latest Trends' })
  @IsString()
  @IsNotEmpty()
  title_en: string;

  @ApiProperty({ example: 'تسوق أحدث الصيحات' })
  @IsString()
  @IsNotEmpty()
  title_ar: string;

  @ApiPropertyOptional({ example: 'Discover amazing products at great prices' })
  @IsString()
  @IsOptional()
  description_en?: string;

  @ApiPropertyOptional({ example: 'اكتشف منتجات رائعة بأسعار مميزة' })
  @IsString()
  @IsOptional()
  description_ar?: string;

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
