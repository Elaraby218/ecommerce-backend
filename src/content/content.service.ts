import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';

@Injectable()
export class ContentService {
  constructor(private prisma: PrismaService) {}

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
      return { announcements, sections };
  }
}
