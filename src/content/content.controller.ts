import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
  BadRequestException,
  HttpCode,
} from '@nestjs/common';
import { ContentService } from './content.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('11. Homepage & Content')
@Controller()
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  // --- Public ---

  @Get('homepage')
  @ApiOperation({ summary: 'Get Homepage Content' })
  getHomepage() {
    return this.contentService.getHomepage();
  }

  // --- Admin ---

  @Post('admin/content/announcements')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create Announcement' })
  createAnn(@Body() dto: CreateAnnouncementDto) {
    return this.contentService.createAnnouncement(dto);
  }

  @Patch('admin/content/announcements/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update Announcement' })
  updateAnn(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAnnouncementDto,
  ) {
    return this.contentService.updateAnnouncement(id, dto);
  }

  @Delete('admin/content/announcements/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete Announcement' })
  removeAnn(@Param('id', ParseIntPipe) id: number) {
    return this.contentService.removeAnnouncement(id);
  }

  @Get('admin/content/announcements')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List all Announcements (admin view)' })
  findAllAnnouncements() {
    return this.contentService.findAllAnnouncements();
  }

  @Post('admin/content/sections')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create Homepage Section' })
  createSec(@Body() body: any) {
    // Typed to any for speed, ideally DTO
    return this.contentService.createSection(body);
  }

  @Get('admin/content/sections')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List all Homepage Sections (admin view)' })
  getAllSections() {
    return this.contentService.findAllSections();
  }

  @Patch('admin/content/sections/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update Homepage Section' })
  updateSec(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.contentService.updateSection(id, body);
  }

  @Post('admin/content/sections/:id/image')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get presigned URL to upload section image (max 3 images per section)' })
  @HttpCode(200)
  async presignUploadSection(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { filename: string; mime: string },
  ) {
    const { filename, mime } = body;
    if (!filename || !mime)
      throw new BadRequestException('filename and mime are required');
    // validate mime
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(mime))
      throw new BadRequestException(
        'Only JPEG, PNG, and WebP images are allowed',
      );
    return this.contentService.getUploadPresignSection(id, filename, mime);
  }

  @Post('admin/content/sections/:id/image/complete')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Complete section image upload' })
  async completeUploadSection(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { key: string; filename: string; mime: string; size: number },
  ) {
    return this.contentService.completeSectionImageUpload(id, body);
  }

  @Delete('admin/content/sections/:sectionId/images/:imageId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete a specific image from a section' })
  async deleteSectionImage(
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Param('imageId', ParseIntPipe) imageId: number,
  ) {
    return this.contentService.deleteSectionImage(sectionId, imageId);
  }

  @Patch('admin/content/sections/images/:imageId/order')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update image display order' })
  async updateImageOrder(
    @Param('imageId', ParseIntPipe) imageId: number,
    @Body() body: { display_order: number },
  ) {
    return this.contentService.updateSectionImageOrder(imageId, body.display_order);
  }

  @Delete('admin/content/sections/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete Homepage Section (and all its images)' })
  removeSec(@Param('id', ParseIntPipe) id: number) {
    return this.contentService.removeSection(id);
  }
}
