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
import { ProductKitsService } from './product-kits.service';
import { CreateProductKitDto } from './dto/create-product-kit.dto';
import { UpdateProductKitDto } from './dto/update-product-kit.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Homepage - Product Kits')
@Controller()
export class ProductKitsController {
  constructor(private readonly productKitsService: ProductKitsService) {}

  // --- Public Endpoints ---

  @Get('product-kits')
  @ApiOperation({ summary: 'Get all active product kits' })
  findAll() {
    return this.productKitsService.findAll();
  }

  @Get('product-kits/:id')
  @ApiOperation({ summary: 'Get product kit by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productKitsService.findOne(id);
  }

  // --- Admin Endpoints ---

  @Get('admin/product-kits')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all product kits (Admin)' })
  findAllAdmin() {
    return this.productKitsService.findAllAdmin();
  }

  @Post('admin/product-kits')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create product kit' })
  create(@Body() createProductKitDto: CreateProductKitDto) {
    return this.productKitsService.create(createProductKitDto);
  }

  @Patch('admin/product-kits/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update product kit' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductKitDto: UpdateProductKitDto,
  ) {
    return this.productKitsService.update(id, updateProductKitDto);
  }

  @Delete('admin/product-kits/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete product kit' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productKitsService.remove(id);
  }

  @Post('admin/product-kits/:id/image')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get presigned URL to upload product kit image' })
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
    return this.productKitsService.getImageUploadUrl(id, filename, mime);
  }
}
