import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('12. Reports & Analytics')
@Controller('admin/reports')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('dashboard')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Dashboard Overview Statistics' })
  async getDashboard() {
    return this.reportsService.getDashboard();
  }

  @Get('top-products')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Top Selling Products' })
  @ApiQuery({
    name: 'days',
    required: false,
    type: Number,
    description: 'Number of past days (default: 30)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of products to return (default: 10)',
  })
  async getTopProducts(
    @Query('days') days?: string,
    @Query('limit') limit?: string,
  ) {
    return this.reportsService.getTopProducts(
      days ? parseInt(days) : 30,
      limit ? parseInt(limit) : 10,
    );
  }

  @Get('categories')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Category-wise Performance Analytics' })
  async getCategories() {
    return this.reportsService.getCategoryPerformance();
  }

  @Get('sales-trend')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Sales & Revenue Trend' })
  @ApiQuery({
    name: 'days',
    required: false,
    type: Number,
    description: 'Number of past days (default: 30)',
  })
  async getSalesTrend(@Query('days') days?: string) {
    return this.reportsService.getSalesTrend(days ? parseInt(days) : 30);
  }

  @Get('customers')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Customer Analytics & Growth' })
  async getCustomers() {
    return this.reportsService.getCustomerAnalytics();
  }

  @Get('inventory')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Inventory Health & Valuation' })
  async getInventory() {
    return this.reportsService.getInventoryAnalytics();
  }
}
