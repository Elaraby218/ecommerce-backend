import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  async getCart(userId: number) {
    let cart = await this.prisma.cart.findUnique({
      where: { user_id: userId },
      include: { items: { include: { product: true } } },
    });

    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { user_id: userId },
        include: { items: { include: { product: true } } },
      });
    }

    return cart;
  }

  async addToCart(userId: number, productId: number, quantity: number) {
    const cart = await this.getCart(userId);
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');

    const existingItem = cart.items.find((item) => item.product_id === productId);

    if (existingItem) {
      return this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
    } else {
      return this.prisma.cartItem.create({
        data: {
          cart_id: cart.id,
          product_id: productId,
          quantity,
          price_snapshot: product.price,
        },
      });
    }
  }

  async updateItemQuantity(userId: number, itemId: number, quantity: number) {
    const cart = await this.getCart(userId);
    const item = await this.prisma.cartItem.findUnique({ where: { id: itemId } });
    
    if (!item || item.cart_id !== cart.id) {
      throw new NotFoundException('Item not found in your cart');
    }

    if (quantity <= 0) {
      return this.removeItem(userId, itemId);
    }

    return this.prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });
  }

  async removeItem(userId: number, itemId: number) {
    const cart = await this.getCart(userId);
    const item = await this.prisma.cartItem.findUnique({ where: { id: itemId } });
    
    if (!item || item.cart_id !== cart.id) {
      throw new NotFoundException('Item not found in your cart');
    }

    return this.prisma.cartItem.delete({ where: { id: itemId } });
  }

  async clearCart(userId: number) {
    const cart = await this.getCart(userId);
    return this.prisma.cartItem.deleteMany({
      where: { cart_id: cart.id },
    });
  }
}
