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
  Res,
  HttpCode,
} from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CreateSubcategoryDto } from './dto/create-category.dto'; // Assuming exported from same file or adjusting import
import { UpdateCategoryDto } from './dto/update-category.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';

@ApiTags('4. Category Management')
@Controller()
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  // --- Public Endpoints ---

  @Get('categories')
  @ApiOperation({ summary: 'Get all categories' })
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get('categories/:categoryId/subcategories')
  @ApiOperation({ summary: 'Get subcategories of a category' })
  findSubcategories(@Param('categoryId', ParseIntPipe) categoryId: number) {
    return this.categoriesService.findSubcategories(categoryId);
  }

  // --- Admin Endpoints ---

  @Get('admin/categories')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all categories for Admin (includes hidden)' })
  findAllAdmin() {
    return this.categoriesService.findAllAdmin();
  }

  @Post('admin/categories')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create Category' })
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoriesService.create(createCategoryDto);
  }

  @Patch('admin/categories/:categoryId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update Category' })
  update(
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoriesService.update(categoryId, updateCategoryDto);
  }

  @Delete('admin/categories/:categoryId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete Category' })
  remove(@Param('categoryId', ParseIntPipe) categoryId: number) {
    return this.categoriesService.remove(categoryId);
  }

  @Post('admin/subcategories')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create Subcategory' })
  createSub(@Body() createSubcategoryDto: CreateSubcategoryDto) {
    return this.categoriesService.createSubcategory(createSubcategoryDto);
  }

  @Post('admin/subcategories/:subcategoryId/image')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get presigned URL to upload subcategory image' })
  async presignUploadSubcategory(
    @Param('subcategoryId', ParseIntPipe) subcategoryId: number,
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
    return this.categoriesService.getUploadPresignSubcategory(
      subcategoryId,
      filename,
      mime,
    );
  }

  @Post('admin/subcategories/:subcategoryId/image/complete')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Complete subcategory image upload (provide key/metadata)',
  })
  async completeUploadSubcategory(
    @Param('subcategoryId', ParseIntPipe) subcategoryId: number,
    @Body() body: { key: string; filename: string; mime: string; size: number },
  ) {
    return this.categoriesService.completeSubcategoryImageUpload(
      subcategoryId,
      body,
    );
  }

  @Patch('admin/subcategories/:subcategoryId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update Subcategory' })
  updateSub(
    @Param('subcategoryId', ParseIntPipe) subcategoryId: number,
    @Body() updateSubcategoryDto: any, // Need strict type
  ) {
    // Assuming update logic exists in service
    return this.categoriesService.updateSubcategory(
      subcategoryId,
      updateSubcategoryDto,
    );
  }

  @Delete('admin/subcategories/:subcategoryId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete Subcategory' })
  removeSub(@Param('subcategoryId', ParseIntPipe) subcategoryId: number) {
    return this.categoriesService.removeSubcategory(subcategoryId);
  }

  @Post('admin/categories/:categoryId/image')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get presigned URL to upload category image' })
  @HttpCode(200)
  async presignUpload(
    @Param('categoryId', ParseIntPipe) categoryId: number,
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
    return this.categoriesService.getUploadPresign(categoryId, filename, mime);
  }

  @Post('admin/categories/:categoryId/image/complete')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Complete category image upload (provide key/metadata)',
  })
  async completeUpload(
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Body() body: { key: string; filename: string; mime: string; size: number },
  ) {
    return this.categoriesService.completeImageUpload(categoryId, body);
  }

  @Get('categories/:categoryId/image')
  @ApiOperation({ summary: 'Get Category Image' })
  async getImage(
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Res() res,
  ) {
    const img = await this.categoriesService.getImage(categoryId);
    if ((img as any).redirectUrl) {
      return res.redirect((img as any).redirectUrl);
    }
    res.setHeader('Content-Type', img.mime);
    res.send(img.buffer);
  }

  @Get('subcategories/:subcategoryId/image')
  @ApiOperation({ summary: 'Get Subcategory Image' })
  async getSubcategoryImage(
    @Param('subcategoryId', ParseIntPipe) subcategoryId: number,
    @Res() res,
  ) {
    const img = await this.categoriesService.getSubcategoryImage(subcategoryId);
    if ((img as any).redirectUrl) return res.redirect((img as any).redirectUrl);
    res.setHeader('Content-Type', img.mime);
    res.send(img.buffer);
  }
}
