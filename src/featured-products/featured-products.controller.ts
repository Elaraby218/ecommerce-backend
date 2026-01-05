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
import { FeaturedProductsService } from './featured-products.service';
import { CreateFeaturedProductDto } from './dto/create-featured-product.dto';
import { UpdateFeaturedProductDto } from './dto/update-featured-product.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Homepage - Featured Products')
@Controller()
export class FeaturedProductsController {
  constructor(
    private readonly featuredProductsService: FeaturedProductsService,
  ) {}

  // --- Public Endpoints ---

  @Get('featured-products')
  @ApiOperation({ summary: 'Get all featured products (exactly 8, ordered)' })
  findAll() {
    return this.featuredProductsService.findAll();
  }

  @Get('featured-products/:id')
  @ApiOperation({ summary: 'Get featured product by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.featuredProductsService.findOne(id);
  }

  // --- Admin Endpoints ---

  @Get('admin/featured-products')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all featured products (Admin)' })
  findAllAdmin() {
    return this.featuredProductsService.findAllAdmin();
  }

  @Get('admin/featured-products/slots/available')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get available slots for featured products' })
  getAvailableSlots() {
    return this.featuredProductsService.getAvailableSlots();
  }

  @Post('admin/featured-products')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create featured product' })
  create(@Body() createFeaturedProductDto: CreateFeaturedProductDto) {
    return this.featuredProductsService.create(createFeaturedProductDto);
  }

  @Patch('admin/featured-products/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update featured product' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFeaturedProductDto: UpdateFeaturedProductDto,
  ) {
    return this.featuredProductsService.update(id, updateFeaturedProductDto);
  }

  @Delete('admin/featured-products/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete featured product' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.featuredProductsService.remove(id);
  }
}
