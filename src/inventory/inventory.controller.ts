import {
  Controller,
  Get,
  Param,
  Patch,
  Body,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody } from '@nestjs/swagger';

@ApiTags('06. Inventory Management (Admin Only)')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('admin/inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all inventory' })
  findAll() {
    return this.inventoryService.findAll();
  }

  @Get(':productId')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get inventory for a product' })
  findOne(@Param('productId', ParseIntPipe) productId: number) {
    return this.inventoryService.findOne(productId);
  }

  @Patch(':productId/increase')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Increase stock' })
  @ApiBody({
    schema: { type: 'object', properties: { amount: { type: 'number' } } },
  })
  increase(
    @Param('productId', ParseIntPipe) productId: number,
    @Body('amount') amount: number,
  ) {
    return this.inventoryService.increaseStock(productId, amount);
  }

  @Patch(':productId/decrease')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Decrease stock' })
  @ApiBody({
    schema: { type: 'object', properties: { amount: { type: 'number' } } },
  })
  decrease(
    @Param('productId', ParseIntPipe) productId: number,
    @Body('amount') amount: number,
  ) {
    return this.inventoryService.decreaseStock(productId, amount);
  }

  @Patch(':productId/threshold')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update min stock threshold' })
  @ApiBody({
    schema: { type: 'object', properties: { threshold: { type: 'number' } } },
  })
  updateThreshold(
    @Param('productId', ParseIntPipe) productId: number,
    @Body('threshold') threshold: number,
  ) {
    return this.inventoryService.updateThreshold(productId, threshold);
  }
}
