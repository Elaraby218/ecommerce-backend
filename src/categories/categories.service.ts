import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateCategoryDto,
  CreateSubcategoryDto,
} from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import * as fs from 'fs/promises';
import * as path from 'path';
import { S3Service } from '../storage/s3.service';

@Injectable()
export class CategoriesService {
  private readonly uploadDir = path.join(
    process.cwd(),
    'uploads',
    'categories',
  );

  constructor(
    private prisma: PrismaService,
    private s3: S3Service,
  ) {
    this.ensureUploadDir();
  }

  private async ensureUploadDir() {
    try {
      await fs.access(this.uploadDir);
    } catch {
      await fs.mkdir(this.uploadDir, { recursive: true });
    }
  }

  async create(data: CreateCategoryDto) {
    return this.prisma.category.create({ data });
  }

  async createSubcategory(data: CreateSubcategoryDto) {
    const category = await this.prisma.category.findUnique({
      where: { id: data.category_id },
    });
    if (!category) throw new NotFoundException('Parent category not found');

    return this.prisma.subcategory.create({ data });
  }

  // Used by Public Controller
  async findAll() {
    const categories = await this.prisma.category.findMany({
      where: { status: 'VISIBLE' },
      include: {
        subcategories: {
          where: { status: 'VISIBLE' },
        },
      },
      orderBy: { display_order: 'asc' },
    });

    // Generate presigned URLs for all images
    const result = await Promise.all(
      categories.map(async (category) => {
        let categoryImageUrl: string | null = null;
        if (category.image_url && !category.image_url.startsWith('/uploads/')) {
          try {
            categoryImageUrl = await this.s3.getPresignedGet(
              category.image_url,
              3600,
            );
          } catch (err) {
            console.error(
              `Failed to get presigned URL for category ${category.id}:`,
              err,
            );
          }
        } else if (category.image_url) {
          categoryImageUrl = category.image_url; // Local path
        }

        const subcategoriesWithUrls = await Promise.all(
          category.subcategories.map(async (sub) => {
            let subImageUrl: string | null = null;
            if (sub.image_url && !sub.image_url.startsWith('/uploads/')) {
              try {
                subImageUrl = await this.s3.getPresignedGet(
                  sub.image_url,
                  3600,
                );
              } catch (err) {
                console.error(
                  `Failed to get presigned URL for subcategory ${sub.id}:`,
                  err,
                );
              }
            } else if (sub.image_url) {
              subImageUrl = sub.image_url; // Local path
            }
            return { ...sub, image_url: subImageUrl };
          }),
        );

        return {
          ...category,
          image_url: categoryImageUrl,
          subcategories: subcategoriesWithUrls,
        };
      }),
    );

    return result;
  }

  async findSubcategories(categoryId: number) {
    const subcategories = await this.prisma.subcategory.findMany({
      where: { category_id: categoryId, status: 'VISIBLE' },
    });

    // Generate presigned URLs for subcategory images
    const result = await Promise.all(
      subcategories.map(async (sub) => {
        let subImageUrl: string | null = null;
        if (sub.image_url && !sub.image_url.startsWith('/uploads/')) {
          try {
            subImageUrl = await this.s3.getPresignedGet(sub.image_url, 3600);
          } catch (err) {
            console.error(
              `Failed to get presigned URL for subcategory ${sub.id}:`,
              err,
            );
          }
        } else if (sub.image_url) {
          subImageUrl = sub.image_url;
        }
        return { ...sub, image_url: subImageUrl };
      }),
    );

    return result;
  }

  async findAllAdmin() {
    const categories = await this.prisma.category.findMany({
      include: { subcategories: true },
      orderBy: { display_order: 'asc' },
    });

    // Generate presigned URLs for all images
    const result = await Promise.all(
      categories.map(async (category) => {
        let categoryImageUrl: string | null = null;
        if (category.image_url && !category.image_url.startsWith('/uploads/')) {
          try {
            categoryImageUrl = await this.s3.getPresignedGet(
              category.image_url,
              3600,
            );
          } catch (err) {
            console.error(
              `Failed to get presigned URL for category ${category.id}:`,
              err,
            );
          }
        } else if (category.image_url) {
          categoryImageUrl = category.image_url;
        }

        const subcategoriesWithUrls = await Promise.all(
          category.subcategories.map(async (sub) => {
            let subImageUrl: string | null = null;
            if (sub.image_url && !sub.image_url.startsWith('/uploads/')) {
              try {
                subImageUrl = await this.s3.getPresignedGet(
                  sub.image_url,
                  3600,
                );
              } catch (err) {
                console.error(
                  `Failed to get presigned URL for subcategory ${sub.id}:`,
                  err,
                );
              }
            } else if (sub.image_url) {
              subImageUrl = sub.image_url;
            }
            return { ...sub, image_url: subImageUrl };
          }),
        );

        return {
          ...category,
          image_url: categoryImageUrl,
          subcategories: subcategoriesWithUrls,
        };
      }),
    );

    return result;
  }

