import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { S3Service } from '../storage/s3.service';

@Module({
  providers: [CartService, S3Service],
  controllers: [CartController],
})
export class CartModule {}
