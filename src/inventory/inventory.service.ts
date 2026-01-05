import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.inventory.findMany({
      include: { product: true },
    });
  }

  async findOne(productId: number) {
    const inventory = await this.prisma.inventory.findUnique({
      where: { product_id: productId },
      include: { product: true },
    });
    if (!inventory)
      throw new NotFoundException('Inventory not found for this product');
    return inventory;
  }

  async increaseStock(productId: number, amount: number) {
    return this.prisma.inventory.update({
      where: { product_id: productId },
      data: { stock_quantity: { increment: amount } },
      include: { product: true },
    });
  }

  async decreaseStock(productId: number, amount: number) {
    // Should check if stock goes below 0? For now assuming simple adjustments
    return this.prisma.inventory.update({
      where: { product_id: productId },
      data: { stock_quantity: { decrement: amount } },
      include: { product: true },
    });
  }

  async updateThreshold(productId: number, threshold: number) {
    return this.prisma.inventory.update({
      where: { product_id: productId },
      data: { min_stock_threshold: threshold },
      include: { product: true },
    });
  }
}
