import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function findOrCreateCategory(nameEn: string, nameAr = '') {
  const existing = await prisma.category.findFirst({ where: { name_en: nameEn } });
  if (existing) return existing;
  return prisma.category.create({ data: { name_en: nameEn, name_ar: nameAr } });
}

async function findOrCreateSubcategory(categoryId: number, nameEn: string, nameAr = '') {
  const existing = await prisma.subcategory.findFirst({ where: { category_id: categoryId, name_en: nameEn } });
  if (existing) return existing;
  return prisma.subcategory.create({ data: { category_id: categoryId, name_en: nameEn, name_ar: nameAr } });
}

async function upsertProduct(data: {
  name_en: string;
  name_ar?: string;
  description_en?: string;
  description_ar?: string;
  price: string | number;
  discount_price?: string | number | null;
  sku: string;
  brand?: string | null;
  category_id: number;
  subcategory_id: number;
}) {
  // Products have unique `sku`, so we can upsert safely by sku
  return prisma.product.upsert({
    where: { sku: data.sku },
    update: {
      name_en: data.name_en,
      name_ar: data.name_ar ?? '',
      description_en: data.description_en ?? '',
      description_ar: data.description_ar ?? '',
      price: data.price as any,
      discount_price: data.discount_price as any,
      brand: data.brand,
      category_id: data.category_id,
      subcategory_id: data.subcategory_id,
      status: 'ACTIVE',
      is_deleted: false,
    },
    create: {
      name_en: data.name_en,
      name_ar: data.name_ar ?? '',
      description_en: data.description_en ?? '',
      description_ar: data.description_ar ?? '',
      price: data.price as any,
      discount_price: data.discount_price as any,
      sku: data.sku,
      brand: data.brand,
      category_id: data.category_id,
      subcategory_id: data.subcategory_id,
      status: 'ACTIVE',
      is_deleted: false,
    },
  });
}

