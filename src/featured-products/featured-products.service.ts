import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFeaturedProductDto } from './dto/create-featured-product.dto';
import { UpdateFeaturedProductDto } from './dto/update-featured-product.dto';
import { S3Service } from '../storage/s3.service';

@Injectable()
export class FeaturedProductsService {
  private readonly MAX_FEATURED = 8;

  constructor(
    private prisma: PrismaService,
    private s3: S3Service,
  ) {}

  async create(data: CreateFeaturedProductDto) {
    // Check if product exists
    const product = await this.prisma.product.findUnique({
      where: { id: data.product_id },
    });
    if (!product) {
      throw new NotFoundException(
        `Product with ID ${data.product_id} not found`,
      );
    }

    // Check if product is active
    if (product.status !== 'ACTIVE' || product.is_deleted) {
      throw new BadRequestException(
        `Product ${data.product_id} is not active or has been deleted`,
      );
    }

    // Check if display_order is already taken
    const existingOrder = await this.prisma.featuredProduct.findUnique({
      where: { display_order: data.display_order },
    });
    if (existingOrder) {
      throw new ConflictException(
        `Display order ${data.display_order} is already taken`,
      );
    }

    // Check if product is already featured
    const existingProduct = await this.prisma.featuredProduct.findUnique({
      where: { product_id: data.product_id },
    });
    if (existingProduct) {
      throw new ConflictException(
        `Product ${data.product_id} is already featured`,
      );
    }

    // Check if we've reached the maximum
    const count = await this.prisma.featuredProduct.count();
    if (count >= this.MAX_FEATURED) {
      throw new BadRequestException(
        `Cannot add more than ${this.MAX_FEATURED} featured products`,
      );
    }

    return this.prisma.featuredProduct.create({
      data,
      include: {
        product: {
          include: {
            category: true,
            subcategory: true,
            images: {
              orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
            },
            inventory: true,
          },
        },
      },
    });
  }

  async findAll() {
    const featuredProducts = await this.prisma.featuredProduct.findMany({
      include: {
        product: {
          include: {
            category: true,
            subcategory: true,
            images: {
              orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
            },
            inventory: true,
          },
        },
      },
      orderBy: { display_order: 'asc' },
    });

    // Filter out entries where product is null or not active
    const validProducts = featuredProducts.filter(
      (fp) =>
        fp.product &&
        fp.product.status === 'ACTIVE' &&
        fp.product.is_deleted === false,
    );

    // Generate presigned URLs for product images
    return Promise.all(
      validProducts.map(async (fp) => {
        const images = await Promise.all(
          (fp.product.images || []).map(async (img) => {
            let imageUrl: string | null = null;
            if (img.url && !img.url.startsWith('/uploads/')) {
              try {
                imageUrl = await this.s3.getPresignedGet(img.url, 3600);
              } catch (err) {
                console.error(
                  `Failed to get presigned URL for image ${img.id}:`,
                  err,
                );
              }
            } else if (img.url) {
              imageUrl = img.url;
            }
            return { ...img, url: imageUrl };
          }),
        );

        return {
          ...fp,
          product: {
            ...fp.product,
            images,
          },
        };
      }),
    );
  }

  async findAllAdmin() {
    const featuredProducts = await this.prisma.featuredProduct.findMany({
      include: {
        product: {
          include: {
            category: true,
            subcategory: true,
            images: {
              orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
            },
            inventory: true,
          },
        },
      },
      orderBy: { display_order: 'asc' },
    });

    // Generate presigned URLs for admin view
    return Promise.all(
      featuredProducts.map(async (fp) => {
        const images = await Promise.all(
          (fp.product.images || []).map(async (img) => {
            let imageUrl: string | null = null;
            if (img.url && !img.url.startsWith('/uploads/')) {
              try {
                imageUrl = await this.s3.getPresignedGet(img.url, 3600);
              } catch (err) {
                console.error(
                  `Failed to get presigned URL for image ${img.id}:`,
                  err,
                );
              }
            } else if (img.url) {
              imageUrl = img.url;
            }
            return { ...img, url: imageUrl };
          }),
        );

        return {
          ...fp,
          product: {
            ...fp.product,
            images,
          },
        };
      }),
    );
  }

  async findOne(id: number) {
    const featuredProduct = await this.prisma.featuredProduct.findUnique({
      where: { id },
      include: {
        product: {
          include: {
            category: true,
            subcategory: true,
            images: {
              orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
            },
            inventory: true,
          },
        },
      },
    });

    if (!featuredProduct) {
      throw new NotFoundException(`Featured product with ID ${id} not found`);
    }

    // Generate presigned URLs
    const images = await Promise.all(
      (featuredProduct.product.images || []).map(async (img) => {
        let imageUrl: string | null = null;
        if (img.url && !img.url.startsWith('/uploads/')) {
          try {
            imageUrl = await this.s3.getPresignedGet(img.url, 3600);
          } catch (err) {
            console.error(
              `Failed to get presigned URL for image ${img.id}:`,
              err,
            );
          }
        } else if (img.url) {
          imageUrl = img.url;
        }
        return { ...img, url: imageUrl };
      }),
    );

    return {
      ...featuredProduct,
      product: {
        ...featuredProduct.product,
        images,
      },
    };
  }

  async update(id: number, data: UpdateFeaturedProductDto) {
    await this.findOne(id); // Check if exists

    // If updating display_order, check if it's taken by another record
    if (data.display_order !== undefined) {
      const existingOrder = await this.prisma.featuredProduct.findUnique({
        where: { display_order: data.display_order },
      });
      if (existingOrder && existingOrder.id !== id) {
        throw new ConflictException(
          `Display order ${data.display_order} is already taken`,
        );
      }
    }

    // If updating product_id, check if product exists and is not already featured
    if (data.product_id !== undefined) {
      const product = await this.prisma.product.findUnique({
        where: { id: data.product_id },
      });
      if (!product) {
        throw new NotFoundException(
          `Product with ID ${data.product_id} not found`,
        );
      }

      if (product.status !== 'ACTIVE' || product.is_deleted) {
        throw new BadRequestException(
          `Product ${data.product_id} is not active or has been deleted`,
        );
      }

      const existingProduct = await this.prisma.featuredProduct.findUnique({
        where: { product_id: data.product_id },
      });
      if (existingProduct && existingProduct.id !== id) {
        throw new ConflictException(
          `Product ${data.product_id} is already featured`,
        );
      }
    }

    return this.prisma.featuredProduct.update({
      where: { id },
      data,
      include: {
        product: {
          include: {
            category: true,
            subcategory: true,
            images: {
              orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
            },
            inventory: true,
          },
        },
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id); // Check if exists

    return this.prisma.featuredProduct.delete({
      where: { id },
    });
  }

  async getAvailableSlots() {
    const count = await this.prisma.featuredProduct.count();
    const availableOrders: number[] = [];
    for (let i = 1; i <= this.MAX_FEATURED; i++) {
      const exists = await this.prisma.featuredProduct.findUnique({
        where: { display_order: i },
      });
      if (!exists) {
        availableOrders.push(i);
      }
    }
    return {
      total_slots: this.MAX_FEATURED,
      used_slots: count,
      available_slots: this.MAX_FEATURED - count,
      available_orders: availableOrders,
    };
  }
}
