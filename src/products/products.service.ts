import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductStatus } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto) {
    // Check SKU uniqueness
    const existing = await this.prisma.product.findUnique({
      where: { sku: createProductDto.sku },
    });
    if (existing) throw new ConflictException('SKU already exists');

    const { initial_stock, min_stock_threshold, ...productData } = createProductDto;

    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.create({ data: productData });
      
      // Create inventory record
      await tx.inventory.create({
        data: {
          product_id: product.id,
          stock_quantity: initial_stock || 0,
          min_stock_threshold: min_stock_threshold || 5,
        },
      });

      return product;
    });
  }

  async findAllPublic() {
    return this.prisma.product.findMany({
      where: { is_deleted: false, status: 'ACTIVE' },
      include: { category: true, subcategory: true, inventory: true },
    });
  }

  async search(query: string) {
    return this.prisma.product.findMany({
      where: {
        is_deleted: false,
        status: 'ACTIVE',
        OR: [
          { name_en: { contains: query, mode: 'insensitive' } },
          { name_ar: { contains: query, mode: 'insensitive' } },
          { description_en: { contains: query, mode: 'insensitive' } },
          { sku: { contains: query, mode: 'insensitive' } },
        ],
      },
      include: { inventory: true },
    });
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { inventory: true },
    });
    if (!product || product.is_deleted) throw new NotFoundException('Product not found');
    return product;
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    return this.prisma.product.update({
      where: { id },
      data: updateProductDto,
    });
  }

  async updateStatus(id: number, status: ProductStatus) {
    return this.prisma.product.update({
      where: { id },
      data: { status },
    });
  }

  async remove(id: number) {
    return this.prisma.product.update({
      where: { id },
      data: { is_deleted: true, status: 'INACTIVE' },
    });
  }
}
