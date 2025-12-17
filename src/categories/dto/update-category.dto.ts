import { PartialType } from '@nestjs/swagger';
import { CreateCategoryDto, CreateSubcategoryDto } from './create-category.dto';

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}
export class UpdateSubcategoryDto extends PartialType(CreateSubcategoryDto) {}
