import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { S3Service } from '../storage/s3.service';

@Injectable()
export class WishlistService {
  constructor(
    private prisma: PrismaService,
    private s3: S3Service,
  ) {}

  async getWishlist(userId: number) {
    let wishlist = await this.prisma.wishlist.findUnique({
      where: { user_id: userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
                },
              },
            },
          },
        },
      },
    });

    if (!wishlist) {
      wishlist = await this.prisma.wishlist.create({
        data: { user_id: userId },
        include: {
          items: {
            include: {
              product: {
                include: {
                  images: {
                    orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
                  },
                },
              },
            },
          },
        },
      });
    }

    // Map product images to presigned URLs
    const mappedItems = await Promise.all(
      wishlist.items.map(async (item) => {
        const mappedProduct = {
          ...item.product,
          images: await Promise.all(
            (item.product as any).images.map(async (img: any) => ({
              ...img,
              url: await this.mapImageUrl(img.url),
            })),
          ),
        };
        return { ...item, product: mappedProduct };
      }),
    );

    return { ...wishlist, items: mappedItems };
  }

  private async mapImageUrl(url: string | null): Promise<string | null> {
    if (!url) return null;
    if (url.startsWith('/uploads/')) return url;
    try {
      return await this.s3.getPresignedGet(url, 3600);
    } catch (err) {
      console.error(`Failed to get presigned URL for ${url}:`, err);
      return url;
    }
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
