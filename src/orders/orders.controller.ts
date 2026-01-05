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
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role, OrderStatus } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('09. Orders')
@Controller()
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // --- User Endpoints ---

  @Post('orders')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Create Order (Checkout)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        addressId: { type: 'number' },
        couponCode: { type: 'string' },
        paymentMethod: { type: 'string', enum: ['CASH', 'CARD', 'PAYPAL'] },
      },
    },
  })
  create(
    @Request() req,
    @Body('addressId', ParseIntPipe) addressId: number,
    @Body('paymentMethod') paymentMethod: string,
    @Body('couponCode') couponCode?: string,
  ) {
    return this.ordersService.create(
      req.user.id,
      addressId,
      paymentMethod,
      couponCode,
    );
  }

  @Get('orders')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get my orders' })
  findMyOrders(@Request() req) {
    return this.ordersService.findAllUser(req.user.id);
  }

  @Get('orders/:orderId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get my order details' })
  findMyOrder(@Request() req, @Param('orderId', ParseIntPipe) orderId: number) {
    return this.ordersService.findOneUser(req.user.id, orderId);
  }

  @Get('orders/:orderId/status')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Track order status' })
  async trackOrder(
    @Request() req,
    @Param('orderId', ParseIntPipe) orderId: number,
  ) {
    const order = await this.ordersService.findOneUser(req.user.id, orderId);
    return { status: order.order_status, history: order.status_history };
  }

  // --- Admin Endpoints ---

  @Get('admin/orders')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List all orders with filters' })
  @ApiQuery({ name: 'userId', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'paymentStatus', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  findAllAdmin(
    @Query('userId') userId?: string,
    @Query('status') status?: string,
    @Query('paymentStatus') paymentStatus?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.ordersService.findAllAdmin({
      userId: userId ? parseInt(userId) : undefined,
      status,
      paymentStatus,
      startDate,
      endDate,
    });
  }

  @Get('admin/orders/:orderId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get order details (Admin)' })
  findOneAdmin(@Param('orderId', ParseIntPipe) orderId: number) {
    return this.ordersService.findOneAdmin(orderId);
  }

  @Get('admin/orders/:orderId/history')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get order history' })
  async getHistory(@Param('orderId', ParseIntPipe) orderId: number) {
    const order = await this.ordersService.findOneAdmin(orderId);
    return order.status_history;
  }

  @Patch('admin/orders/:orderId/status')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update Order Status' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: Object.values(OrderStatus) },
      },
    },
  })
  updateStatus(
    @Request() req,
    @Param('orderId', ParseIntPipe) orderId: number,
    @Body('status') status: OrderStatus,
  ) {
    return this.ordersService.updateStatus(orderId, status, req.user.id);
  }

  @Post('admin/orders/:orderId/note')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Add note to order' })
  @ApiBody({
    schema: { type: 'object', properties: { note: { type: 'string' } } },
  })
  addNote(
    @Param('orderId', ParseIntPipe) orderId: number,
    @Body('note') note: string,
  ) {
    return this.ordersService.addNote(orderId, note);
  }

  @Post('admin/orders/:orderId/refund')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Process Refund' })
  refund(@Param('orderId', ParseIntPipe) orderId: number) {
    return this.ordersService.refund(orderId);
  }
}
