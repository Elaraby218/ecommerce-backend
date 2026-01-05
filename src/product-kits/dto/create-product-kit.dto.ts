import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsUrl,
  IsArray,
  ValidateNested,
  ArrayMinSize,
  ArrayMaxSize,
  IsInt,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class ProductKitItemDto {
  @ApiProperty({ example: 1, description: 'Product ID' })
  @IsInt()
  @IsNotEmpty()
  product_id: number;

  @ApiProperty({
    example: 1,
    description: 'Quantity of this product in the kit',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  quantity: number;

  @ApiPropertyOptional({ example: 1, description: 'Display order' })
  @IsInt()
  @IsOptional()
  display_order?: number;
}

export class CreateProductKitDto {
  @ApiProperty({ example: 'Gaming Essentials Bundle' })
  @IsString()
  @IsNotEmpty()
  name_en: string;

  @ApiProperty({ example: 'حزمة أساسيات الألعاب' })
  @IsString()
  @IsNotEmpty()
  name_ar: string;

  @ApiPropertyOptional({ example: 'Everything you need for gaming' })
  @IsString()
  @IsOptional()
  description_en?: string;

  @ApiPropertyOptional({ example: 'كل ما تحتاجه للألعاب' })
  @IsString()
  @IsOptional()
  description_ar?: string;

  @ApiProperty({ example: 'https://s3.amazonaws.com/bucket/kit.jpg' })
  @IsUrl()
  @IsNotEmpty()
  image_url: string;

  @ApiProperty({ example: 299.99, description: 'Total price for the kit' })
  @IsNotEmpty()
  total_price: number;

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

  @ApiProperty({
    description: 'Array of products in this kit (1-5 products)',
    type: [ProductKitItemDto],
    minItems: 1,
    maxItems: 5,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(5)
  @ValidateNested({ each: true })
  @Type(() => ProductKitItemDto)
  products: ProductKitItemDto[];
}
