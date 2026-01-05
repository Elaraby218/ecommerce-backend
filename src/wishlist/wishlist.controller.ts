import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('08. Wishlist & Favorites')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  @ApiOperation({ summary: 'Get my wishlist' })
  getWishlist(@Request() req) {
    return this.wishlistService.getWishlist(req.user.id);
  }

  @Post('items')
  @ApiOperation({ summary: 'Add product to wishlist' })
  @ApiBody({
    schema: { type: 'object', properties: { productId: { type: 'number' } } },
  })
  addItem(@Request() req, @Body('productId', ParseIntPipe) productId: number) {
    return this.wishlistService.addItem(req.user.id, productId);
  }

  @Delete('items/:productId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove product from wishlist' })
  removeItem(
    @Request() req,
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.wishlistService.removeItem(req.user.id, productId);
  }
}
