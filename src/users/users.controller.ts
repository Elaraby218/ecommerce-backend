import {
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role, AccountStatus } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('03. User Management (Admin Only)')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('admin/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List all users with filters' })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'status', enum: AccountStatus, required: false })
  @ApiQuery({ name: 'role', enum: Role, required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  async findAll(
    @Query('search') search?: string,
    @Query('status') status?: AccountStatus,
    @Query('role') role?: Role,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const where: any = {};
    if (status) where.account_status = status;
    if (role) where.role = role;
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { full_name: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (startDate || endDate) {
      where.created_at = {};
      if (startDate) where.created_at.gte = new Date(startDate);
      if (endDate) where.created_at.lte = new Date(endDate);
    }
    return this.usersService.findAll({ where });
  }

  @Get(':userId')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get user details' })
  async findOne(@Param('userId', ParseIntPipe) userId: number) {
    return this.usersService.findOne({ id: userId });
  }

  @Patch(':userId/suspend')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Suspend user' })
  async suspendUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.usersService.updateStatus(userId, AccountStatus.SUSPENDED);
  }

  @Patch(':userId/activate')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Activate user' })
  async activateUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.usersService.updateStatus(userId, AccountStatus.ACTIVE);
  }

  @Post(':userId/force-logout')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Force logout (invalidate tokens)' })
  async forceLogout(@Param('userId', ParseIntPipe) userId: number) {
    await this.usersService.forceLogout(userId);
    return { message: 'User logged out from all devices.' };
  }

  @Get(':userId/orders')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get user orders' })
  async getUserOrders(@Param('userId', ParseIntPipe) userId: number) {
    return this.usersService.getUserOrders(userId);
  }

  @Get(':userId/wishlist')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get user wishlist' })
  async getUserWishlist(@Param('userId', ParseIntPipe) userId: number) {
    return this.usersService.getUserWishlist(userId);
  }

  @Get(':userId/cart')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get user cart' })
  async getUserCart(@Param('userId', ParseIntPipe) userId: number) {
    return this.usersService.getUserCart(userId);
  }
}
