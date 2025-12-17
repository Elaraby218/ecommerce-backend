import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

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
      const order = await this.prisma.order.findUnique({ where: { id: orderId } });
      if (!order || order.user_id !== userId) throw new BadRequestException('Invalid Order');

      // 2. Create Payment Record (Pending)
      // In real app, call Stripe API here to get client_secret
      const payment = await this.prisma.payment.create({
          data: {
              order_id: orderId,
              amount: order.total_price,
              payment_method: method,
              status: 'PENDING',
              transaction_reference: `TXN-${Date.now()}`
          }
      });
      
      return { payment_id: payment.id, status: 'PENDING', message: 'Payment Initiated' };
  }

  async getStatus(orderId: number) {
      const payment = await this.prisma.payment.findFirst({
        where: { order_id: orderId },
        orderBy: { created_at: 'desc' }
      });
      return payment ? { status: payment.status } : { status: 'NOT_FOUND' };
  }
}
