import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UploadImageDto } from './dto/upload-image.dto';
import { UpdateImageDto } from './dto/update-image.dto';
import * as fs from 'fs/promises';
import * as path from 'path';
import sharp from 'sharp';

@Injectable()
export class ProductImagesService {
  private readonly uploadDir = path.join(process.cwd(), 'uploads', 'products');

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

  async uploadImage(
    productId: number,
    file: Express.Multer.File,
    dto: UploadImageDto,
  ) {
    // Verify product exists
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) throw new NotFoundException('Product not found');

    // Generate unique filename
    const filename = `${Date.now()}-${file.originalname}`;
    const filepath = path.join(this.uploadDir, filename);

    // Optimize and save image using sharp
    await sharp(file.buffer)
      .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toFile(filepath);

    // If this is set as primary, unset other primary images
    if (dto.is_primary) {
      await this.prisma.productImage.updateMany({
        where: { product_id: productId, is_primary: true },
        data: { is_primary: false },
      });
    }

    // Create database record
    const url = `/uploads/products/${filename}`;
    return this.prisma.productImage.create({
      data: {
        product_id: productId,
        url,
        alt_text: dto.alt_text,
        is_primary: dto.is_primary ?? false,
        display_order: dto.display_order ?? 0,
      },
    });
  }

  async getProductImages(productId: number) {
    return this.prisma.productImage.findMany({
      where: { product_id: productId },
      orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
    });
  }

  async updateImage(imageId: number, dto: UpdateImageDto) {
    const image = await this.prisma.productImage.findUnique({
      where: { id: imageId },
    });
    if (!image) throw new NotFoundException('Image not found');

    // If setting as primary, unset others
    if (dto.is_primary) {
      await this.prisma.productImage.updateMany({
        where: { product_id: image.product_id, is_primary: true },
        data: { is_primary: false },
      });
    }

    return this.prisma.productImage.update({
      where: { id: imageId },
      data: dto,
    });
  }

  async deleteImage(imageId: number) {
    const image = await this.prisma.productImage.findUnique({
      where: { id: imageId },
    });
    if (!image) throw new NotFoundException('Image not found');

    // Delete file from filesystem
    const filepath = path.join(process.cwd(), image.url);
    try {
      await fs.unlink(filepath);
    } catch (error) {
      console.error('Failed to delete file:', error);
    }

    // Delete database record
    return this.prisma.productImage.delete({
      where: { id: imageId },
    });
  }

  async setPrimaryImage(imageId: number) {
    const image = await this.prisma.productImage.findUnique({
      where: { id: imageId },
    });
    if (!image) throw new NotFoundException('Image not found');

    // Unset other primary images
    await this.prisma.productImage.updateMany({
      where: { product_id: image.product_id, is_primary: true },
      data: { is_primary: false },
    });

    // Set this as primary
    return this.prisma.productImage.update({
      where: { id: imageId },
      data: { is_primary: true },
    });
  }
}
