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
}
