import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { ShipmentsService } from './shipments.service';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('16. Shipping & Delivery')
@Controller()
export class ShipmentsController {
  constructor(private readonly shipmentsService: ShipmentsService) {}

  // --- User Endpoints ---

  @Get('orders/:orderId/shipment')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Track shipment for order' })
  getShipmentByOrder(
    @Request() req,
    @Param('orderId', ParseIntPipe) orderId: number,
  ) {
    // TODO: Verify order belongs to user
    return this.shipmentsService.getShipmentByOrder(orderId);
  }

  // --- Admin Endpoints ---

  @Post('admin/orders/:orderId/shipment')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create shipment for order (Admin)' })
  createShipment(
    @Param('orderId', ParseIntPipe) orderId: number,
    @Body() dto: CreateShipmentDto,
  ) {
    return this.shipmentsService.createShipment(orderId, dto);
  }

  @Patch('admin/shipments/:shipmentId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update shipment status (Admin)' })
  updateShipment(
    @Param('shipmentId', ParseIntPipe) shipmentId: number,
    @Body() dto: UpdateShipmentDto,
  ) {
    return this.shipmentsService.updateShipment(shipmentId, dto);
  }

  @Get('admin/shipments')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List all shipments (Admin)' })
  getAllShipments() {
    return this.shipmentsService.getAllShipments();
  }
}
