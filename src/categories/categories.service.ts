import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto, CreateSubcategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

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
