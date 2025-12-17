import { Controller, Get, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('13. Reports & Analytics')
@Controller('admin/reports')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ReportsController {
  constructor(private prisma: PrismaService) {}

  @Get('sales')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Sales Report' })
  async getSales() {
      // Simplified Aggregation
      const totalSales = await this.prisma.order.aggregate({
          _sum: { total_price: true },
          where: { payment_status: 'PAID' }
      });
      return { total_sales: totalSales._sum.total_price || 0 };
  }

  @Get('orders')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Orders Report' })
  async getOrders() {
      const counts = await this.prisma.order.groupBy({
          by: ['order_status'],
          _count: { id: true },
      });
      return counts;
  }

  @Get('products')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Products Report' })
  async getProducts() {
      const activeCount = await this.prisma.product.count({ where: { status: 'ACTIVE' } });
      const lowStock = await this.prisma.inventory.count({
          where: { stock_quantity: { lte: 5 } } // simplified check
      });
      return { active_products: activeCount, low_stock_items: lowStock };
  }

  @Get('users')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Users Report' })
  async getUsers() {
      return this.prisma.user.groupBy({
          by: ['account_status'],
          _count: { id: true },
      });
  }
}
