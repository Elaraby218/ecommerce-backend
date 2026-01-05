import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsEnum,
  IsUrl,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { VisibilityStatus } from '@prisma/client';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Electronics' })
  @IsString()
  @IsNotEmpty()
  name_en: string;

  @ApiProperty({ example: 'إلكترونيات' })
  @IsString()
  @IsNotEmpty()
  name_ar: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description_en?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description_ar?: string;

  @ApiPropertyOptional()
  @IsUrl()
  @IsOptional()
  image_url?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsInt()
  @IsOptional()
  display_order?: number;

  @ApiPropertyOptional({
    enum: VisibilityStatus,
    default: VisibilityStatus.VISIBLE,
  })
  @IsEnum(VisibilityStatus)
  @IsOptional()
  status?: VisibilityStatus;
}

export class CreateSubcategoryDto {
  @ApiProperty()
  @IsInt()
  @IsNotEmpty()
  category_id: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name_en: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name_ar: string;

  @ApiPropertyOptional({
    enum: VisibilityStatus,
    default: VisibilityStatus.VISIBLE,
  })
  @IsEnum(VisibilityStatus)
  @IsOptional()
  status?: VisibilityStatus;
}
