import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryBannerDto } from './dto/create-category-banner.dto';
import { UpdateCategoryBannerDto } from './dto/update-category-banner.dto';
import { S3Service } from '../storage/s3.service';

@Injectable()
export class CategoryBannersService {
  constructor(
    private prisma: PrismaService,
    private s3: S3Service,
  ) {}

  async create(data: CreateCategoryBannerDto) {
    // Check if category exists
    const category = await this.prisma.category.findUnique({
      where: { id: data.category_id },
    });
    if (!category) {
      throw new NotFoundException(
        `Category with ID ${data.category_id} not found`,
      );
    }

    // Check if banner already exists for this category
    const existingBanner = await this.prisma.categoryBanner.findUnique({
      where: { category_id: data.category_id },
    });
    if (existingBanner) {
      throw new ConflictException(
        `Banner already exists for category ${data.category_id}`,
      );
    }

    return this.prisma.categoryBanner.create({
      data,
      include: {
        category: true,
      },
    });
  }

  async findAll() {
    const banners = await this.prisma.categoryBanner.findMany({
      where: {
        is_visible: true,
      },
      include: {
        category: true,
      },
      orderBy: { created_at: 'desc' },
    });

    // Filter out banners with null/hidden categories
    const validBanners = banners.filter(
      (banner) =>
        banner.category !== null && banner.category.status === 'VISIBLE',
    );

    // Generate presigned URLs
    return Promise.all(
      validBanners.map(async (banner) => {
        let bannerImageUrl: string | null = null;
        if (banner.image_url && !banner.image_url.startsWith('/uploads/')) {
          try {
            bannerImageUrl = await this.s3.getPresignedGet(
              banner.image_url,
              3600,
            );
          } catch (err) {
            console.error(
              `Failed to get presigned URL for banner ${banner.id}:`,
              err,
            );
          }
        } else if (banner.image_url) {
          bannerImageUrl = banner.image_url;
        }

        let categoryImageUrl: string | null = null;
        if (
          banner.category.image_url &&
          !banner.category.image_url.startsWith('/uploads/')
        ) {
          try {
            categoryImageUrl = await this.s3.getPresignedGet(
              banner.category.image_url,
              3600,
            );
          } catch (err) {
            console.error(
              `Failed to get presigned URL for category ${banner.category.id}:`,
              err,
            );
          }
        } else if (banner.category.image_url) {
          categoryImageUrl = banner.category.image_url;
        }

        return {
          ...banner,
          image_url: bannerImageUrl,
          category: {
            ...banner.category,
            image_url: categoryImageUrl,
          },
        };
      }),
    );
  }

  async findAllAdmin() {
    const banners = await this.prisma.categoryBanner.findMany({
      include: {
        category: true,
      },
      orderBy: { created_at: 'desc' },
    });

    // Generate presigned URLs for admin
    return Promise.all(
      banners.map(async (banner) => {
        let bannerImageUrl: string | null = null;
        if (banner.image_url && !banner.image_url.startsWith('/uploads/')) {
          try {
            bannerImageUrl = await this.s3.getPresignedGet(
              banner.image_url,
              3600,
            );
          } catch (err) {
            console.error(
              `Failed to get presigned URL for banner ${banner.id}:`,
              err,
            );
          }
        } else if (banner.image_url) {
          bannerImageUrl = banner.image_url;
        }

        let categoryImageUrl: string | null = null;
        if (
          banner.category.image_url &&
          !banner.category.image_url.startsWith('/uploads/')
        ) {
          try {
            categoryImageUrl = await this.s3.getPresignedGet(
              banner.category.image_url,
              3600,
            );
          } catch (err) {
            console.error(
              `Failed to get presigned URL for category ${banner.category.id}:`,
              err,
            );
          }
        } else if (banner.category.image_url) {
          categoryImageUrl = banner.category.image_url;
        }

        return {
          ...banner,
          image_url: bannerImageUrl,
          category: {
            ...banner.category,
            image_url: categoryImageUrl,
          },
        };
      }),
    );
  }

  async findOne(id: number) {
    const banner = await this.prisma.categoryBanner.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!banner) {
      throw new NotFoundException(`Category banner with ID ${id} not found`);
    }

    // Generate presigned URLs
    let bannerImageUrl: string | null = null;
    if (banner.image_url && !banner.image_url.startsWith('/uploads/')) {
      try {
        bannerImageUrl = await this.s3.getPresignedGet(banner.image_url, 3600);
      } catch (err) {
        console.error(
          `Failed to get presigned URL for banner ${banner.id}:`,
          err,
        );
      }
    } else if (banner.image_url) {
      bannerImageUrl = banner.image_url;
    }

    let categoryImageUrl: string | null = null;
    if (
      banner.category.image_url &&
      !banner.category.image_url.startsWith('/uploads/')
    ) {
      try {
        categoryImageUrl = await this.s3.getPresignedGet(
          banner.category.image_url,
          3600,
        );
      } catch (err) {
        console.error(
          `Failed to get presigned URL for category ${banner.category.id}:`,
          err,
        );
      }
    } else if (banner.category.image_url) {
      categoryImageUrl = banner.category.image_url;
    }

    return {
      ...banner,
      image_url: bannerImageUrl,
      category: {
        ...banner.category,
        image_url: categoryImageUrl,
      },
    };
  }

  async findByCategory(categoryId: number) {
    const banner = await this.prisma.categoryBanner.findUnique({
      where: { category_id: categoryId },
      include: {
        category: true,
      },
    });

    if (!banner) {
      throw new NotFoundException(`No banner found for category ${categoryId}`);
    }

    return this.findOne(banner.id);
  }

  async update(id: number, data: UpdateCategoryBannerDto) {
    await this.findOne(id); // Check if exists

    // If updating category_id, check if category exists and doesn't have a banner
    if (data.category_id !== undefined) {
      const category = await this.prisma.category.findUnique({
        where: { id: data.category_id },
      });
      if (!category) {
        throw new NotFoundException(
          `Category with ID ${data.category_id} not found`,
        );
      }

      const existingBanner = await this.prisma.categoryBanner.findUnique({
        where: { category_id: data.category_id },
      });
      if (existingBanner && existingBanner.id !== id) {
        throw new ConflictException(
          `Banner already exists for category ${data.category_id}`,
        );
      }
    }

    return this.prisma.categoryBanner.update({
      where: { id },
      data,
      include: {
        category: true,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id); // Check if exists

    return this.prisma.categoryBanner.delete({
      where: { id },
    });
  }

  async getImageUploadUrl(id: number, filename: string, mime: string) {
    // Check if category banner exists
    const categoryBanner = await this.prisma.categoryBanner.findUnique({
      where: { id },
    });
    if (!categoryBanner) {
      throw new NotFoundException(`Category banner with ID ${id} not found`);
    }

    // Generate S3 key and presigned URL
    const key = `category-banners/${id}/${Date.now()}-${filename.replace(/\s+/g, '_')}`;
    const uploadUrl = await this.s3.getPresignedPut(key, mime, 300);

    // Update the category banner with the new image key
    await this.prisma.categoryBanner.update({
      where: { id },
      data: {
        image_url: key,
        image_mime: mime,
        image_filename: filename,
      },
    });

    return {
      uploadUrl,
      key,
      expiresIn: 300,
      message: 'Upload your image to the uploadUrl, then the image_url field will be automatically updated',
    };
  }
}
