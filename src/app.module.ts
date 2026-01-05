import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { CategoriesModule } from './categories/categories.module';
import { OrdersModule } from './orders/orders.module';
import { ContentModule } from './content/content.module';
import { CartModule } from './cart/cart.module';
import { PaymentsModule } from './payments/payments.module';
import { InventoryModule } from './inventory/inventory.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { ReportsModule } from './reports/reports.module';
import { AdminLogsModule } from './admin-logs/admin-logs.module';
import { ProductsModule } from './products/products.module';
import { ProductImagesModule } from './product-images/product-images.module';
import { ReviewsModule } from './reviews/reviews.module';
import { ShipmentsModule } from './shipments/shipments.module';
import { CouponsModule } from './coupons/coupons.module';
import { ProductAttributesModule } from './product-attributes/product-attributes.module';
import { AddressesModule } from './addresses/addresses.module';
import { HeroSectionModule } from './hero-section/hero-section.module';
import { BrandsModule } from './brands/brands.module';
import { FlashSaleModule } from './flash-sale/flash-sale.module';
import { FeaturedCategoriesModule } from './featured-categories/featured-categories.module';
import { FeaturedProductsModule } from './featured-products/featured-products.module';
import { ProductKitsModule } from './product-kits/product-kits.module';
import { CategoryBannersModule } from './category-banners/category-banners.module';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AdminAuditInterceptor } from './common/interceptors/admin-audit.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    UsersModule,
    AuthModule,
    CategoriesModule,
    OrdersModule,
    ContentModule,
    CartModule,
    PaymentsModule,
    InventoryModule,
    WishlistModule,
    ReportsModule,
    AdminLogsModule,
    ProductsModule,
    ProductImagesModule,
    ReviewsModule,
    ShipmentsModule,
    CouponsModule,
    ProductAttributesModule,
    AddressesModule,
    HeroSectionModule,
    BrandsModule,
    FlashSaleModule,
    FeaturedCategoriesModule,
    FeaturedProductsModule,
    ProductKitsModule,
    CategoryBannersModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: AdminAuditInterceptor,
    },
  ],
})
export class AppModule {}
