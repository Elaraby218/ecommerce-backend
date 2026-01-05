import { Module } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { WishlistController } from './wishlist.controller';
import { S3Service } from '../storage/s3.service';

@Module({
  providers: [WishlistService, S3Service],
  controllers: [WishlistController],
})
export class WishlistModule {}