async function main() {
  // Create an admin user (idempotent)
  const email = 'admin@example.com';
  const password = 'admin123';
  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      full_name: 'Super Admin',
      password_hash: hashedPassword,
      role: Role.ADMIN,
      email_verified: true,
      account_status: 'ACTIVE',
    },
  });

  console.log('Admin ensured:', admin.email);

  // Seed categories, subcategories and products
  const categories = [
    {
      key: 'fitness',
      name_en: 'Fitness Equipment',
      name_ar: 'معدات اللياقة',
      description_en: 'Machines and accessories for home and gym workouts.',
      description_ar: 'أجهزة وإكسسوارات للتمارين المنزلية وصالات الألعاب الرياضية.',
      display_order: 1,
    },
    {
      key: 'ball',
      name_en: 'Ball Sports',
      name_ar: 'الرياضات بالكرة',
      description_en: 'Balls, goals, and protective gear for ball-based sports.',
      description_ar: 'كرات، أهداف وأدوات حماية للرياضات التي تعتمد على الكرة.',
      display_order: 2,
    },
    {
      key: 'racquet',
      name_en: 'Racquet Sports',
      name_ar: 'رياضات المضرب',
      description_en: 'Rackets, strings, and accessories for racquet sports.',
      description_ar: 'مضارب، أوتار وإكسسوارات لرياضات المضرب.',
      display_order: 3,
    },
    {
      key: 'water',
      name_en: 'Water Sports',
      name_ar: 'الرياضات المائية',
      description_en: 'Swimwear, boards, and equipment for water activities.',
      description_ar: 'ملابس السباحة، ألواح ومعدات للأنشطة المائية.',
      display_order: 4,
    },
  ];

  const subcategoriesMap: Record<string, Array<{ name_en: string; name_ar: string }>> = {
    fitness: [
      { name_en: 'Treadmills', name_ar: 'أجهزة المشي' },
      { name_en: 'Dumbbells', name_ar: 'دمبل' },
      { name_en: 'Exercise Bikes', name_ar: 'دراجات ثابتة' },
      { name_en: 'Yoga Mats', name_ar: 'حصائر اليوغا' },
    ],
    ball: [
      { name_en: 'Football', name_ar: 'كرة قدم' },
      { name_en: 'Basketball', name_ar: 'كرة سلة' },
      { name_en: 'Volleyball', name_ar: 'كرة طائرة' },
      { name_en: 'Handball', name_ar: 'كرة يد' },
    ],
    racquet: [
      { name_en: 'Tennis', name_ar: 'تنس' },
      { name_en: 'Badminton', name_ar: 'بادمنتون' },
      { name_en: 'Squash', name_ar: 'سكواش' },
      { name_en: 'Table Tennis', name_ar: 'تنس الطاولة' },
    ],
    water: [
      { name_en: 'Swimwear', name_ar: 'ملابس السباحة' },
      { name_en: 'Snorkeling', name_ar: 'سنوركل' },
      { name_en: 'Paddles', name_ar: 'مجاديف' },
      { name_en: 'Water Shoes', name_ar: 'أحذية مائية' },
    ],
  };

  for (const cat of categories) {
    const createdCat = await findOrCreateCategory(cat.name_en, cat.name_ar);
    console.log('Category:', createdCat.id, createdCat.name_en);

    const subcats = subcategoriesMap[cat.key];
    for (let si = 0; si < subcats.length; si++) {
      const subObj = subcats[si];
      const createdSub = await findOrCreateSubcategory(createdCat.id, subObj.name_en, subObj.name_ar);
      console.log('  Subcategory:', createdSub.id, createdSub.name_en);

      // create 4 products per subcategory
      for (let pi = 1; pi <= 4; pi++) {
        const sku = `${cat.key.substring(0,3).toUpperCase()}-${si+1}-${pi}`;
        const prodName = `${subObj.name_en} Model ${pi}`;
        const prodNameAr = `${subObj.name_ar} موديل ${pi}`;
        const description = `High quality ${subObj.name_en.toLowerCase()} - Model ${pi}`;
        const descriptionAr = `منتج عالي الجودة من فئة ${subObj.name_ar} - موديل ${pi}`;
        const price = (20 + (si + pi) * 10).toFixed(2);

        // choose brand per category
        const brandMap: Record<string, string> = {
          fitness: 'FitPro',
          ball: 'BallCo',
          racquet: 'ProRacquet',
          water: 'AquaGear',
        };
        const brand = brandMap[cat.key] || 'Generic';

        // set a discount for some products (every 2nd product)
        const discount_price = pi % 2 === 0 ? (Number(price) - 5).toFixed(2) : null;

        const product = await upsertProduct({
          name_en: prodName,
          name_ar: prodNameAr,
          description_en: description,
          description_ar: descriptionAr,
          price: price,
          discount_price: discount_price,
          sku,
          brand,
          category_id: createdCat.id,
          subcategory_id: createdSub.id,
        });

        // ensure inventory record exists
        try {
          await prisma.inventory.upsert({
            where: { product_id: product.id },
            update: {},
            create: { product_id: product.id, stock_quantity: 50, min_stock_threshold: 5 },
          });
        } catch (err) {
          console.warn('Could not create inventory for product', product.id, err?.message || err);
        }

        // add default attributes (size, color, material) if none exist
        try {
          const attrCount = await prisma.productAttribute.count({ where: { product_id: product.id } });
          if (attrCount === 0) {
            await prisma.productAttribute.createMany({
              data: [
                { product_id: product.id, name: 'Size', value: 'Standard' },
                { product_id: product.id, name: 'Color', value: 'Black' },
                { product_id: product.id, name: 'Material', value: 'Synthetic' },
                { product_id: product.id, name: 'Warranty', value: '1 year' },
              ],
            });
          }
        } catch (err) {
          console.warn('Could not create attributes for product', product.id, err?.message || err);
        }

        console.log('    Product:', product.id, product.name_en, product.sku);
      }
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
