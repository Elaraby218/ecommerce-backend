import { Module } from '@nestjs/common';
import { CategoryBannersController } from './category-banners.controller';
import { CategoryBannersService } from './category-banners.service';
import { S3Service } from '../storage/s3.service';

@Module({
  controllers: [CategoryBannersController],
  providers: [CategoryBannersService, S3Service],
})
export class CategoryBannersModule {}
