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

  async findAllPublic(filters?: {
    category?: number;
    minPrice?: number;
    maxPrice?: number;
    brand?: string;
    status?: string;
  }) {
    const where: any = { is_deleted: false, status: 'ACTIVE' };

    // Apply filters
    if (filters?.category) {
      where.category_id = filters.category;
    }
    if (filters?.minPrice !== undefined || filters?.maxPrice !== undefined) {
      where.price = {};
      if (filters.minPrice !== undefined) where.price.gte = filters.minPrice;
      if (filters.maxPrice !== undefined) where.price.lte = filters.maxPrice;
    }
    if (filters?.brand) {
      where.brand = { contains: filters.brand, mode: 'insensitive' };
    }
    if (filters?.status) {
      where.status = filters.status;
    }

    const products = await this.prisma.product.findMany({
      where,
      include: {
        category: true,
        subcategory: true,
        inventory: true,
        images: { orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }] },
        reviews: { where: { status: 'APPROVED' } },
        attributes: true,
      },
    });

    // Calculate average rating for each product
    return products.map(product => ({
      ...product,
      average_rating: product.reviews.length > 0
        ? Number((product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(1))
        : 0,
      review_count: product.reviews.length,
    }));
  }

  async findAllAdmin() {
    return this.prisma.product.findMany({
      include: {
        category: true,
        subcategory: true,
        inventory: true,
        images: { orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }] },
        reviews: true,
        attributes: true,
      },
      orderBy: { created_at: 'desc' },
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
      include: {
        inventory: true,
        category: true,
        subcategory: true,
        images: { orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }] },
        reviews: { where: { status: 'APPROVED' }, include: { user: { select: { id: true, full_name: true } } } },
        attributes: true,
      },
    });
    if (!product || product.is_deleted) throw new NotFoundException('Product not found');
    
    // Calculate average rating
    const average_rating = product.reviews.length > 0
      ? Number((product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(1))
      : 0;

    return {
      ...product,
      average_rating,
      review_count: product.reviews.length,
    };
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
