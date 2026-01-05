import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { S3Service } from '../storage/s3.service';

@Injectable()
export class BrandsService {
  constructor(
    private prisma: PrismaService,
    private s3: S3Service,
  ) {}

  async create(data: CreateBrandDto) {
    return this.prisma.brand.create({ data });
  }

  async findAll() {
    const brands = await this.prisma.brand.findMany({
      where: { is_visible: true },
      orderBy: { display_order: 'asc' },
    });

    // Generate presigned URLs for images
    return Promise.all(
      brands.map(async (brand) => {
        let imageUrl: string | null = null;
        if (brand.image_url && !brand.image_url.startsWith('/uploads/')) {
          try {
            imageUrl = await this.s3.getPresignedGet(brand.image_url, 3600);
          } catch (err) {
            console.error(
              `Failed to get presigned URL for brand ${brand.id}:`,
              err,
            );
          }
        } else if (brand.image_url) {
          imageUrl = brand.image_url;
        }
        return { ...brand, image_url: imageUrl };
      }),
    );
  }

  async findAllAdmin() {
    const brands = await this.prisma.brand.findMany({
      orderBy: { display_order: 'asc' },
    });

    // Generate presigned URLs for admin view
    return Promise.all(
      brands.map(async (brand) => {
        let imageUrl: string | null = null;
        if (brand.image_url && !brand.image_url.startsWith('/uploads/')) {
          try {
            imageUrl = await this.s3.getPresignedGet(brand.image_url, 3600);
          } catch (err) {
            console.error(
              `Failed to get presigned URL for brand ${brand.id}:`,
              err,
            );
          }
        } else if (brand.image_url) {
          imageUrl = brand.image_url;
        }
        return { ...brand, image_url: imageUrl };
      }),
    );
  }

  async findOne(id: number) {
    const brand = await this.prisma.brand.findUnique({
      where: { id },
    });

    if (!brand) {
      throw new NotFoundException(`Brand with ID ${id} not found`);
    }

    // Generate presigned URL
    let imageUrl: string | null = null;
    if (brand.image_url && !brand.image_url.startsWith('/uploads/')) {
      try {
        imageUrl = await this.s3.getPresignedGet(brand.image_url, 3600);
      } catch (err) {
        console.error(`Failed to get presigned URL for brand ${id}:`, err);
      }
    } else if (brand.image_url) {
      imageUrl = brand.image_url;
    }

    return { ...brand, image_url: imageUrl };
  }

  async update(id: number, data: UpdateBrandDto) {
    await this.findOne(id); // Check if exists

    return this.prisma.brand.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    await this.findOne(id); // Check if exists

    return this.prisma.brand.delete({
      where: { id },
    });
  }

  async getImageUploadUrl(id: number, filename: string, mime: string) {
    // Check if brand exists
    const brand = await this.prisma.brand.findUnique({
      where: { id },
    });
    if (!brand) {
      throw new NotFoundException(`Brand with ID ${id} not found`);
    }

    // Generate S3 key and presigned URL
    const key = `brands/${id}/${Date.now()}-${filename.replace(/\s+/g, '_')}`;
    const uploadUrl = await this.s3.getPresignedPut(key, mime, 300);

    // Update the brand with the new image key
    await this.prisma.brand.update({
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
