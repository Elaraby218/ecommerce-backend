import { Module } from '@nestjs/common';
import { ProductKitsController } from './product-kits.controller';
import { ProductKitsService } from './product-kits.service';
import { S3Service } from '../storage/s3.service';

@Module({
  controllers: [ProductKitsController],
  providers: [ProductKitsService, S3Service],
})
export class ProductKitsModule {}
