import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { S3Service } from '../storage/s3.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';

@Injectable()
export class ContentService {
  constructor(private prisma: PrismaService, private s3: S3Service) {}

  // --- Announcements ---
  async getActiveAnnouncements() {
    return this.prisma.homepageAnnouncement.findMany({ where: { is_active: true } });
  }

  async findAllAnnouncements() {
    return this.prisma.homepageAnnouncement.findMany();
  }

  async createAnnouncement(dto: CreateAnnouncementDto) {
    return this.prisma.homepageAnnouncement.create({ data: dto });
  }

  async updateAnnouncement(id: number, dto: UpdateAnnouncementDto) {
    return this.prisma.homepageAnnouncement.update({ where: { id }, data: dto });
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

  async completeSectionImageUpload(id: number, payload: { key: string; filename: string; mime: string; size: number }) {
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
        image_url: payload.key,
        image_mime: payload.mime,
        image_filename: payload.filename,
        image_size: payload.size,
      },
    });
  }
  
  async removeSection(id: number) {
    return this.prisma.homepageSection.delete({ where: { id } });
  }

  async getHomepage() {
      // Aggregate all active content
      const announcements = await this.getActiveAnnouncements();
      const sections = await this.prisma.homepageSection.findMany({ 
          where: { is_visible: true }, 
          orderBy: { display_order: 'asc' } 
      });

      // Generate presigned URLs for all section images
      const sectionsWithUrls = await Promise.all(
        sections.map(async (sec) => {
          let url = sec.image_url;
          if (url && !url.startsWith('http')) {
            try {
              url = await this.s3.getPresignedGet(url, 3600);
            } catch (err) {
              console.error(`Failed to get presigned URL for section ${sec.id}:`, err);
            }
          }
          return { ...sec, image_url: url };
        }),
      );

      return { announcements, sections: sectionsWithUrls };
  }
}
