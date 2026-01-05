import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';
import { ShipmentStatus } from '@prisma/client';

@Injectable()
export class ShipmentsService {
  constructor(private prisma: PrismaService) {}

  async createShipment(orderId: number, dto: CreateShipmentDto) {
    // Verify order exists
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { shipment: true },
    });

    if (!order) throw new NotFoundException('Order not found');
    if (order.shipment) {
      throw new BadRequestException('Shipment already exists for this order');
    }

    // Generate tracking number if not provided
    const trackingNumber = dto.tracking_number || this.generateTrackingNumber();

    const shipment = await this.prisma.shipment.create({
      data: {
        order_id: orderId,
        tracking_number: trackingNumber,
        carrier: dto.carrier,
        status: dto.status || ShipmentStatus.PENDING,
      },
      include: {
        order: {
          include: {
            user: { select: { id: true, full_name: true, email: true } },
            address: true,
          },
        },
      },
    });

    return shipment;
  }

  async getShipmentByOrder(orderId: number) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { order_id: orderId },
      include: {
        order: {
          select: {
            id: true,
            order_status: true,
            created_at: true,
            currency: true,
          },
        },
      },
    });

    if (!shipment)
      throw new NotFoundException('Shipment not found for this order');
    return shipment;
  }

  async updateShipment(shipmentId: number, dto: UpdateShipmentDto) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: shipmentId },
    });

    if (!shipment) throw new NotFoundException('Shipment not found');

    const updateData: any = {
      status: dto.status,
    };

    // Set timestamps based on status
    if (dto.status === ShipmentStatus.PICKED_UP && !shipment.shipped_at) {
      updateData.shipped_at = new Date();
    }
    if (dto.status === ShipmentStatus.DELIVERED && !shipment.delivered_at) {
      updateData.delivered_at = new Date();
    }

    if (dto.tracking_number) updateData.tracking_number = dto.tracking_number;
    if (dto.carrier) updateData.carrier = dto.carrier;

    return this.prisma.shipment.update({
      where: { id: shipmentId },
      data: updateData,
    });
  }

  async getAllShipments() {
    return this.prisma.shipment.findMany({
      include: {
        order: {
          include: {
            user: { select: { id: true, full_name: true, email: true } },
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  private generateTrackingNumber(): string {
    const prefix = 'TRK';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  }
}
