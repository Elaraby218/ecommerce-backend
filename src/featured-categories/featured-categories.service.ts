import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFeaturedCategoryDto } from './dto/create-featured-category.dto';
import { UpdateFeaturedCategoryDto } from './dto/update-featured-category.dto';
import { S3Service } from '../storage/s3.service';

@Injectable()
export class FeaturedCategoriesService {
  private readonly MAX_FEATURED = 5;

  constructor(
    private prisma: PrismaService,
    private s3: S3Service,
  ) {}

  async create(data: CreateFeaturedCategoryDto) {
    // Check if category exists
    const category = await this.prisma.category.findUnique({
      where: { id: data.category_id },
    });
    if (!category) {
      throw new NotFoundException(
        `Category with ID ${data.category_id} not found`,
      );
    }

    // Check if display_order is already taken
    const existingOrder = await this.prisma.featuredCategory.findUnique({
      where: { display_order: data.display_order },
    });
    if (existingOrder) {
      throw new ConflictException(
        `Display order ${data.display_order} is already taken`,
      );
    }

    // Check if category is already featured
    const existingCategory = await this.prisma.featuredCategory.findUnique({
      where: { category_id: data.category_id },
    });
    if (existingCategory) {
      throw new ConflictException(
        `Category ${data.category_id} is already featured`,
      );
    }

    // Check if we've reached the maximum
    const count = await this.prisma.featuredCategory.count();
    if (count >= this.MAX_FEATURED) {
      throw new BadRequestException(
        `Cannot add more than ${this.MAX_FEATURED} featured categories`,
      );
    }

    return this.prisma.featuredCategory.create({
      data,
      include: {
        category: true,
      },
    });
  }

  async findAll() {
    const featuredCategories = await this.prisma.featuredCategory.findMany({
      include: {
        category: true,
      },
      orderBy: { display_order: 'asc' },
    });

    // Filter out entries where category is null or not visible
    const validCategories = featuredCategories.filter(
      (fc) => fc.category && fc.category.status === 'VISIBLE',
    );

    // Generate presigned URLs for category images
    return Promise.all(
      validCategories.map(async (fc) => {
        let imageUrl: string | null = null;
        if (
          fc.category.image_url &&
          !fc.category.image_url.startsWith('/uploads/')
        ) {
          try {
            imageUrl = await this.s3.getPresignedGet(
              fc.category.image_url,
              3600,
            );
          } catch (err) {
            console.error(
              `Failed to get presigned URL for category ${fc.category.id}:`,
              err,
            );
          }
        } else if (fc.category.image_url) {
          imageUrl = fc.category.image_url;
        }
        return {
          ...fc,
          category: {
            ...fc.category,
            image_url: imageUrl,
          },
        };
      }),
    );
  }

  async findAllAdmin() {
    const featuredCategories = await this.prisma.featuredCategory.findMany({
      include: {
        category: true,
      },
      orderBy: { display_order: 'asc' },
    });

    // Generate presigned URLs for admin view
    return Promise.all(
      featuredCategories.map(async (fc) => {
        let imageUrl: string | null = null;
        if (
          fc.category.image_url &&
          !fc.category.image_url.startsWith('/uploads/')
        ) {
          try {
            imageUrl = await this.s3.getPresignedGet(
              fc.category.image_url,
              3600,
            );
          } catch (err) {
            console.error(
              `Failed to get presigned URL for category ${fc.category.id}:`,
              err,
            );
          }
        } else if (fc.category.image_url) {
          imageUrl = fc.category.image_url;
        }
        return {
          ...fc,
          category: {
            ...fc.category,
            image_url: imageUrl,
          },
        };
      }),
    );
  }

  async findOne(id: number) {
    const featuredCategory = await this.prisma.featuredCategory.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!featuredCategory) {
      throw new NotFoundException(`Featured category with ID ${id} not found`);
    }

    // Generate presigned URL
    let imageUrl: string | null = null;
    if (
      featuredCategory.category.image_url &&
      !featuredCategory.category.image_url.startsWith('/uploads/')
    ) {
      try {
        imageUrl = await this.s3.getPresignedGet(
          featuredCategory.category.image_url,
          3600,
        );
      } catch (err) {
        console.error(
          `Failed to get presigned URL for category ${featuredCategory.category.id}:`,
          err,
        );
      }
    } else if (featuredCategory.category.image_url) {
      imageUrl = featuredCategory.category.image_url;
    }

    return {
      ...featuredCategory,
      category: {
        ...featuredCategory.category,
        image_url: imageUrl,
      },
    };
  }

  async update(id: number, data: UpdateFeaturedCategoryDto) {
    await this.findOne(id); // Check if exists

    // If updating display_order, check if it's taken by another record
    if (data.display_order !== undefined) {
      const existingOrder = await this.prisma.featuredCategory.findUnique({
        where: { display_order: data.display_order },
      });
      if (existingOrder && existingOrder.id !== id) {
        throw new ConflictException(
          `Display order ${data.display_order} is already taken`,
        );
      }
    }

    // If updating category_id, check if category exists and is not already featured
    if (data.category_id !== undefined) {
      const category = await this.prisma.category.findUnique({
        where: { id: data.category_id },
      });
      if (!category) {
        throw new NotFoundException(
          `Category with ID ${data.category_id} not found`,
        );
      }

      const existingCategory = await this.prisma.featuredCategory.findUnique({
        where: { category_id: data.category_id },
      });
      if (existingCategory && existingCategory.id !== id) {
        throw new ConflictException(
          `Category ${data.category_id} is already featured`,
        );
      }
    }

    return this.prisma.featuredCategory.update({
      where: { id },
      data,
      include: {
        category: true,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id); // Check if exists

    return this.prisma.featuredCategory.delete({
      where: { id },
    });
  }

  async getAvailableSlots() {
    const count = await this.prisma.featuredCategory.count();
    const availableOrders: number[] = [];
    for (let i = 1; i <= this.MAX_FEATURED; i++) {
      const exists = await this.prisma.featuredCategory.findUnique({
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
