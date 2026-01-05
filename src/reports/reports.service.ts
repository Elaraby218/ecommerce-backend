import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getDashboard() {
    const [
      revenue,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalProducts,
      activeProducts,
      totalUsers,
      activeUsers,
      lowStockItems,
    ] = await Promise.all([
      this.prisma.order.aggregate({
        _sum: { total_price: true, discount_amount: true },
        where: { payment_status: 'PAID' },
      }),
      this.prisma.order.count(),
      this.prisma.order.count({ where: { order_status: 'PENDING' } }),
      this.prisma.order.count({ where: { order_status: 'DELIVERED' } }),
      this.prisma.product.count({ where: { is_deleted: false } }),
      this.prisma.product.count({
        where: { status: 'ACTIVE', is_deleted: false },
      }),
      this.prisma.user.count(),
      this.prisma.user.count({ where: { account_status: 'ACTIVE' } }),
      this.prisma.inventory.findMany({
        where: {
          OR: [
            {
              stock_quantity: {
                lte: this.prisma.inventory.fields.min_stock_threshold,
              },
            },
            { stock_quantity: { lte: 5 } },
          ],
        },
        include: {
          product: { select: { id: true, name_en: true, sku: true } },
        },
        take: 10,
      }),
    ]);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentOrders = await this.prisma.order.count({
      where: { created_at: { gte: sevenDaysAgo } },
    });

    return {
      revenue: {
        total: Number(revenue._sum.total_price) || 0,
        total_discounts: Number(revenue._sum.discount_amount) || 0,
        net_revenue:
          (Number(revenue._sum.total_price) || 0) -
          (Number(revenue._sum.discount_amount) || 0),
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
      low_stock_alerts: lowStockItems.map((item) => ({
        product_id: item.product.id,
        product_name: item.product.name_en,
        sku: item.product.sku,
        current_stock: item.stock_quantity,
        min_threshold: item.min_stock_threshold,
      })),
    };
  }

  async getTopProducts(days = 30, limit = 10) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const topItems = await this.prisma.orderItem.groupBy({
      by: ['product_id'],
      _sum: { quantity: true },
      _count: { id: true },
      where: {
        order: {
          payment_status: 'PAID',
          created_at: { gte: startDate },
        },
      },
      orderBy: { _sum: { quantity: 'desc' } },
      take: limit,
    });

    const productIds = topItems.map((p) => p.product_id);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
      select: {
        id: true,
        name_en: true,
        name_ar: true,
        sku: true,
        price: true,
        category: { select: { name_en: true } },
        images: {
          where: { is_primary: true },
          take: 1,
          select: { url: true },
        },
      },
    });

    return topItems
      .map((item) => {
        const product = products.find((p) => p.id === item.product_id);
        const totalSold = item._sum.quantity || 0;
        return {
          product_id: item.product_id,
          product_name: product?.name_en,
          sku: product?.sku,
          price: product?.price,
          category: product?.category?.name_en,
          image: product?.images[0]?.url,
          total_sold: totalSold,
          order_count: item._count.id,
          revenue: (Number(product?.price) || 0) * totalSold,
        };
      })
      .sort((a, b) => (b.total_sold as number) - (a.total_sold as number));
  }

  async getCategoryPerformance() {
    const categories = await this.prisma.category.findMany({
      include: {
        _count: { select: { products: { where: { is_deleted: false } } } },
      },
    });

    const performance = await Promise.all(
      categories.map(async (cat) => {
        // Get total sales and revenue for items in this category
        const stats = await this.prisma.orderItem.aggregate({
          _sum: { quantity: true, price_at_purchase: true },
          where: {
            product: { category_id: cat.id },
            order: { payment_status: 'PAID' },
          },
        });

        // Get top selling product in this category
        const topProductInCat = await this.prisma.orderItem.groupBy({
          by: ['product_id'],
          _sum: { quantity: true },
          where: {
            product: { category_id: cat.id },
            order: { payment_status: 'PAID' },
          },
          orderBy: { _sum: { quantity: 'desc' } },
          take: 1,
        });

        let topProductName: string | null = null;
        if (topProductInCat.length > 0) {
          const p = await this.prisma.product.findUnique({
            where: { id: topProductInCat[0].product_id },
            select: { name_en: true },
          });
          topProductName = p?.name_en ?? null;
        }

        return {
          category_id: cat.id,
          category_name: cat.name_en,
          product_count: cat._count.products,
          total_sold: stats._sum.quantity || 0,
          total_revenue: Number(stats._sum.price_at_purchase) || 0,
          top_selling_product: topProductName,
        };
      }),
    );

    return performance.sort((a, b) => b.total_revenue - a.total_revenue);
  }

  async getSalesTrend(days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const orders = await this.prisma.order.findMany({
      where: {
        payment_status: 'PAID',
        created_at: { gte: startDate },
      },
      select: { created_at: true, total_price: true, discount_amount: true },
      orderBy: { created_at: 'asc' },
    });

    const trend: { [key: string]: { revenue: number; orders: number } } = {};

    // Fill in all days even with 0 sales
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      trend[dateStr] = { revenue: 0, orders: 0 };
    }

    orders.forEach((order) => {
      const date = order.created_at.toISOString().split('T')[0];
      if (trend[date]) {
        trend[date].revenue +=
          Number(order.total_price) - Number(order.discount_amount);
        trend[date].orders += 1;
      }
    });

    return Object.entries(trend)
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async getCustomerAnalytics() {
    const totalUsers = await this.prisma.user.count();
    const activeUsers = await this.prisma.user.count({
      where: { account_status: 'ACTIVE' },
    });

    // Customers who actually made a purchase
    const buyingCustomers = await this.prisma.order.groupBy({
      by: ['user_id'],
      where: { payment_status: 'PAID' },
    });

    // Registration trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const users = await this.prisma.user.findMany({
      where: { created_at: { gte: sixMonthsAgo } },
      select: { created_at: true },
    });

    const monthlyTrend: { [key: string]: number } = {};
    users.forEach((u) => {
      const month = u.created_at.toISOString().substring(0, 7); // YYYY-MM
      monthlyTrend[month] = (monthlyTrend[month] || 0) + 1;
    });

    return {
      total_users: totalUsers,
      active_users: activeUsers,
      buying_customers_count: buyingCustomers.length,
      customer_retention_rate:
        totalUsers > 0 ? (buyingCustomers.length / totalUsers) * 100 : 0,
      registration_trend: Object.entries(monthlyTrend)
        .map(([month, count]) => ({ month, count }))
        .sort((a, b) => a.month.localeCompare(b.month)),
    };
  }

  async getInventoryAnalytics() {
    const products = await this.prisma.product.findMany({
      where: { is_deleted: false },
      include: { inventory: true },
    });

    let totalValue = 0;
    let outOfStockCount = 0;
    let lowStockCount = 0;

    products.forEach((p) => {
      const stock = p.inventory?.stock_quantity || 0;
      totalValue += Number(p.price) * stock;
      if (stock === 0) outOfStockCount++;
      else if (stock <= (p.inventory?.min_stock_threshold || 5))
        lowStockCount++;
    });

    return {
      total_stock_value: totalValue,
      out_of_stock_count: outOfStockCount,
      low_stock_count: lowStockCount,
      total_products: products.length,
    };
  }
}
