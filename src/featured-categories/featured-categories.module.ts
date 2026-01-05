import { Module } from '@nestjs/common';
import { FeaturedCategoriesController } from './featured-categories.controller';
import { FeaturedCategoriesService } from './featured-categories.service';
import { S3Service } from '../storage/s3.service';

@Module({
  controllers: [FeaturedCategoriesController],
  providers: [FeaturedCategoriesService, S3Service],
})
export class FeaturedCategoriesModule {}
