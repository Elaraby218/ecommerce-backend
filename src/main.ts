import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Global Prefix and Validation Pipe
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.useGlobalFilters(new HttpExceptionFilter());
  app.enableCors(); // Fix potential CORS issues

  // 2. Swagger Configuration
  const config = new DocumentBuilder()
    .setTitle('E-commerce Backend API')
    .setDescription(
      'Complete E-commerce API with 19 endpoint groups: Auth, Users, Categories, Products, Inventory, Cart, Wishlist, Orders, Payments, Content, Reports, Admin Logs, Product Images, Reviews, Shipments, Coupons, and Product Attributes',
    )
    .setVersion('2.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth', // This name must match @ApiBearerAuth('JWT-auth')
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      docExpansion: 'none',
      filter: true,
    },
  });

  await app.listen(process.env.PORT ?? 3000);
  console.log(
    `\n🚀 Application is running on: http://localhost:${process.env.PORT ?? 3000}`,
  );
  console.log(
    `📄 Swagger documentation: http://localhost:${process.env.PORT ?? 3000}/api\n`,
  );
}
bootstrap();
