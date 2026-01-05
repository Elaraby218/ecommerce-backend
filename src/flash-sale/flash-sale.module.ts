import { Module } from '@nestjs/common';
import { FlashSaleController } from './flash-sale.controller';
import { FlashSaleService } from './flash-sale.service';
import { S3Service } from '../storage/s3.service';

@Module({
  controllers: [FlashSaleController],
  providers: [FlashSaleService, S3Service],
})
export class FlashSaleModule {}
