import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  ParseIntPipe,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProductImagesService } from './product-images.service';
import { UploadImageDto } from './dto/upload-image.dto';
import { UpdateImageDto } from './dto/update-image.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';

@ApiTags('15. Product Images')
@Controller()
export class ProductImagesController {
  constructor(private readonly productImagesService: ProductImagesService) {}

  // --- Public Endpoints ---

  @Get('products/:productId/images')
  @ApiOperation({ summary: 'Get product images' })
  getProductImages(@Param('productId', ParseIntPipe) productId: number) {
    return this.productImagesService.getProductImages(productId);
  }

  // --- Admin Endpoints ---

  @Post('admin/products/:productId/images')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Upload product image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        image: { type: 'string', format: 'binary' },
        alt_text: { type: 'string' },
        is_primary: { type: 'boolean' },
        display_order: { type: 'number' },
      },
    },
  })
  async uploadImage(
    @Param('productId', ParseIntPipe) productId: number,
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadImageDto,
  ) {
    if (!file) throw new BadRequestException('Image file is required');

    // Validate file type
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(file.mimetype)) {
      throw new BadRequestException('Only JPEG, PNG, and WebP images are allowed');
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      throw new BadRequestException('Image size must be less than 5MB');
    }

    return this.productImagesService.uploadImage(productId, file, dto);
  }

  @Patch('admin/products/images/:imageId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update image metadata' })
  updateImage(
    @Param('imageId', ParseIntPipe) imageId: number,
    @Body() dto: UpdateImageDto,
  ) {
    return this.productImagesService.updateImage(imageId, dto);
  }

  @Patch('admin/products/images/:imageId/primary')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Set as primary image' })
  setPrimaryImage(@Param('imageId', ParseIntPipe) imageId: number) {
    return this.productImagesService.setPrimaryImage(imageId);
  }

  @Delete('admin/products/images/:imageId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete product image' })
  deleteImage(@Param('imageId', ParseIntPipe) imageId: number) {
    return this.productImagesService.deleteImage(imageId);
  }
}
