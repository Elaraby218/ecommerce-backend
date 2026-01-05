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
import { FeaturedCategoriesService } from './featured-categories.service';
import { CreateFeaturedCategoryDto } from './dto/create-featured-category.dto';
import { UpdateFeaturedCategoryDto } from './dto/update-featured-category.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Homepage - Featured Categories')
@Controller()
export class FeaturedCategoriesController {
  constructor(
    private readonly featuredCategoriesService: FeaturedCategoriesService,
  ) {}

  // --- Public Endpoints ---

  @Get('featured-categories')
  @ApiOperation({
    summary: 'Get all featured categories (exactly 5, ordered)',
  })
  findAll() {
    return this.featuredCategoriesService.findAll();
  }

  @Get('featured-categories/:id')
  @ApiOperation({ summary: 'Get featured category by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.featuredCategoriesService.findOne(id);
  }

  // --- Admin Endpoints ---

  @Get('admin/featured-categories')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all featured categories (Admin)' })
  findAllAdmin() {
    return this.featuredCategoriesService.findAllAdmin();
  }

  @Get('admin/featured-categories/slots/available')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get available slots for featured categories' })
  getAvailableSlots() {
    return this.featuredCategoriesService.getAvailableSlots();
  }

  @Post('admin/featured-categories')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create featured category' })
  create(@Body() createFeaturedCategoryDto: CreateFeaturedCategoryDto) {
    return this.featuredCategoriesService.create(createFeaturedCategoryDto);
  }

  @Patch('admin/featured-categories/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update featured category' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFeaturedCategoryDto: UpdateFeaturedCategoryDto,
  ) {
    return this.featuredCategoriesService.update(id, updateFeaturedCategoryDto);
  }

  @Delete('admin/featured-categories/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete featured category' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.featuredCategoriesService.remove(id);
  }
}
