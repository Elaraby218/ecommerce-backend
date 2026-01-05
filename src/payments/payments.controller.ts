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
import { PaymentsService } from './payments.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto';

@ApiTags('10. Payments')
@Controller()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  // --- User ---

  @Post('payments/initiate')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Initiate Payment' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: { orderId: { type: 'number' }, method: { type: 'string' } },
    },
  })
  initiate(@Request() req, @Body() body: { orderId: number; method: string }) {
    return this.paymentsService.initiatePayment(
      req.user.id,
      body.orderId,
      body.method,
    );
  }

  @Get('payments/status/:orderId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Check Payment Status' })
  getStatus(@Param('orderId', ParseIntPipe) orderId: number) {
    return this.paymentsService.getStatus(orderId);
  }

  // --- Admin ---

  @Get('admin/payments')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List all payments' })
  findAll() {
    return this.paymentsService.findAll();
  }

  @Get('admin/payments/:paymentId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get payment details' })
  findOne(@Param('paymentId', ParseIntPipe) paymentId: number) {
    return this.paymentsService.findOne(paymentId);
  }

  @Patch('admin/payments/:paymentId/status')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update payment status' })
  @ApiBody({ type: UpdatePaymentStatusDto })
  updateStatus(
    @Param('paymentId', ParseIntPipe) paymentId: number,
    @Body() dto: UpdatePaymentStatusDto,
  ) {
    return this.paymentsService.updateStatus(paymentId, dto.status, dto.note);
  }
}
