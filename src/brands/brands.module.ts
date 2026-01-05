import { Module } from '@nestjs/common';
import { BrandsController } from './brands.controller';
import { BrandsService } from './brands.service';
import { S3Service } from '../storage/s3.service';

@Module({
  controllers: [BrandsController],
  providers: [BrandsService, S3Service],
})
export class BrandsModule {}
