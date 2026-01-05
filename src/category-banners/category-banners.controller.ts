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
import { CategoryBannersService } from './category-banners.service';
import { CreateCategoryBannerDto } from './dto/create-category-banner.dto';
import { UpdateCategoryBannerDto } from './dto/update-category-banner.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Homepage - Category Banners')
@Controller()
export class CategoryBannersController {
  constructor(
    private readonly categoryBannersService: CategoryBannersService,
  ) {}

  // --- Public Endpoints ---

  @Get('category-banners')
  @ApiOperation({ summary: 'Get all visible category banners' })
  findAll() {
    return this.categoryBannersService.findAll();
  }

  @Get('category-banners/:id')
  @ApiOperation({ summary: 'Get category banner by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoryBannersService.findOne(id);
  }

  @Get('category-banners/category/:categoryId')
  @ApiOperation({ summary: 'Get banner by category ID' })
  findByCategory(@Param('categoryId', ParseIntPipe) categoryId: number) {
    return this.categoryBannersService.findByCategory(categoryId);
  }

  // --- Admin Endpoints ---

  @Get('admin/category-banners')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all category banners (Admin)' })
  findAllAdmin() {
    return this.categoryBannersService.findAllAdmin();
  }

  @Post('admin/category-banners')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create category banner' })
  create(@Body() createCategoryBannerDto: CreateCategoryBannerDto) {
    return this.categoryBannersService.create(createCategoryBannerDto);
  }

  @Patch('admin/category-banners/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update category banner' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryBannerDto: UpdateCategoryBannerDto,
  ) {
    return this.categoryBannersService.update(id, updateCategoryBannerDto);
  }

  @Delete('admin/category-banners/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete category banner' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoryBannersService.remove(id);
  }

  @Post('admin/category-banners/:id/image')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get presigned URL to upload category banner image' })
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
    return this.categoryBannersService.getImageUploadUrl(id, filename, mime);
  }
}
