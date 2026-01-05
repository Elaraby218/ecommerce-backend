import { PartialType } from '@nestjs/swagger';
import { CreateFeaturedCategoryDto } from './create-featured-category.dto';

export class UpdateFeaturedCategoryDto extends PartialType(
  CreateFeaturedCategoryDto,
) {}
