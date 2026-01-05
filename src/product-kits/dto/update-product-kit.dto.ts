import { PartialType } from '@nestjs/swagger';
import { CreateProductKitDto } from './create-product-kit.dto';

export class UpdateProductKitDto extends PartialType(CreateProductKitDto) {}
