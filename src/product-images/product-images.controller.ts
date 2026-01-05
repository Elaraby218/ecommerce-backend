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
  BadRequestException,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import { ProductImagesService } from './product-images.service';
import { UploadImageDto } from './dto/upload-image.dto';
import { UpdateImageDto } from './dto/update-image.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';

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
  @ApiOperation({ summary: 'Get presigned URL to upload product image' })
  async presignUpload(
    @Param('productId', ParseIntPipe) productId: number,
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
    return this.productImagesService.getUploadPresign(
      productId,
      filename,
      mime,
    );
  }

  @Post('admin/products/:productId/images/complete')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Complete product image upload (provide key/metadata)',
  })
  async completeUpload(
    @Param('productId', ParseIntPipe) productId: number,
    @Body()
    body: {
      key: string;
      filename: string;
      mime: string;
      size: number;
      alt_text?: string;
      is_primary?: boolean;
      display_order?: number;
    },
  ) {
    return this.productImagesService.completeImageUpload(
      productId,
      body as any,
    );
  }

  @Get('products/images/:imageId/raw')
  @ApiOperation({ summary: 'Get product image binary' })
  async getImage(@Param('imageId', ParseIntPipe) imageId: number, @Res() res) {
    const img = await this.productImagesService.getImage(imageId);
    if ((img as any).redirectUrl) return res.redirect((img as any).redirectUrl);
    res.setHeader('Content-Type', img.mime);
    res.send(img.buffer);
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
