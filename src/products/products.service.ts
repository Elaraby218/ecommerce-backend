import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import {
  ProductStatus,
  Category,
  Subcategory,
  ProductImage,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { S3Service } from '../storage/s3.service';

@Injectable()
export class ProductsService {
  constructor(
    private prisma: PrismaService,
    private s3: S3Service,
  ) {}

  private async mapImageUrl(url: string | null): Promise<string | null> {
    if (!url) return null;
    if (url.startsWith('/uploads/')) return url;
    try {
      return await this.s3.getPresignedGet(url, 3600);
    } catch (err) {
      console.error(`Failed to get presigned URL for ${url}:`, err);
      return url;
    }
  }

  private async mapProductWithUrls(product: any) {
    if (!product) return null;

    // Map product images
    const images = product.images
      ? await Promise.all(
          product.images.map(async (img: ProductImage) => ({
            ...img,
            url: await this.mapImageUrl(img.url),
          })),
        )
      : [];

    // Map category image
    let category = product.category;
    if (category) {
      category = {
        ...category,
        image_url: await this.mapImageUrl(category.image_url),
      };
    }

    // Map subcategory image
    let subcategory = product.subcategory;
    if (subcategory) {
      subcategory = {
        ...subcategory,
        image_url: await this.mapImageUrl(subcategory.image_url),
      };
    }

    return {
      ...product,
      images,
      category,
      subcategory,
    };
  }

  async create(createProductDto: CreateProductDto) {
    // Check SKU uniqueness
    const existing = await this.prisma.product.findUnique({
      where: { sku: createProductDto.sku },
    });
    if (existing) throw new ConflictException('SKU already exists');

    const { initial_stock, min_stock_threshold, ...productData } =
      createProductDto;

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
    page?: number;
    limit?: number;
    category?: number;
    subcategory?: number;
    minPrice?: number;
    maxPrice?: number;
    brand?: string;
    status?: string;
  }) {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;
    const where: any = { is_deleted: false, status: 'ACTIVE' };

    // Apply filters
    if (filters?.category) {
      where.category_id = filters.category;
    }
    if (filters?.subcategory) {
      where.subcategory_id = filters.subcategory;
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

    const [total, products] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        include: {
          category: true,
          subcategory: true,
          inventory: true,
          images: {
            orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
          },
          reviews: { where: { status: 'APPROVED' } },
          attributes: true,
        },
        orderBy: { created_at: 'desc' },
      }),
    ]);

    const data = await Promise.all(
      products.map(async (product) => {
        const mapped = await this.mapProductWithUrls(product);
        return {
          ...mapped,
          average_rating:
            product.reviews.length > 0
              ? Number(
                  (
                    product.reviews.reduce((sum, r) => sum + r.rating, 0) /
                    product.reviews.length
                  ).toFixed(1),
                )
              : 0,
          review_count: product.reviews.length,
        };
      }),
    );

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findAllAdmin(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [total, products] = await Promise.all([
      this.prisma.product.count(),
      this.prisma.product.findMany({
        skip,
        take: limit,
        include: {
          category: true,
          subcategory: true,
          inventory: true,
          images: {
            orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
          },
          reviews: true,
          attributes: true,
        },
        orderBy: { created_at: 'desc' },
      }),
    ]);

    const data = await Promise.all(
      products.map((product) => this.mapProductWithUrls(product)),
    );
    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findDiscounted(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const where = {
      is_deleted: false,
      status: ProductStatus.ACTIVE,
      discount_price: { not: null },
    };

    const [total, products] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        include: {
          category: true,
          subcategory: true,
          inventory: true,
          images: {
            orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
          },
          reviews: { where: { status: 'APPROVED' } },
          attributes: true,
        },
        orderBy: { created_at: 'desc' },
      }),
    ]);

    const data = await Promise.all(
      products.map(async (product) => {
        const mapped = await this.mapProductWithUrls(product);
        const discountPercentage = product.discount_price
          ? Math.round(
              ((Number(product.price) - Number(product.discount_price)) /
                Number(product.price)) *
                100,
            )
          : 0;

        const reviews = product.reviews || [];
        return {
          ...mapped,
          discount_percentage: discountPercentage,
          average_rating:
            reviews.length > 0
              ? Number(
                  (
                    reviews.reduce((sum, r) => sum + r.rating, 0) /
                    reviews.length
                  ).toFixed(1),
                )
              : 0,
          review_count: reviews.length,
        };
      }),
    );

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async search(query: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const where = {
      is_deleted: false,
      status: 'ACTIVE',
      OR: [
        { name_en: { contains: query, mode: 'insensitive' } },
        { name_ar: { contains: query, mode: 'insensitive' } },
        { description_en: { contains: query, mode: 'insensitive' } },
        { sku: { contains: query, mode: 'insensitive' } },
      ],
    } as any; // Cast to any to avoid complex nested recursive type errors with OR

    const [total, products] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        include: {
          inventory: true,
          category: true,
          subcategory: true,
          images: {
            orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
          },
        },
      }),
    ]);

    const data = await Promise.all(
      products.map((product) => this.mapProductWithUrls(product)),
    );
    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        inventory: true,
        category: true,
        subcategory: true,
        images: { orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }] },
        reviews: {
          where: { status: 'APPROVED' },
          include: { user: { select: { id: true, full_name: true } } },
        },
        attributes: true,
      },
    });
    if (!product || product.is_deleted)
      throw new NotFoundException('Product not found');

    // Calculate average rating
    const average_rating =
      product.reviews.length > 0
        ? Number(
            (
              product.reviews.reduce((sum, r) => sum + r.rating, 0) /
              product.reviews.length
            ).toFixed(1),
          )
        : 0;

    const mapped = await this.mapProductWithUrls(product);

    return {
      ...mapped,
      average_rating,
      review_count: product.reviews.length,
    };
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    const { min_stock_threshold, initial_stock, ...productData } =
      updateProductDto;

    return this.prisma.$transaction(async (tx) => {
      // 1. Update Product
      const product = await tx.product.update({
        where: { id },
        data: productData as any,
      });

      // 2. Update Inventory if applicable
      if (min_stock_threshold !== undefined || initial_stock !== undefined) {
        await tx.inventory.update({
          where: { product_id: id },
          data: {
            min_stock_threshold,
            // mapping initial_stock to stock_quantity if it's being used as such in update
            stock_quantity: initial_stock,
          },
        });
      }

      return product;
    });
  }

  async updateStatus(id: number, status: ProductStatus) {
    return this.prisma.product.update({
      where: { id },
      data: { status },
    });
  }

  async getProductStats() {
    const [active, inactive, retired] = await Promise.all([
      this.prisma.product.count({
        where: { is_deleted: false, status: 'ACTIVE' },
      }),
      this.prisma.product.count({
        where: { is_deleted: false, status: 'INACTIVE' },
      }),
      this.prisma.product.count({ where: { is_deleted: true } }),
    ]);

    return {
      total: active + inactive,
      active,
      inactive,
      retired,
    };
  }

  async remove(id: number) {
    return this.prisma.product.update({
      where: { id },
      data: { is_deleted: true, status: 'INACTIVE' },
    });
  }
}
