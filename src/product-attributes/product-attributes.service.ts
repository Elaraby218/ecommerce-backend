import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAttributeDto } from './dto/create-attribute.dto';

@Injectable()
export class ProductAttributesService {
  constructor(private prisma: PrismaService) {}

  async createAttribute(productId: number, dto: CreateAttributeDto) {
    // Verify product exists
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) throw new NotFoundException('Product not found');

    return this.prisma.productAttribute.create({
      data: {
        product_id: productId,
        name: dto.name,
        value: dto.value,
      },
    });
  }

  async getProductAttributes(productId: number) {
    return this.prisma.productAttribute.findMany({
      where: { product_id: productId },
      orderBy: { name: 'asc' },
    });
  }

  async updateAttribute(attributeId: number, dto: CreateAttributeDto) {
    const attribute = await this.prisma.productAttribute.findUnique({
      where: { id: attributeId },
    });
    if (!attribute) throw new NotFoundException('Attribute not found');

    return this.prisma.productAttribute.update({
      where: { id: attributeId },
      data: {
        name: dto.name,
        value: dto.value,
      },
    });
  }

  async deleteAttribute(attributeId: number) {
    const attribute = await this.prisma.productAttribute.findUnique({
      where: { id: attributeId },
    });
    if (!attribute) throw new NotFoundException('Attribute not found');

    return this.prisma.productAttribute.delete({
      where: { id: attributeId },
    });
  }

  // Get all unique attribute names (for filtering)
  async getAttributeNames() {
    const attributes = await this.prisma.productAttribute.findMany({
      select: { name: true },
      distinct: ['name'],
    });
    return attributes.map((a) => a.name);
  }

  // Get all values for a specific attribute name
  async getAttributeValues(name: string) {
    const attributes = await this.prisma.productAttribute.findMany({
      where: { name },
      select: { value: true },
      distinct: ['value'],
    });
    return attributes.map((a) => a.value);
  }
}
