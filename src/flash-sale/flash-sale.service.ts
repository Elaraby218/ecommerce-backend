import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFlashSaleDto } from './dto/create-flash-sale.dto';
import { UpdateFlashSaleDto } from './dto/update-flash-sale.dto';
import { S3Service } from '../storage/s3.service';

@Injectable()
export class FlashSaleService {
  constructor(
    private prisma: PrismaService,
    private s3: S3Service,
  ) {}

  async create(data: CreateFlashSaleDto) {
    // Validate that end time is after start time
    if (new Date(data.sale_end_time) <= new Date(data.sale_start_time)) {
      throw new BadRequestException('Sale end time must be after start time');
    }

    return this.prisma.flashSale.create({ data });
  }

  async findAll() {
    const flashSales = await this.prisma.flashSale.findMany({
      where: {
        is_active: true,
        sale_end_time: { gte: new Date() }, // Only show active sales that haven't ended
      },
      orderBy: { sale_start_time: 'desc' },
    });

    // Generate presigned URLs for images
    return Promise.all(
      flashSales.map(async (sale) => {
        let imageUrl: string | null = null;
        if (sale.image_url && !sale.image_url.startsWith('/uploads/')) {
          try {
            imageUrl = await this.s3.getPresignedGet(sale.image_url, 3600);
          } catch (err) {
            console.error(
              `Failed to get presigned URL for flash sale ${sale.id}:`,
              err,
            );
          }
        } else if (sale.image_url) {
          imageUrl = sale.image_url;
        }
        return { ...sale, image_url: imageUrl };
      }),
    );
  }

  async findActive() {
    const now = new Date();
    const flashSales = await this.prisma.flashSale.findMany({
      where: {
        is_active: true,
        sale_start_time: { lte: now },
        sale_end_time: { gte: now },
      },
      orderBy: { sale_start_time: 'desc' },
    });

    // Generate presigned URLs for images
    return Promise.all(
      flashSales.map(async (sale) => {
        let imageUrl: string | null = null;
        if (sale.image_url && !sale.image_url.startsWith('/uploads/')) {
          try {
            imageUrl = await this.s3.getPresignedGet(sale.image_url, 3600);
          } catch (err) {
            console.error(
              `Failed to get presigned URL for flash sale ${sale.id}:`,
              err,
            );
          }
        } else if (sale.image_url) {
          imageUrl = sale.image_url;
        }
        return { ...sale, image_url: imageUrl };
      }),
    );
  }

  async findAllAdmin() {
    const flashSales = await this.prisma.flashSale.findMany({
      orderBy: { created_at: 'desc' },
    });

    // Generate presigned URLs for admin view
    return Promise.all(
      flashSales.map(async (sale) => {
        let imageUrl: string | null = null;
        if (sale.image_url && !sale.image_url.startsWith('/uploads/')) {
          try {
            imageUrl = await this.s3.getPresignedGet(sale.image_url, 3600);
          } catch (err) {
            console.error(
              `Failed to get presigned URL for flash sale ${sale.id}:`,
              err,
            );
          }
        } else if (sale.image_url) {
          imageUrl = sale.image_url;
        }
        return { ...sale, image_url: imageUrl };
      }),
    );
  }

  async findOne(id: number) {
    const flashSale = await this.prisma.flashSale.findUnique({
      where: { id },
    });

    if (!flashSale) {
      throw new NotFoundException(`Flash sale with ID ${id} not found`);
    }

    // Generate presigned URL
    let imageUrl: string | null = null;
    if (flashSale.image_url && !flashSale.image_url.startsWith('/uploads/')) {
      try {
        imageUrl = await this.s3.getPresignedGet(flashSale.image_url, 3600);
      } catch (err) {
        console.error(`Failed to get presigned URL for flash sale ${id}:`, err);
      }
    } else if (flashSale.image_url) {
      imageUrl = flashSale.image_url;
    }

    return { ...flashSale, image_url: imageUrl };
  }

  async update(id: number, data: UpdateFlashSaleDto) {
    await this.findOne(id); // Check if exists

    // Validate dates if both are provided
    if (data.sale_start_time && data.sale_end_time) {
      if (new Date(data.sale_end_time) <= new Date(data.sale_start_time)) {
        throw new BadRequestException('Sale end time must be after start time');
      }
    }

    return this.prisma.flashSale.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    await this.findOne(id); // Check if exists

    return this.prisma.flashSale.delete({
      where: { id },
    });
  }

  async getImageUploadUrl(id: number, filename: string, mime: string) {
    // Check if flash sale exists
    const flashSale = await this.prisma.flashSale.findUnique({
      where: { id },
    });
    if (!flashSale) {
      throw new NotFoundException(`Flash sale with ID ${id} not found`);
    }

    // Generate S3 key and presigned URL
    const key = `flash-sales/${id}/${Date.now()}-${filename.replace(/\s+/g, '_')}`;
    const uploadUrl = await this.s3.getPresignedPut(key, mime, 300);

    // Update the flash sale with the new image key
    await this.prisma.flashSale.update({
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