  async findOne(id: number) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { subcategories: true },
    });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async update(id: number, data: UpdateCategoryDto) {
    return this.prisma.category.update({
      where: { id },
      data,
    });
  }

  // For object-storage flow we provide presign in controller and a complete handler
  async getUploadPresign(id: number, filename: string, mime: string) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Category not found');

    const key = `categories/${Date.now()}-${filename.replace(/\s+/g, '_')}`;
    const url = await this.s3.getPresignedPut(key, mime, 300);
    return { uploadUrl: url, key, expiresIn: 300 };
  }

  async completeImageUpload(
    id: number,
    payload: { key: string; filename: string; mime: string; size: number },
  ) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Category not found');

    // Delete previous object if it was stored in object storage (assume image_url stores key)
    if (category.image_url && !category.image_url.startsWith('/uploads/')) {
      try {
        await this.s3.deleteObject(category.image_url);
      } catch (err) {
        console.error('Failed to delete old object:', err);
      }
    }

    // Save metadata in DB; `image_url` will store the object key
    return this.prisma.category.update({
      where: { id },
      data: {
        image_url: payload.key,
        image_mime: payload.mime,
        image_filename: payload.filename,
        image_size: payload.size,
      },
    });
  }

  async getImage(id: number) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Category not found');

    // If image_url is an object storage key, return a presigned GET URL
    if (category.image_url && !category.image_url.startsWith('/uploads/')) {
      const presigned = await this.s3.getPresignedGet(category.image_url, 300);
      return { redirectUrl: presigned };
    }

    // Fallback: local file
    if (category.image_url) {
      const relative = category.image_url.replace(/^\/+/, '');
      const filepath = path.join(process.cwd(), relative);
      try {
        const buf = await fs.readFile(filepath);
        const mime = category.image_mime ?? 'image/jpeg';
        return { buffer: buf, mime };
      } catch (err) {
        throw new NotFoundException('Image file not found');
      }
    }

    throw new NotFoundException('No image for category');
  }

  async getUploadPresignSubcategory(
    id: number,
    filename: string,
    mime: string,
  ) {
    const sub = await this.prisma.subcategory.findUnique({ where: { id } });
    if (!sub) throw new NotFoundException('Subcategory not found');
    const key = `subcategories/${Date.now()}-${filename.replace(/\s+/g, '_')}`;
    const url = await this.s3.getPresignedPut(key, mime, 300);
    return { uploadUrl: url, key, expiresIn: 300 };
  }

  async completeSubcategoryImageUpload(
    id: number,
    payload: { key: string; filename: string; mime: string; size: number },
  ) {
    const sub = await this.prisma.subcategory.findUnique({ where: { id } });
    if (!sub) throw new NotFoundException('Subcategory not found');

    // Delete previous object if it was stored in object storage (assume image_url stores key)
    if (sub.image_url && !sub.image_url.startsWith('/uploads/')) {
      try {
        await this.s3.deleteObject(sub.image_url);
      } catch (err) {
        console.error('Failed to delete old object:', err);
      }
    }

    // Save metadata in DB; `image_url` will store the object key
    return this.prisma.subcategory.update({
      where: { id },
      data: {
        image_url: payload.key,
        image_mime: payload.mime,
        image_filename: payload.filename,
        image_size: payload.size,
      },
    });
  }

  async getSubcategoryImage(id: number) {
    const sub = await this.prisma.subcategory.findUnique({ where: { id } });
    if (!sub) throw new NotFoundException('Subcategory not found');

    // If image_url is an object storage key, return a presigned GET URL
    if (sub.image_url && !sub.image_url.startsWith('/uploads/')) {
      const presigned = await this.s3.getPresignedGet(sub.image_url, 300);
      return { redirectUrl: presigned };
    }

    // Fallback: local file
    if (sub.image_url) {
      const relative = sub.image_url.replace(/^\/+/, '');
      const filepath = path.join(process.cwd(), relative);
      try {
        const buf = await fs.readFile(filepath);
        const mime = sub.image_mime ?? 'image/jpeg';
        return { buffer: buf, mime };
      } catch (err) {
        throw new NotFoundException('Image file not found');
      }
    }

    throw new NotFoundException('No image for subcategory');
  }

  async remove(id: number) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Category not found');

    const subcategoryCount = await this.prisma.subcategory.count({
      where: { category_id: id },
    });
    const productCount = await this.prisma.product.count({
      where: { category_id: id },
    });

    if (subcategoryCount > 0 || productCount > 0) {
      const parts: string[] = [];
      if (subcategoryCount > 0)
        parts.push(`${subcategoryCount} subcategory(ies)`);
      if (productCount > 0) parts.push(`${productCount} product(s)`);
      throw new BadRequestException(
        `Cannot delete category: ${parts.join(' and ')} still reference this category. Reassign or remove them first.`,
      );
    }

    return this.prisma.category.delete({ where: { id } });
  }

  async updateSubcategory(id: number, data: any) {
    return this.prisma.subcategory.update({
      where: { id },
      data,
    });
  }

  async removeSubcategory(id: number) {
    const subcategory = await this.prisma.subcategory.findUnique({
      where: { id },
    });
    if (!subcategory) throw new NotFoundException('Subcategory not found');

    // Prevent deleting a subcategory that is still referenced by products
    const referencingProducts = await this.prisma.product.count({
      where: { subcategory_id: id },
    });
    if (referencingProducts > 0) {
      throw new BadRequestException(
        `Cannot delete subcategory: ${referencingProducts} product(s) still reference this subcategory. Reassign or remove those products first.`,
      );
    }

    return this.prisma.subcategory.delete({ where: { id } });
  }
}
