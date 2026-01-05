import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProductAttributesService } from './product-attributes.service';
import { CreateAttributeDto } from './dto/create-attribute.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('18. Product Attributes')
@Controller()
export class ProductAttributesController {
  constructor(
    private readonly productAttributesService: ProductAttributesService,
  ) {}

  // --- Public Endpoints ---

  @Get('products/:productId/attributes')
  @ApiOperation({ summary: 'Get product attributes' })
  getProductAttributes(@Param('productId', ParseIntPipe) productId: number) {
    return this.productAttributesService.getProductAttributes(productId);
  }

  @Get('attributes/names')
  @ApiOperation({ summary: 'Get all attribute names (for filtering)' })
  getAttributeNames() {
    return this.productAttributesService.getAttributeNames();
  }

  @Get('attributes/values')
  @ApiOperation({ summary: 'Get all values for an attribute name' })
  @ApiQuery({ name: 'name', required: true, description: 'Attribute name' })
  getAttributeValues(@Query('name') name: string) {
    return this.productAttributesService.getAttributeValues(name);
  }

  // --- Admin Endpoints ---

  @Post('admin/products/:productId/attributes')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Add product attribute (Admin)' })
  createAttribute(
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: CreateAttributeDto,
  ) {
    return this.productAttributesService.createAttribute(productId, dto);
  }

  @Patch('admin/products/attributes/:attributeId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update product attribute (Admin)' })
  updateAttribute(
    @Param('attributeId', ParseIntPipe) attributeId: number,
    @Body() dto: CreateAttributeDto,
  ) {
    return this.productAttributesService.updateAttribute(attributeId, dto);
  }

  @Delete('admin/products/attributes/:attributeId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete product attribute (Admin)' })
  deleteAttribute(@Param('attributeId', ParseIntPipe) attributeId: number) {
    return this.productAttributesService.deleteAttribute(attributeId);
  }
}
