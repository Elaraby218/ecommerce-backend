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

  @Get('dashboard')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Dashboard Statistics' })
  async getDashboard() {
    // Total Revenue
    const revenue = await this.prisma.order.aggregate({
      _sum: { total_price: true, discount_amount: true },
      where: { payment_status: 'PAID' },
    });

    // Order Statistics
    const totalOrders = await this.prisma.order.count();
    const pendingOrders = await this.prisma.order.count({ where: { order_status: 'PENDING' } });
    const completedOrders = await this.prisma.order.count({ where: { order_status: 'DELIVERED' } });

    // Product Statistics
    const totalProducts = await this.prisma.product.count({ where: { is_deleted: false } });
    const activeProducts = await this.prisma.product.count({ where: { status: 'ACTIVE', is_deleted: false } });

    // Low Stock Alerts
    const lowStockItems = await this.prisma.inventory.findMany({
      where: {
        OR: [
          { stock_quantity: { lte: this.prisma.inventory.fields.min_stock_threshold } },
          { stock_quantity: { lte: 5 } },
        ],
      },
      include: { product: { select: { id: true, name_en: true, sku: true } } },
      take: 10,
    });

    // User Statistics
    const totalUsers = await this.prisma.user.count();
    const activeUsers = await this.prisma.user.count({ where: { account_status: 'ACTIVE' } });

    // Recent Orders (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentOrders = await this.prisma.order.count({
      where: { created_at: { gte: sevenDaysAgo } },
    });

    return {
      revenue: {
        total: Number(revenue._sum.total_price) || 0,
        total_discounts: Number(revenue._sum.discount_amount) || 0,
        net_revenue: (Number(revenue._sum.total_price) || 0) - (Number(revenue._sum.discount_amount) || 0),
      },
      orders: {
        total: totalOrders,
        pending: pendingOrders,
        completed: completedOrders,
        recent_7_days: recentOrders,
      },
      products: {
        total: totalProducts,
        active: activeProducts,
        low_stock_count: lowStockItems.length,
      },
      users: {
        total: totalUsers,
        active: activeUsers,
      },
      low_stock_alerts: lowStockItems.map(item => ({
        product_id: item.product.id,
        product_name: item.product.name_en,
        sku: item.product.sku,
        current_stock: item.stock_quantity,
        min_threshold: item.min_stock_threshold,
      })),
    };
  }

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

  @Get('top-products')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Top Selling Products' })
  async getTopProducts() {
    const topProducts = await this.prisma.orderItem.groupBy({
      by: ['product_id'],
      _sum: { quantity: true },
      _count: { id: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 10,
    });

    // Get product details
    const productIds = topProducts.map(p => p.product_id);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name_en: true, name_ar: true, sku: true, price: true },
    });

    return topProducts.map(item => {
      const product = products.find(p => p.id === item.product_id);
      return {
        product_id: item.product_id,
        product_name: product?.name_en,
        sku: product?.sku,
        price: product?.price,
        total_sold: item._sum.quantity,
        order_count: item._count.id,
      };
    });
  }

  @Get('revenue-over-time')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Revenue Over Time (Last 30 Days)' })
  async getRevenueOverTime() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const orders = await this.prisma.order.findMany({
      where: {
        payment_status: 'PAID',
        created_at: { gte: thirtyDaysAgo },
      },
      select: { created_at: true, total_price: true, discount_amount: true },
      orderBy: { created_at: 'asc' },
    });

    // Group by date
    const revenueByDate: { [key: string]: { revenue: number; orders: number } } = {};
    orders.forEach(order => {
      const date = order.created_at.toISOString().split('T')[0];
      if (!revenueByDate[date]) {
        revenueByDate[date] = { revenue: 0, orders: 0 };
      }
      revenueByDate[date].revenue += Number(order.total_price) - Number(order.discount_amount);
      revenueByDate[date].orders += 1;
    });

    return Object.entries(revenueByDate).map(([date, data]) => ({
      date,
      revenue: data.revenue,
      orders: data.orders,
    }));
  }
}
