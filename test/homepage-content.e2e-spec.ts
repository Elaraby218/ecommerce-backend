import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Homepage Content E2E Tests', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let adminToken: string;
  let userToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    prisma = app.get<PrismaService>(PrismaService);

    await app.init();

    // Clean up existing test users if they exist
    await prisma.adminLog.deleteMany({
      where: {
        admin: {
          email: { in: ['admin@test.com', 'user@test.com'] },
        },
      },
    });
    await prisma.user.deleteMany({
      where: {
        email: { in: ['admin@test.com', 'user@test.com'] },
      },
    });

    // Create admin user directly in database
    const hashedPassword = await require('bcrypt').hash('Admin@123456', 10);
    await prisma.user.create({
      data: {
        email: 'admin@test.com',
        password_hash: hashedPassword,
        full_name: 'Admin User',
        phone_number: '1234567890',
        role: 'ADMIN',
        email_verified: true,
      },
    });

    const adminLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'Admin@123456',
      });

    adminToken = adminLogin.body.access_token;

    // Create regular user directly in database
    const hashedUserPassword = await require('bcrypt').hash('User@123456', 10);
    await prisma.user.create({
      data: {
        email: 'user@test.com',
        password_hash: hashedUserPassword,
        full_name: 'Regular User',
        phone_number: '0987654321',
        role: 'USER',
        email_verified: true,
      },
    });

    const userLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'user@test.com',
        password: 'User@123456',
      });

    userToken = userLogin.body.access_token;

    // Clean up existing test data
    await prisma.heroSection.deleteMany({});
    await prisma.brand.deleteMany({});
    await prisma.flashSale.deleteMany({});
    await prisma.featuredCategory.deleteMany({});
    await prisma.featuredProduct.deleteMany({});
    await prisma.productKitItem.deleteMany({});
    await prisma.productKit.deleteMany({});
    await prisma.categoryBanner.deleteMany({});
  });

  afterAll(async () => {
    // Delete admin logs first to avoid foreign key constraint
    await prisma.adminLog.deleteMany({
      where: {
        admin: {
          email: { in: ['admin@test.com', 'user@test.com'] },
        },
      },
    });
    await prisma.user.deleteMany({
      where: {
        email: { in: ['admin@test.com', 'user@test.com'] },
      },
    });
    await app.close();
  });

  describe('Hero Section Module', () => {
    let heroSectionId: number;

    it('should allow admin to create hero section', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/hero-sections')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title_en: 'Summer Sale',
          title_ar: 'تخفيضات الصيف',
          subtitle_en: 'Up to 50% off',
          subtitle_ar: 'خصم حتى 50%',
          image_url: 'https://example.com/hero.jpg',
          description_en: 'Amazing summer deals',
          description_ar: 'عروض صيفية مذهلة',
          is_visible: true,
        });

      if (response.status !== 201) {
        console.log('Hero Section Create Error:', response.body);
      }
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.title_en).toBe('Summer Sale');
      heroSectionId = response.body.id;
    });

    it('should deny regular user from creating hero section', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/hero-sections')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title_en: 'Unauthorized',
          title_ar: 'غير مصرح',
          image_url: 'https://example.com/hero2.jpg',
          display_order: 2,
        });

      expect(response.status).toBe(403);
    });

    it('should allow public access to GET hero sections', async () => {
      const response = await request(app.getHttpServer()).get(
        '/hero-sections',
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should allow admin to update hero section', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/admin/hero-sections/${heroSectionId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title_en: 'Updated Summer Sale',
          is_visible: false,
        });

      expect(response.status).toBe(200);
      expect(response.body.title_en).toBe('Updated Summer Sale');
      expect(response.body.is_visible).toBe(false);
    });

    it('should allow admin to delete hero section', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/admin/hero-sections/${heroSectionId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });
  });

  describe('Brands Module', () => {
    let brandId: number;

    it('should allow admin to create brand', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/brands')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Nike',
          logo_url: 'https://example.com/nike-logo.jpg',
          display_order: 1,
          is_visible: true,
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe('Nike');
      brandId = response.body.id;
    });

    it('should deny unauthorized access to create brand', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/brands')
        .send({
          name: 'Adidas',
          logo_url: 'https://example.com/adidas-logo.jpg',
          display_order: 2,
        });

      expect(response.status).toBe(401);
    });

    it('should allow public access to GET brands', async () => {
      const response = await request(app.getHttpServer()).get('/brands');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should allow admin to update brand', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/admin/brands/${brandId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Nike Sports',
          is_visible: false,
        });

      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Nike Sports');
    });

    it('should allow admin to delete brand', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/admin/brands/${brandId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });
  });

  describe('Flash Sale Module', () => {
    let flashSaleId: number;
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    it('should allow admin to create flash sale', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/flash-sales')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title_en: 'Flash Sale 50%',
          title_ar: 'تخفيضات سريعة 50%',
          description_en: 'Limited time offer',
          description_ar: 'عرض لفترة محدودة',
          image_url: 'https://example.com/flash.jpg',
          sale_start_time: tomorrow.toISOString(),
          sale_end_time: nextWeek.toISOString(),
          discount_percentage: 50,
          is_visible: true,
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.discount_percentage).toBe(50);
      flashSaleId = response.body.id;
    });

    it('should validate discount percentage range', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/flash-sales')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title_en: 'Invalid Sale',
          image_url: 'https://example.com/flash.jpg',
          sale_start_time: tomorrow.toISOString(),
          sale_end_time: nextWeek.toISOString(),
          discount_percentage: 150, // Invalid: > 100
        });

      expect(response.status).toBe(400);
    });

    it('should allow public access to GET active flash sales', async () => {
      const response = await request(app.getHttpServer()).get(
        '/flash-sales/active',
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should allow admin to delete flash sale', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/admin/flash-sales/${flashSaleId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });
  });

  describe('Featured Categories Module', () => {
    let categoryIds: number[] = [];
    let featuredCategoryIds: number[] = [];

    beforeAll(async () => {
      // Create 6 test categories
      for (let i = 1; i <= 6; i++) {
        const category = await prisma.category.create({
          data: {
            name_en: `Category ${i}`,
            name_ar: `فئة ${i}`,
            status: 'VISIBLE',
            display_order: i,
          },
        });
        categoryIds.push(category.id);
      }
    });

    it('should allow admin to create featured category', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/featured-categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category_id: categoryIds[0],
          display_order: 1,
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      featuredCategoryIds.push(response.body.id);
    });

    it('should enforce maximum of 5 featured categories', async () => {
      // Create 4 more (total 5)
      for (let i = 1; i < 5; i++) {
        const response = await request(app.getHttpServer())
          .post('/admin/featured-categories')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            category_id: categoryIds[i],
            display_order: i + 1,
          });
        expect(response.status).toBe(201);
        featuredCategoryIds.push(response.body.id);
      }

      // Try to create 6th (should fail)
      const response = await request(app.getHttpServer())
        .post('/admin/featured-categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category_id: categoryIds[5],
          display_order: 6,
        });

      expect(response.status).toBe(400);
      expect(response.body.message[0]).toContain('display_order');
    });

    it('should prevent duplicate display orders', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/featured-categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category_id: categoryIds[5],
          display_order: 1, // Already used
        });

      expect(response.status).toBe(409);
    });

    it('should allow public access to GET featured categories', async () => {
      const response = await request(app.getHttpServer()).get(
        '/featured-categories',
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(5);
    });

    it('should show available slots to admin', async () => {
      const response = await request(app.getHttpServer())
        .get('/admin/featured-categories/slots/available')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.available_slots).toBe(0);
    });

    afterAll(async () => {
      await prisma.featuredCategory.deleteMany({
        where: { id: { in: featuredCategoryIds } },
      });
      await prisma.category.deleteMany({
        where: { id: { in: categoryIds } },
      });
    });
  });

  describe('Featured Products Module', () => {
    let productIds: number[] = [];
    let featuredProductIds: number[] = [];
    let categoryId: number;

    beforeAll(async () => {
      // Create a category first
      const category = await prisma.category.create({
        data: {
          name_en: 'Test Category',
          name_ar: 'فئة تجريبية',
          status: 'VISIBLE',
        },
      });
      categoryId = category.id;

      // Create a subcategory
      const subcategory = await prisma.subcategory.create({
        data: {
          name_en: 'Test Subcategory',
          name_ar: 'فئة فرعية تجريبية',
          category_id: categoryId,
          status: 'VISIBLE',
        },
      });
      const subcategoryId = subcategory.id;

      // Create 9 test products
      for (let i = 1; i <= 9; i++) {
        const product = await prisma.product.create({
          data: {
            name_en: `Product ${i}`,
            name_ar: `منتج ${i}`,
            description_en: `Description ${i}`,
            description_ar: `وصف ${i}`,
            sku: `TEST-PROD-${i}`,
            price: 100 + i,
            category_id: categoryId,
            subcategory_id: subcategoryId,
            status: 'ACTIVE',
            is_deleted: false,
          },
        });
        productIds.push(product.id);
      }
    });

    it('should allow admin to create featured product', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/featured-products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          product_id: productIds[0],
          display_order: 1,
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      featuredProductIds.push(response.body.id);
    });

    it(
      'should enforce maximum of 8 featured products',
      async () => {
        // Create 7 more (total 8)
        for (let i = 1; i < 8; i++) {
          const response = await request(app.getHttpServer())
            .post('/admin/featured-products')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
              product_id: productIds[i],
              display_order: i + 1,
            });
          expect(response.status).toBe(201);
          featuredProductIds.push(response.body.id);
        }

        // Try to create 9th (should fail)
        const response = await request(app.getHttpServer())
          .post('/admin/featured-products')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            product_id: productIds[8],
            display_order: 9,
          });

        expect(response.status).toBe(400);
        expect(response.body.message[0]).toContain('display_order');
      },
      15000,
    );

    it('should allow public access to GET featured products', async () => {
      const response = await request(app.getHttpServer()).get(
        '/featured-products',
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(8);
    });

    afterAll(async () => {
      await prisma.featuredProduct.deleteMany({
        where: { id: { in: featuredProductIds } },
      });
      await prisma.product.deleteMany({
        where: { id: { in: productIds } },
      });
      await prisma.subcategory.deleteMany({
        where: { category_id: categoryId },
      });
      await prisma.category.delete({
        where: { id: categoryId },
      });
    });
  });

  describe('Product Kits Module', () => {
    let productKitId: number;
    let productIds: number[] = [];
    let categoryId: number;

    beforeAll(async () => {
      // Create a category
      const category = await prisma.category.create({
        data: {
          name_en: 'Kit Category',
          name_ar: 'فئة الحزم',
          status: 'VISIBLE',
        },
      });
      categoryId = category.id;

      // Create a subcategory
      const subcategory = await prisma.subcategory.create({
        data: {
          name_en: 'Kit Subcategory',
          name_ar: 'فئة فرعية للحزم',
          category_id: categoryId,
          status: 'VISIBLE',
        },
      });
      const subcategoryId = subcategory.id;

      // Create 6 test products for kits
      for (let i = 1; i <= 6; i++) {
        const product = await prisma.product.create({
          data: {
            name_en: `Kit Product ${i}`,
            name_ar: `منتج الحزمة ${i}`,
            description_en: `Description ${i}`,
            description_ar: `وصف ${i}`,
            sku: `TEST-KIT-${i}`,
            price: 50 + i,
            category_id: categoryId,
            subcategory_id: subcategoryId,
            status: 'ACTIVE',
            is_deleted: false,
          },
        });
        productIds.push(product.id);
      }
    });

    it('should allow admin to create product kit with 1-5 products', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/product-kits')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name_en: 'Starter Kit',
          name_ar: 'حزمة البداية',
          description_en: 'Perfect for beginners',
          description_ar: 'مثالية للمبتدئين',
          image_url: 'https://example.com/kit.jpg',
          total_price: 250.0,
          is_active: true,
          products: [
            { product_id: productIds[0], quantity: 2, display_order: 1 },
            { product_id: productIds[1], quantity: 1, display_order: 2 },
            { product_id: productIds[2], quantity: 3, display_order: 3 },
          ],
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.products).toHaveLength(3);
      productKitId = response.body.id;
    });

    it('should validate minimum 1 product in kit', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/product-kits')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name_en: 'Empty Kit',
          image_url: 'https://example.com/kit.jpg',
          total_price: 100.0,
          products: [], // Empty
        });

      expect(response.status).toBe(400);
    });

    it('should validate maximum 5 products in kit', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/product-kits')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name_en: 'Too Many Products Kit',
          image_url: 'https://example.com/kit.jpg',
          total_price: 500.0,
          products: productIds.map((id, index) => ({
            product_id: id,
            quantity: 1,
            display_order: index + 1,
          })), // 6 products (too many)
        });

      expect(response.status).toBe(400);
    });

    it('should prevent duplicate products in same kit', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/product-kits')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name_en: 'Duplicate Kit',
          name_ar: 'حزمة مكررة',
          image_url: 'https://example.com/kit.jpg',
          total_price: 200.0,
          products: [
            { product_id: productIds[0], quantity: 1, display_order: 1 },
            { product_id: productIds[0], quantity: 2, display_order: 2 }, // Duplicate
          ],
        });

      // Service validates products exist first, so if product is used twice, will fail at that check
      expect([400, 404]).toContain(response.status);
    });

    it('should allow public access to GET product kits', async () => {
      const response = await request(app.getHttpServer()).get('/product-kits');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should allow admin to update product kit', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/admin/product-kits/${productKitId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name_en: 'Updated Starter Kit',
          total_price: 275.0,
        });

      expect(response.status).toBe(200);
      expect(response.body.name_en).toBe('Updated Starter Kit');
    });

    it('should cascade delete kit items when kit is deleted', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/admin/product-kits/${productKitId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);

      // Verify kit items are also deleted
      const kitItems = await prisma.productKitItem.findMany({
        where: { product_kit_id: productKitId },
      });
      expect(kitItems).toHaveLength(0);
    });

    afterAll(async () => {
      await prisma.product.deleteMany({
        where: { id: { in: productIds } },
      });
      await prisma.subcategory.deleteMany({
        where: { category_id: categoryId },
      });
      await prisma.category.delete({
        where: { id: categoryId },
      });
    });
  });

  describe('Category Banners Module', () => {
    let categoryBannerId: number;
    let categoryId: number;

    beforeAll(async () => {
      // Create a test category
      const category = await prisma.category.create({
        data: {
          name_en: 'Banner Category',
          name_ar: 'فئة البانر',
          status: 'VISIBLE',
        },
      });
      categoryId = category.id;
    });

    it('should allow admin to create category banner', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/category-banners')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category_id: categoryId,
          image_url: 'https://example.com/category-banner.jpg',
          title_en: 'Explore Our Collection',
          title_ar: 'استكشف مجموعتنا',
          is_visible: true,
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.category_id).toBe(categoryId);
      categoryBannerId = response.body.id;
    });

    it('should enforce one banner per category', async () => {
      const response = await request(app.getHttpServer())
        .post('/admin/category-banners')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category_id: categoryId, // Same category
          image_url: 'https://example.com/category-banner2.jpg',
        });

      expect(response.status).toBe(409);
      expect(response.body.message).toContain('already exists for category');
    });

    it('should allow public access to GET category banners', async () => {
      const response = await request(app.getHttpServer()).get(
        '/category-banners',
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should allow getting banner by category ID', async () => {
      const response = await request(app.getHttpServer()).get(
        `/category-banners/category/${categoryId}`,
      );

      expect(response.status).toBe(200);
      expect(response.body.category_id).toBe(categoryId);
    });

    it('should allow admin to delete category banner', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/admin/category-banners/${categoryBannerId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });

    afterAll(async () => {
      await prisma.category.delete({
        where: { id: categoryId },
      });
    });
  });
});
