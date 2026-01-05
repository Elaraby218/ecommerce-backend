import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { S3Service } from '../storage/s3.service';

@Module({
  providers: [OrdersService, S3Service],
  controllers: [OrdersController],
})
export class OrdersModule {}
