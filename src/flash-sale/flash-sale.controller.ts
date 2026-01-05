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
import { FlashSaleService } from './flash-sale.service';
import { CreateFlashSaleDto } from './dto/create-flash-sale.dto';
import { UpdateFlashSaleDto } from './dto/update-flash-sale.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Homepage - Flash Sale')
@Controller()
export class FlashSaleController {
  constructor(private readonly flashSaleService: FlashSaleService) {}

  // --- Public Endpoints ---

  @Get('flash-sales')
  @ApiOperation({ summary: 'Get all active flash sales' })
  findAll() {
    return this.flashSaleService.findAll();
  }

  @Get('flash-sales/active')
  @ApiOperation({ summary: 'Get currently active flash sales' })
  findActive() {
    return this.flashSaleService.findActive();
  }

  @Get('flash-sales/:id')
  @ApiOperation({ summary: 'Get flash sale by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.flashSaleService.findOne(id);
  }

  // --- Admin Endpoints ---

  @Get('admin/flash-sales')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all flash sales (Admin)' })
  findAllAdmin() {
    return this.flashSaleService.findAllAdmin();
  }

  @Post('admin/flash-sales')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create flash sale' })
  create(@Body() createFlashSaleDto: CreateFlashSaleDto) {
    return this.flashSaleService.create(createFlashSaleDto);
  }

  @Patch('admin/flash-sales/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update flash sale' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFlashSaleDto: UpdateFlashSaleDto,
  ) {
    return this.flashSaleService.update(id, updateFlashSaleDto);
  }

  @Delete('admin/flash-sales/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete flash sale' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.flashSaleService.remove(id);
  }

  @Post('admin/flash-sales/:id/image')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get presigned URL to upload flash sale image' })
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
    return this.flashSaleService.getImageUploadUrl(id, filename, mime);
  }
}
