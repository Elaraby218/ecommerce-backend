import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHeroSectionDto } from './dto/create-hero-section.dto';
import { UpdateHeroSectionDto } from './dto/update-hero-section.dto';
import { S3Service } from '../storage/s3.service';

@Injectable()
export class HeroSectionService {
  constructor(
    private prisma: PrismaService,
    private s3: S3Service,
  ) {}

  async create(data: CreateHeroSectionDto) {
    return this.prisma.heroSection.create({ data });
  }

  async findAll() {
    const heroSections = await this.prisma.heroSection.findMany({
      where: { is_visible: true },
      orderBy: { created_at: 'desc' },
    });

    // Generate presigned URLs for images
    return Promise.all(
      heroSections.map(async (section) => {
        let imageUrl: string | null = null;
        if (section.image_url && !section.image_url.startsWith('/uploads/')) {
          try {
            imageUrl = await this.s3.getPresignedGet(section.image_url, 3600);
          } catch (err) {
            console.error(
              `Failed to get presigned URL for hero section ${section.id}:`,
              err,
            );
          }
        } else if (section.image_url) {
          imageUrl = section.image_url;
        }
        return { ...section, image_url: imageUrl };
      }),
    );
  }

  async findAllAdmin() {
    const heroSections = await this.prisma.heroSection.findMany({
      orderBy: { created_at: 'desc' },
    });

    // Generate presigned URLs for admin view
    return Promise.all(
      heroSections.map(async (section) => {
        let imageUrl: string | null = null;
        if (section.image_url && !section.image_url.startsWith('/uploads/')) {
          try {
            imageUrl = await this.s3.getPresignedGet(section.image_url, 3600);
          } catch (err) {
            console.error(
              `Failed to get presigned URL for hero section ${section.id}:`,
              err,
            );
          }
        } else if (section.image_url) {
          imageUrl = section.image_url;
        }
        return { ...section, image_url: imageUrl };
      }),
    );
  }

  async findOne(id: number) {
    const heroSection = await this.prisma.heroSection.findUnique({
      where: { id },
    });

    if (!heroSection) {
      throw new NotFoundException(`Hero section with ID ${id} not found`);
    }

    // Generate presigned URL
    let imageUrl: string | null = null;
    if (
      heroSection.image_url &&
      !heroSection.image_url.startsWith('/uploads/')
    ) {
      try {
        imageUrl = await this.s3.getPresignedGet(heroSection.image_url, 3600);
      } catch (err) {
        console.error(
          `Failed to get presigned URL for hero section ${id}:`,
          err,
        );
      }
    } else if (heroSection.image_url) {
      imageUrl = heroSection.image_url;
    }

    return { ...heroSection, image_url: imageUrl };
  }

  async update(id: number, data: UpdateHeroSectionDto) {
    await this.findOne(id); // Check if exists

    return this.prisma.heroSection.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    await this.findOne(id); // Check if exists

    return this.prisma.heroSection.delete({
      where: { id },
    });
  }

  async getImageUploadUrl(id: number, filename: string, mime: string) {
    // Check if hero section exists
    const heroSection = await this.prisma.heroSection.findUnique({
      where: { id },
    });
    if (!heroSection) {
      throw new NotFoundException(`Hero section with ID ${id} not found`);
    }

    // Generate S3 key and presigned URL
    const key = `hero-sections/${id}/${Date.now()}-${filename.replace(/\s+/g, '_')}`;
    const uploadUrl = await this.s3.getPresignedPut(key, mime, 300);

    // Update the hero section with the new image key
    await this.prisma.heroSection.update({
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
