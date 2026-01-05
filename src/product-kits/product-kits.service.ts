import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductKitDto } from './dto/create-product-kit.dto';
import { UpdateProductKitDto } from './dto/update-product-kit.dto';
import { S3Service } from '../storage/s3.service';

@Injectable()
export class ProductKitsService {
  constructor(
    private prisma: PrismaService,
    private s3: S3Service,
  ) {}

  async create(data: CreateProductKitDto) {
    // Validate that all products exist
    const productIds = data.products.map((p) => p.product_id);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (products.length !== productIds.length) {
      throw new NotFoundException('One or more products not found');
    }

    // Check for duplicate products
    const uniqueIds = new Set(productIds);
    if (uniqueIds.size !== productIds.length) {
      throw new BadRequestException(
        'Duplicate products are not allowed in a kit',
      );
    }

    // Create the kit with its items
    const { products: kitProducts, ...kitData } = data;

    return this.prisma.productKit.create({
      data: {
        ...kitData,
        products: {
          create: kitProducts.map((item, index) => ({
            product_id: item.product_id,
            quantity: item.quantity,
            display_order: item.display_order ?? index + 1,
          })),
        },
      },
      include: {
        products: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
                  take: 1,
                },
                inventory: true,
              },
            },
          },
          orderBy: { display_order: 'asc' },
        },
      },
    });
  }

  async findAll() {
    const kits = await this.prisma.productKit.findMany({
      where: { is_active: true },
      include: {
        products: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
                  take: 1,
                },
                inventory: true,
              },
            },
          },
          orderBy: { display_order: 'asc' },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    // Filter kits that have at least one valid product
    const validKits = kits.filter((kit) =>
      kit.products.some(
        (item) =>
          item.product !== null &&
          item.product.status === 'ACTIVE' &&
          !item.product.is_deleted,
      ),
    );

    // Generate presigned URLs
    return Promise.all(
      validKits.map(async (kit) => {
        // Kit image
        let kitImageUrl: string | null = null;
        if (kit.image_url && !kit.image_url.startsWith('/uploads/')) {
          try {
            kitImageUrl = await this.s3.getPresignedGet(kit.image_url, 3600);
          } catch (err) {
            console.error(
              `Failed to get presigned URL for kit ${kit.id}:`,
              err,
            );
          }
        } else if (kit.image_url) {
          kitImageUrl = kit.image_url;
        }

        // Product images
        const productsWithUrls = await Promise.all(
          kit.products
            .filter((item) => item.product !== null)
            .map(async (item) => {
              const images = await Promise.all(
                (item.product.images || []).map(async (img) => {
                  let imageUrl: string | null = null;
                  if (img.url && !img.url.startsWith('/uploads/')) {
                    try {
                      imageUrl = await this.s3.getPresignedGet(img.url, 3600);
                    } catch (err) {
                      console.error(
                        `Failed to get presigned URL for image ${img.id}:`,
                        err,
                      );
                    }
                  } else if (img.url) {
                    imageUrl = img.url;
                  }
                  return { ...img, url: imageUrl };
                }),
              );

              return {
                ...item,
                product: {
                  ...item.product,
                  images,
                },
              };
            }),
        );

        return {
          ...kit,
          image_url: kitImageUrl,
          products: productsWithUrls,
        };
      }),
    );
  }

  async findAllAdmin() {
    const kits = await this.prisma.productKit.findMany({
      include: {
        products: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
                  take: 1,
                },
                inventory: true,
              },
            },
          },
          orderBy: { display_order: 'asc' },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    // Generate presigned URLs for admin
    return Promise.all(
      kits.map(async (kit) => {
        // Kit image
        let kitImageUrl: string | null = null;
        if (kit.image_url && !kit.image_url.startsWith('/uploads/')) {
          try {
            kitImageUrl = await this.s3.getPresignedGet(kit.image_url, 3600);
          } catch (err) {
            console.error(
              `Failed to get presigned URL for kit ${kit.id}:`,
              err,
            );
          }
        } else if (kit.image_url) {
          kitImageUrl = kit.image_url;
        }

        // Product images
        const productsWithUrls = await Promise.all(
          kit.products.map(async (item) => {
            const images = await Promise.all(
              (item.product?.images || []).map(async (img) => {
                let imageUrl: string | null = null;
                if (img.url && !img.url.startsWith('/uploads/')) {
                  try {
                    imageUrl = await this.s3.getPresignedGet(img.url, 3600);
                  } catch (err) {
                    console.error(
                      `Failed to get presigned URL for image ${img.id}:`,
                      err,
                    );
                  }
                } else if (img.url) {
                  imageUrl = img.url;
                }
                return { ...img, url: imageUrl };
              }),
            );

            return {
              ...item,
              product: item.product
                ? {
                    ...item.product,
                    images,
                  }
                : null,
            };
          }),
        );

        return {
          ...kit,
          image_url: kitImageUrl,
          products: productsWithUrls,
        };
      }),
    );
  }

  async findOne(id: number) {
    const kit = await this.prisma.productKit.findUnique({
      where: { id },
      include: {
        products: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
                  take: 1,
                },
                inventory: true,
              },
            },
          },
          orderBy: { display_order: 'asc' },
        },
      },
    });

    if (!kit) {
      throw new NotFoundException(`Product kit with ID ${id} not found`);
    }

    // Generate presigned URLs
    let kitImageUrl: string | null = null;
    if (kit.image_url && !kit.image_url.startsWith('/uploads/')) {
      try {
        kitImageUrl = await this.s3.getPresignedGet(kit.image_url, 3600);
      } catch (err) {
        console.error(`Failed to get presigned URL for kit ${kit.id}:`, err);
      }
    } else if (kit.image_url) {
      kitImageUrl = kit.image_url;
    }

    const productsWithUrls = await Promise.all(
      kit.products.map(async (item) => {
        const images = await Promise.all(
          (item.product?.images || []).map(async (img) => {
            let imageUrl: string | null = null;
            if (img.url && !img.url.startsWith('/uploads/')) {
              try {
                imageUrl = await this.s3.getPresignedGet(img.url, 3600);
              } catch (err) {
                console.error(
                  `Failed to get presigned URL for image ${img.id}:`,
                  err,
                );
              }
            } else if (img.url) {
              imageUrl = img.url;
            }
            return { ...img, url: imageUrl };
          }),
        );

        return {
          ...item,
          product: item.product
            ? {
                ...item.product,
                images,
              }
            : null,
        };
      }),
    );

    return {
      ...kit,
      image_url: kitImageUrl,
      products: productsWithUrls,
    };
  }

  async update(id: number, data: UpdateProductKitDto) {
    await this.findOne(id); // Check if exists

    const { products: kitProducts, ...kitData } = data;

    // If products are being updated, validate them
    if (kitProducts) {
      const productIds = kitProducts.map((p) => p.product_id);
      const products = await this.prisma.product.findMany({
        where: { id: { in: productIds } },
      });

      if (products.length !== productIds.length) {
        throw new NotFoundException('One or more products not found');
      }

      // Check for duplicate products
      const uniqueIds = new Set(productIds);
      if (uniqueIds.size !== productIds.length) {
        throw new BadRequestException(
          'Duplicate products are not allowed in a kit',
        );
      }

      // Delete old items and create new ones
      await this.prisma.productKitItem.deleteMany({
        where: { product_kit_id: id },
      });

      return this.prisma.productKit.update({
        where: { id },
        data: {
          ...kitData,
          products: {
            create: kitProducts.map((item, index) => ({
              product_id: item.product_id,
              quantity: item.quantity,
              display_order: item.display_order ?? index + 1,
            })),
          },
        },
        include: {
          products: {
            include: {
              product: {
                include: {
                  images: {
                    orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
                    take: 1,
                  },
                  inventory: true,
                },
              },
            },
            orderBy: { display_order: 'asc' },
          },
        },
      });
    }

    return this.prisma.productKit.update({
      where: { id },
      data: kitData,
      include: {
        products: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
                  take: 1,
                },
                inventory: true,
              },
            },
          },
          orderBy: { display_order: 'asc' },
        },
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id); // Check if exists

    // Delete all items first (cascade should handle this, but being explicit)
    await this.prisma.productKitItem.deleteMany({
      where: { product_kit_id: id },
    });

    return this.prisma.productKit.delete({
      where: { id },
    });
  }

  async getImageUploadUrl(id: number, filename: string, mime: string) {
    // Check if product kit exists
    const productKit = await this.prisma.productKit.findUnique({
      where: { id },
    });
    if (!productKit) {
      throw new NotFoundException(`Product kit with ID ${id} not found`);
    }

    // Generate S3 key and presigned URL
    const key = `product-kits/${id}/${Date.now()}-${filename.replace(/\s+/g, '_')}`;
    const uploadUrl = await this.s3.getPresignedPut(key, mime, 300);

    // Update the product kit with the new image key
    await this.prisma.productKit.update({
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
