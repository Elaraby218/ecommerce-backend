import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { S3Service } from '../storage/s3.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';

@Injectable()
export class ContentService {
  constructor(
    private prisma: PrismaService,
    private s3: S3Service,
  ) {}

  // --- Announcements ---
  async getActiveAnnouncements() {
    return this.prisma.homepageAnnouncement.findMany({
      where: { is_active: true },
    });
  }

  async findAllAnnouncements() {
    return this.prisma.homepageAnnouncement.findMany();
  }

  async createAnnouncement(dto: CreateAnnouncementDto) {
    return this.prisma.homepageAnnouncement.create({ data: dto });
  }

  async updateAnnouncement(id: number, dto: UpdateAnnouncementDto) {
    return this.prisma.homepageAnnouncement.update({
      where: { id },
      data: dto,
    });
  }

  async removeAnnouncement(id: number) {
    return this.prisma.homepageAnnouncement.delete({ where: { id } });
  }

  // --- Sections (Stub for now as user asked for code) ---

  async createSection(data: any) {
    return this.prisma.homepageSection.create({ data });
  }

  async updateSection(id: number, data: any) {
    return this.prisma.homepageSection.update({ where: { id }, data });
  }

  async getUploadPresignSection(id: number, filename: string, mime: string) {
    const sec = await this.prisma.homepageSection.findUnique({ where: { id } });
    if (!sec) throw new NotFoundException('Homepage Section not found');

    const key = `homepage/${Date.now()}-${filename.replace(/\s+/g, '_')}`;
    const url = await this.s3.getPresignedPut(key, mime, 300);
    return { uploadUrl: url, key, expiresIn: 300 };
  }

  async completeSectionImageUpload(
    id: number,
    payload: { key: string; filename: string; mime: string; size: number },
  ) {
    const sec = await this.prisma.homepageSection.findUnique({ where: { id } });
    if (!sec) throw new NotFoundException('Homepage Section not found');

    if (sec.image_url) {
      try {
        await this.s3.deleteObject(sec.image_url);
      } catch (err) {
        console.error('Failed to delete old object:', err);
      }
    }

    return this.prisma.homepageSection.update({
      where: { id },
      data: {
        image_url: payload.key, // HomepageSection only has image_url field
      },
    });
  }

  async removeSection(id: number) {
    return this.prisma.homepageSection.delete({ where: { id } });
  }

  // Admin: return all sections (visible and not visible) with presigned image URLs
  async findAllSections() {
    const sections = await this.prisma.homepageSection.findMany({
      orderBy: { display_order: 'asc' },
    });

    const expires = parseInt(
      process.env.SIGNED_URL_EXPIRES_SECONDS || '3600',
      10,
    );

    const sectionsWithUrls = await Promise.all(
      sections.map(async (sec) => {
        let url = sec.image_url;

        try {
          if (url) {
            const looksLikePresigned =
              url.includes('X-Amz-') || url.includes('x-amz-');

            if (!url.startsWith('http') || looksLikePresigned) {
              let key: string | undefined = undefined;

              if (!url.startsWith('http')) {
                key = url;
              } else if (looksLikePresigned) {
                const marker = '/s3/';
                const idx = url.indexOf(marker);
                if (idx !== -1) {
                  key = url.substring(idx + marker.length).split('?')[0];
                  if (
                    process.env.S3_BUCKET &&
                    key.startsWith(process.env.S3_BUCKET + '/')
                  ) {
                    key = key.substring(process.env.S3_BUCKET.length + 1);
                  }
                }
              }

              if (key) {
                url = await this.s3.getPresignedGet(key, expires);
              }
            }
          }
        } catch (err) {
          console.error(
            `Failed to get presigned URL for section ${sec.id}:`,
            err,
          );
        }

        return { ...sec, image_url: url };
      }),
    );

    return sectionsWithUrls;
  }
  async getHomepage() {
    // Aggregate all active content
    const announcements = await this.getActiveAnnouncements();
    const sections = await this.prisma.homepageSection.findMany({
      where: { is_visible: true },
      orderBy: { display_order: 'asc' },
    });

    const expires = parseInt(
      process.env.SIGNED_URL_EXPIRES_SECONDS || '3600',
      10,
    );

    // Generate presigned URLs for all section images
    const sectionsWithUrls = await Promise.all(
      sections.map(async (sec) => {
        let url = sec.image_url;

        try {
          if (url) {
            const looksLikePresigned =
              url.includes('X-Amz-') || url.includes('x-amz-');

            if (!url.startsWith('http') || looksLikePresigned) {
              let key: string | undefined = undefined;

              if (!url.startsWith('http')) {
                key = url;
              } else if (looksLikePresigned) {
                const marker = '/s3/';
                const idx = url.indexOf(marker);
                if (idx !== -1) {
                  key = url.substring(idx + marker.length).split('?')[0];
                  if (
                    process.env.S3_BUCKET &&
                    key.startsWith(process.env.S3_BUCKET + '/')
                  ) {
                    key = key.substring(process.env.S3_BUCKET.length + 1);
                  }
                }
              }

              if (key) {
                url = await this.s3.getPresignedGet(key, expires);
              }
            }
          }
        } catch (err) {
          console.error(
            `Failed to get presigned URL for section ${sec.id}:`,
            err,
          );
        }

        return { ...sec, image_url: url };
      }),
    );

    return { announcements, sections: sectionsWithUrls };
  }
}
