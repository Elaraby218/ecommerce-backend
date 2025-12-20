import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UploadImageDto } from './dto/upload-image.dto';
import { UpdateImageDto } from './dto/update-image.dto';
import * as fs from 'fs/promises';
import * as path from 'path';
import sharp from 'sharp';
import { S3Service } from '../storage/s3.service';

@Injectable()
export class ProductImagesService {
  private readonly uploadDir = path.join(process.cwd(), 'uploads', 'products');

  constructor(private prisma: PrismaService, private s3: S3Service) {
    this.ensureUploadDir();
  }

  private async ensureUploadDir() {
    try {
      await fs.access(this.uploadDir);
    } catch {
      await fs.mkdir(this.uploadDir, { recursive: true });
    }
  }

  // presign flow: client obtains presigned PUT URL, uploads directly to S3, then calls complete
  async getUploadPresign(productId: number, filename: string, mime: string) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');
    const key = `products/${productId}/${Date.now()}-${filename.replace(/\s+/g, '_')}`;
    const url = await this.s3.getPresignedPut(key, mime, 300);
    return { uploadUrl: url, key, expiresIn: 300 };
  }

  async completeImageUpload(productId: number, dto: UploadImageDto & { key: string; filename: string; mime: string; size: number }) {
    // If this is set as primary, unset other primary images
    if (dto.is_primary) {
      await this.prisma.productImage.updateMany({
        where: { product_id: productId, is_primary: true },
        data: { is_primary: false },
      });
    }

    return this.prisma.productImage.create({
      data: {
        product_id: productId,
        url: dto.key,
        alt_text: dto.alt_text,
        is_primary: dto.is_primary ?? false,
        display_order: dto.display_order ?? 0,
        image_mime: dto.mime,
        image_filename: dto.filename,
        image_size: dto.size,
      },
    });
  }

  async getImage(imageId: number) {
    const image = await this.prisma.productImage.findUnique({ where: { id: imageId } });
    if (!image) throw new NotFoundException('Image not found');

    if (image.url && !image.url.startsWith('/uploads/')) {
      const publicUrl = this.s3.getPublicUrl(image.url);
      if (publicUrl) return { redirectUrl: publicUrl };

      const presigned = await this.s3.getPresignedGet(image.url, 3600);
      return { redirectUrl: presigned };
    }

    if (image.url) {
      const relative = image.url.replace(/^\/+/, '');
      const filepath = path.join(process.cwd(), relative);
      try {
        const buf = await fs.readFile(filepath);
        const mime = image.image_mime ?? 'image/jpeg';
        return { buffer: buf, mime };
      } catch (err) {
        throw new NotFoundException('Image file not found');
      }
    }
    throw new NotFoundException('No image available');
  }

  async getProductImages(productId: number) {
    const images = await this.prisma.productImage.findMany({
      where: { product_id: productId },
      orderBy: [{ is_primary: 'desc' }, { display_order: 'asc' }],
    });

    return images.map(img => ({
      ...img,
      url: img.url && !img.url.startsWith('/uploads/') 
        ? this.s3.getPublicUrl(img.url) 
        : img.url
    }));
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

    // Delete from object storage if stored there
    if (image.url && !image.url.startsWith('/uploads/')) {
      try {
        await this.s3.deleteObject(image.url);
      } catch (err) {
        console.error('Failed to delete object:', err);
      }
    } else if (image.url) {
      const relative = image.url.replace(/^\/+/, '');
      const filepath = path.join(process.cwd(), relative);
      try {
        await fs.unlink(filepath);
      } catch (error) {
        console.error('Failed to delete file:', error);
      }
    }

    // Delete database record
    return this.prisma.productImage.delete({ where: { id: imageId } });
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
