import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, User, AccountStatus } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({ data });
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.UserWhereUniqueInput;
    where?: Prisma.UserWhereInput;
    orderBy?: Prisma.UserOrderByWithRelationInput;
  }): Promise<User[]> {
    const { skip, take, cursor, where, orderBy } = params;
    return this.prisma.user.findMany({
      skip,
      take,
      cursor,
      where,
      orderBy,
    });
  }

  async findOne(where: Prisma.UserWhereUniqueInput): Promise<User | null> {
    return this.prisma.user.findUnique({ where });
  }

  async updateStatus(id: number, status: AccountStatus): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: { account_status: status },
    });
  }

  async forceLogout(id: number) {
    // Incrementing token version invalidates all existing JWTs for this user
    return this.prisma.user.update({
      where: { id },
      data: { token_version: { increment: 1 } },
    });
  }

  async getUserOrders(userId: number) {
    return this.prisma.order.findMany({
      where: { user_id: userId },
      include: { items: true, status_history: true },
    });
  }

  async getUserWishlist(userId: number) {
    return this.prisma.wishlist.findUnique({
      where: { user_id: userId },
      include: { items: { include: { product: true } } },
    });
  }

  async getUserCart(userId: number) {
    return this.prisma.cart.findUnique({
      where: { user_id: userId },
      include: { items: { include: { product: true } } },
    });
  }

  async updateProfile(
    id: number,
    data: { full_name?: string; email?: string; phone_number?: string },
  ) {
    // Prevent changing to an email that already exists
    if (data.email) {
      const existing = await this.prisma.user.findUnique({
        where: { email: data.email },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException('Email already in use');
      }
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        full_name: data.full_name,
        email: data.email,
        phone_number: data.phone_number,
      },
    });
  }
}
