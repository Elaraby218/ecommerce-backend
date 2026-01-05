import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';
import { HeroSectionService } from './hero-section.service';
import { CreateHeroSectionDto } from './dto/create-hero-section.dto';
import { UpdateHeroSectionDto } from './dto/update-hero-section.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Homepage - Hero Section')
@Controller()
export class HeroSectionController {
  constructor(private readonly heroSectionService: HeroSectionService) {}

  // --- Public Endpoints ---

  @Get('hero-sections')
  @ApiOperation({ summary: 'Get all visible hero sections' })
  findAll() {
    return this.heroSectionService.findAll();
  }

  @Get('hero-sections/:id')
  @ApiOperation({ summary: 'Get hero section by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.heroSectionService.findOne(id);
  }

  // --- Admin Endpoints ---

  @Get('admin/hero-sections')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all hero sections (Admin)' })
  findAllAdmin() {
    return this.heroSectionService.findAllAdmin();
  }

  @Post('admin/hero-sections')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create hero section' })
  create(@Body() createHeroSectionDto: CreateHeroSectionDto) {
    return this.heroSectionService.create(createHeroSectionDto);
  }

  @Patch('admin/hero-sections/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update hero section' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateHeroSectionDto: UpdateHeroSectionDto,
  ) {
    return this.heroSectionService.update(id, updateHeroSectionDto);
  }

  @Delete('admin/hero-sections/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete hero section' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.heroSectionService.remove(id);
  }

  @Post('admin/hero-sections/:id/image')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get presigned URL to upload hero section image' })
  async getImageUploadUrl(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { filename: string; mime: string },
  ) {
    const { filename, mime } = body;
    if (!filename || !mime)
      throw new BadRequestException('filename and mime are required');
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(mime))
      throw new BadRequestException(
        'Only JPEG, PNG, and WebP images are allowed',
      );
    return this.heroSectionService.getImageUploadUrl(id, filename, mime);
  }
}
