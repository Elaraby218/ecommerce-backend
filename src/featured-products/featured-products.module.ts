import { Module } from '@nestjs/common';
import { FeaturedProductsController } from './featured-products.controller';
import { FeaturedProductsService } from './featured-products.service';
import { S3Service } from '../storage/s3.service';

@Module({
  controllers: [FeaturedProductsController],
  providers: [FeaturedProductsService, S3Service],
})
export class FeaturedProductsModule {}
