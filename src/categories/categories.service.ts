import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto, CreateSubcategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import * as fs from 'fs/promises';
import * as path from 'path';
import sharp from 'sharp';

@Injectable()
export class CategoriesService {
  private readonly uploadDir = path.join(process.cwd(), 'uploads', 'categories');

  constructor(private prisma: PrismaService) {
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
    return this.prisma.category.findMany({
      where: { status: 'VISIBLE' },
      include: {
        subcategories: {
          where: { status: 'VISIBLE' },
        },
      },
      orderBy: { display_order: 'asc' },
    });
  }

  async findSubcategories(categoryId: number) {
      return this.prisma.subcategory.findMany({
          where: { category_id: categoryId, status: 'VISIBLE' }
      });
  }

  async findAllAdmin() {
    return this.prisma.category.findMany({
      include: { subcategories: true },
      orderBy: { display_order: 'asc' },
    });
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

  async uploadImage(id: number, file: Express.Multer.File) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Category not found');

    // Generate unique filename
    const filename = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
    const filepath = path.join(this.uploadDir, filename);

    // Optimize and save image
    await sharp(file.buffer)
      .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toFile(filepath);

    // If there was an old image, delete it
    if (category.image_url && category.image_url.startsWith('/uploads/categories/')) {
      const oldPath = path.join(process.cwd(), category.image_url);
      try {
        await fs.unlink(oldPath);
      } catch (err) {
        console.error('Failed to delete old category image:', err);
      }
    }

    const url = `/uploads/categories/${filename}`;
    return this.prisma.category.update({
      where: { id },
      data: { image_url: url },
    });
  }

  async remove(id: number) {
    return this.prisma.category.delete({ where: { id } });
  }

  async updateSubcategory(id: number, data: any) {
    return this.prisma.subcategory.update({
        where: { id },
        data
    });
  }

  async removeSubcategory(id: number) {
    return this.prisma.subcategory.delete({ where: { id } });
  }
}
