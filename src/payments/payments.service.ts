import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentTransactionStatus, PaymentStatus } from '@prisma/client';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.payment.findMany({
      include: { order: true },
      orderBy: { created_at: 'desc' },
    });
  }

  async findOne(id: number) {
    return this.prisma.payment.findUnique({ where: { id } });
  }

  async initiatePayment(userId: number, orderId: number, method: string) {
    // 1. Verify Order belongs to user
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });
    if (!order || order.user_id !== userId)
      throw new BadRequestException('Invalid Order');

    // 2. Create Payment Record (Pending)
    // In real app, call Stripe API here to get client_secret
    const payment = await this.prisma.payment.create({
      data: {
        order_id: orderId,
        amount: order.total_price,
        payment_method: method,
        status: 'PENDING',
        transaction_reference: `TXN-${Date.now()}`,
      },
    });

    return {
      payment_id: payment.id,
      status: 'PENDING',
      message: 'Payment Initiated',
    };
  }

  async getStatus(orderId: number) {
    const payment = await this.prisma.payment.findFirst({
      where: { order_id: orderId },
      orderBy: { created_at: 'desc' },
    });
    return payment ? { status: payment.status } : { status: 'NOT_FOUND' };
  }

  /**
   * Maps PaymentTransactionStatus to PaymentStatus for Order
   */
  private mapToOrderPaymentStatus(
    status: PaymentTransactionStatus,
  ): PaymentStatus {
    switch (status) {
      case PaymentTransactionStatus.SUCCESS:
        return PaymentStatus.PAID;
      case PaymentTransactionStatus.FAILED:
        return PaymentStatus.FAILED;
      case PaymentTransactionStatus.PENDING:
        return PaymentStatus.PENDING;
      case PaymentTransactionStatus.REFUNDED:
        return PaymentStatus.REFUNDED;
      default:
        return PaymentStatus.PENDING;
    }
  }

  /**
   * Admin endpoint to update payment status
   * Updates both the Payment record and the related Order's payment_status
   */
  async updateStatus(
    paymentId: number,
    status: PaymentTransactionStatus,
    note?: string,
  ) {
    // 1. Verify payment exists
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { order: true },
    });

    if (!payment) {
      throw new NotFoundException(`Payment with ID ${paymentId} not found`);
    }

    // 2. Map payment status to order payment status
    const orderPaymentStatus = this.mapToOrderPaymentStatus(status);

    // 3. Update both Payment and Order in a transaction
    return this.prisma.$transaction(async (tx) => {
      // Update payment status
      const updatedPayment = await tx.payment.update({
        where: { id: paymentId },
        data: { status },
        include: { order: true },
      });

      // Update order payment status
      await tx.order.update({
        where: { id: payment.order_id },
        data: { payment_status: orderPaymentStatus },
      });

      return updatedPayment;
    });
  }
}
