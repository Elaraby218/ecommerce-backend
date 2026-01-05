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

  // Get presigned URL for uploading a new image to a section
  async getUploadPresignSection(id: number, filename: string, mime: string) {
    const sec = await this.prisma.homepageSection.findUnique({ 
      where: { id },
      include: { images: true }
    });
    if (!sec) throw new NotFoundException('Homepage Section not found');

    // Check if section already has 3 images
    if (sec.images.length >= 3) {
      throw new Error('Section cannot have more than 3 images');
    }

    const key = `homepage-sections/${id}/${Date.now()}-${filename.replace(/\s+/g, '_')}`;
    const url = await this.s3.getPresignedPut(key, mime, 300);
    return { uploadUrl: url, key, expiresIn: 300 };
  }

  // Complete the image upload by creating a HomepageSectionImage record
  async completeSectionImageUpload(
    id: number,
    payload: { key: string; filename: string; mime: string; size: number },
  ) {
    const sec = await this.prisma.homepageSection.findUnique({ 
      where: { id },
      include: { images: true }
    });
    if (!sec) throw new NotFoundException('Homepage Section not found');

    // Determine display order (max + 1)
    const maxOrder = sec.images.length > 0 
      ? Math.max(...sec.images.map(img => img.display_order))
      : -1;

    return this.prisma.homepageSectionImage.create({
      data: {
        section_id: id,
        image_url: payload.key,
        image_filename: payload.filename,
        image_mime: payload.mime,
        image_size: payload.size,
        display_order: maxOrder + 1,
      },
    });
  }

  // Direct upload - REMOVED: Not used by products/categories, using presigned URL flow only
  // async directUploadSectionImage(id: number, file: Express.Multer.File) {
  //   const sec = await this.prisma.homepageSection.findUnique({ 
  //     where: { id },
  //     include: { images: true }
  //   });
  //   if (!sec) throw new NotFoundException('Homepage Section not found');
  //   if (sec.images.length >= 3) {
  //     throw new Error('Section cannot have more than 3 images');
  //   }
  //   const timestamp = Date.now();
  //   const cleanFilename = file.originalname.replace(/\s+/g, '_');
  //   const key = `homepage-sections/${id}/${timestamp}-${cleanFilename}`;
  //   await this.s3.uploadBuffer(key, file.buffer, file.mimetype);
  //   const maxOrder = sec.images.length > 0 
  //     ? Math.max(...sec.images.map(img => img.display_order))
  //     : -1;
  //   return this.prisma.homepageSectionImage.create({
  //     data: {
  //       section_id: id,
  //       image_url: key,
  //       image_filename: file.originalname,
  //       image_mime: file.mimetype,
  //       image_size: file.size,
  //       display_order: maxOrder + 1,
  //     },
  //   });
  // }

  // Delete a specific image from a section
  async deleteSectionImage(sectionId: number, imageId: number) {
    const image = await this.prisma.homepageSectionImage.findFirst({
      where: { id: imageId, section_id: sectionId }
    });
    
    if (!image) {
      throw new NotFoundException('Image not found');
    }

    // Delete from S3
    try {
      await this.s3.deleteObject(image.image_url);
    } catch (err) {
      console.error('Failed to delete image from S3:', err);
    }

    // Delete from DB
    return this.prisma.homepageSectionImage.delete({ where: { id: imageId } });
  }

  // Update image display order
  async updateSectionImageOrder(imageId: number, display_order: number) {
    return this.prisma.homepageSectionImage.update({
      where: { id: imageId },
      data: { display_order }
    });
  }

  async removeSection(id: number) {
    // Get all images for deletion from S3
    const section = await this.prisma.homepageSection.findUnique({
      where: { id },
      include: { images: true }
    });

    if (section) {
      // Delete all images from S3
      for (const img of section.images) {
        try {
          await this.s3.deleteObject(img.image_url);
        } catch (err) {
          console.error('Failed to delete image from S3:', err);
        }
      }
    }

    // Delete section (cascade will delete images from DB)
    return this.prisma.homepageSection.delete({ where: { id } });
  }

  // Admin: return all sections (visible and not visible) with presigned image URLs
  async findAllSections() {
    const sections = await this.prisma.homepageSection.findMany({
      orderBy: { display_order: 'asc' },
      include: { images: true }, // Include related images
    });

    const expires = parseInt(
      process.env.SIGNED_URL_EXPIRES_SECONDS || '3600',
      10,
    );

    const sectionsWithUrls = await Promise.all(
      sections.map(async (sec) => {
        // Generate presigned URLs for all images
        const imagesWithUrls = await Promise.all(
          sec.images.map(async (img) => {
            let url = img.image_url;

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
                `Failed to get presigned URL for image ${img.id}:`,
                err,
              );
            }

            return { ...img, image_url: url };
          })
        );

        return { ...sec, images: imagesWithUrls };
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
      include: { images: true }, // Include related images
    });

    const expires = parseInt(
      process.env.SIGNED_URL_EXPIRES_SECONDS || '3600',
      10,
    );

    // Generate presigned URLs for all section images
    const sectionsWithUrls = await Promise.all(
      sections.map(async (sec) => {
        // Generate presigned URLs for all images
        const imagesWithUrls = await Promise.all(
          sec.images.map(async (img) => {
            let url = img.image_url;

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
                `Failed to get presigned URL for image ${img.id}:`,
                err,
              );
            }

            return { ...img, image_url: url };
          })
        );

        return { ...sec, images: imagesWithUrls };
      }),
    );

    return { announcements, sections: sectionsWithUrls };
  }
}
