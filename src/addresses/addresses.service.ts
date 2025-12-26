import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAddressDto, UpdateAddressDto } from './dto/address.dto';

@Injectable()
export class AddressesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, data: CreateAddressDto) {
    if (data.is_default) {
      await this.clearDefaults(userId);
    }

    return this.prisma.address.create({
      data: {
        ...data,
        user_id: userId,
      },
    });
  }

  async findAll(userId: number) {
    return this.prisma.address.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
    });
  }

  async findOne(userId: number, id: number) {
    const address = await this.prisma.address.findUnique({
      where: { id },
    });

    if (!address || address.user_id !== userId) {
      throw new NotFoundException('Address not found');
    }

    return address;
  }

  async update(userId: number, id: number, data: UpdateAddressDto) {
    const address = await this.findOne(userId, id);

    if (data.is_default && !address.is_default) {
      await this.clearDefaults(userId);
    }

    return this.prisma.address.update({
      where: { id },
      data,
    });
  }

  async remove(userId: number, id: number) {
    await this.findOne(userId, id);
    return this.prisma.address.delete({
      where: { id },
    });
  }

  async setDefault(userId: number, id: number) {
    await this.findOne(userId, id);
    await this.clearDefaults(userId);

    return this.prisma.address.update({
      where: { id },
      data: { is_default: true },
    });
  }

  private async clearDefaults(userId: number) {
    await this.prisma.address.updateMany({
      where: { user_id: userId, is_default: true },
      data: { is_default: false },
    });
  }
}
