import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WishlistService {
  constructor(private prisma: PrismaService) {}

  async getWishlist(userId: number) {
    let wishlist = await this.prisma.wishlist.findUnique({
      where: { user_id: userId },
      include: { items: { include: { product: true } } },
    });

    if (!wishlist) {
      wishlist = await this.prisma.wishlist.create({
        data: { user_id: userId },
        include: { items: { include: { product: true } } },
      });
    }

    return wishlist;
  }

  async addItem(userId: number, productId: number) {
    const wishlist = await this.getWishlist(userId);
    
    // Check if already in wishlist
    const exists = wishlist.items.find((item) => item.product_id === productId);
    if (exists) throw new ConflictException('Product already in wishlist');

    return this.prisma.wishlistItem.create({
      data: {
        wishlist_id: wishlist.id,
        product_id: productId,
      },
    });
  }

  async removeItem(userId: number, productId: number) {
    const wishlist = await this.getWishlist(userId);
    const item = wishlist.items.find((item) => item.product_id === productId);

    if (!item) throw new NotFoundException('Item not found in wishlist');

    return this.prisma.wishlistItem.delete({
      where: { id: item.id },
    });
  }
}
