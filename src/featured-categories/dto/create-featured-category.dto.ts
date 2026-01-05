import { IsInt, IsNotEmpty, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFeaturedCategoryDto {
  @ApiProperty({ example: 1, description: 'Category ID' })
  @IsInt()
  @IsNotEmpty()
  category_id: number;

  @ApiProperty({
    example: 1,
    description: 'Display order (1-5)',
    minimum: 1,
    maximum: 5,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  @IsNotEmpty()
  display_order: number;
}
