# Homepage Content Management API Documentation

**Version:** 1.0.0  
**Last Updated:** January 5, 2026  
**Base URL:** `/api` (or your configured base path)

---

## Overview

This document describes the 7 homepage content management modules that allow admins to control the frontend homepage content dynamically. All modules follow a consistent pattern:

- **Public GET endpoints** - No authentication required
- **Admin endpoints** - Require JWT token with ADMIN role
- **Image URLs** - S3 presigned URLs (valid for 1 hour)
- **Multi-language** - Support for English (`_en`) and Arabic (`_ar`) fields

---

## Table of Contents

1. [Hero Section Module](#1-hero-section-module)
2. [Brands Module](#2-brands-module)
3. [Flash Sale Module](#3-flash-sale-module)
4. [Featured Categories Module](#4-featured-categories-module)
5. [Featured Products Module](#5-featured-products-module)
6. [Product Kits Module](#6-product-kits-module)
7. [Category Banners Module](#7-category-banners-module)
8. [Authentication](#authentication)
9. [Error Responses](#error-responses)

---

## 1. Hero Section Module

**Purpose:** Manage main homepage banner/carousel sections with titles, subtitles, descriptions and images.

### Database Schema

```prisma
model HeroSection {
  id             Int      @id @default(autoincrement())
  image_url      String
  subtitle_en    String?
  subtitle_ar    String?
  title_en       String
  title_ar       String
  description_en String?
  description_ar String?
  is_visible     Boolean  @default(true)
  created_at     DateTime @default(now())
  updated_at     DateTime @updatedAt
  
  // Image metadata
  image_mime     String?
  image_filename String?
  image_size     Int?
}
```

### Endpoints

#### 1.1 Get All Hero Sections (Public)

```http
GET /hero-sections
```

**Authentication:** None required

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "image_url": "https://s3.amazonaws.com/bucket/hero1.jpg?presigned-token",
    "subtitle_en": "New Collection",
    "subtitle_ar": "مجموعة جديدة",
    "title_en": "Shop the Latest Trends",
    "title_ar": "تسوق أحدث الصيحات",
    "description_en": "Discover amazing products at great prices",
    "description_ar": "اكتشف منتجات رائعة بأسعار مميزة",
    "is_visible": true,
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T10:00:00.000Z",
    "image_mime": "image/jpeg",
    "image_filename": "hero1.jpg",
    "image_size": 245678
  }
]
```

**Note:** Only returns sections where `is_visible = true`

---

#### 1.2 Get All Hero Sections (Admin)

```http
GET /admin/hero-sections
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK` - Returns all sections including hidden ones

---

#### 1.3 Get Hero Section by ID (Admin)

```http
GET /admin/hero-sections/:id
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

```json
{
  "id": 1,
  "image_url": "https://s3.amazonaws.com/bucket/hero1.jpg?presigned-token",
  "subtitle_en": "New Collection",
  "subtitle_ar": "مجموعة جديدة",
  "title_en": "Shop the Latest Trends",
  "title_ar": "تسوق أحدث الصيحات",
  "description_en": "Discover amazing products",
  "description_ar": "اكتشف منتجات رائعة",
  "is_visible": true,
  "created_at": "2026-01-05T10:00:00.000Z",
  "updated_at": "2026-01-05T10:00:00.000Z"
}
```

---

#### 1.4 Create Hero Section (Admin)

```http
POST /admin/hero-sections
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "image_url": "hero-sections/spring-sale.jpg",
  "subtitle_en": "Spring Sale",
  "subtitle_ar": "تخفيضات الربيع",
  "title_en": "Up to 70% Off",
  "title_ar": "خصم حتى 70%",
  "description_en": "Limited time offer on all items",
  "description_ar": "عرض لفترة محدودة على جميع المنتجات",
  "is_visible": true,
  "image_mime": "image/jpeg",
  "image_filename": "hero-spring.jpg",
  "image_size": 156789
}
```

**Required Fields:**
- `image_url` (String, S3 key or local path)
- `title_en` (String)
- `title_ar` (String)

**Optional Fields:**
- `subtitle_en` (String)
- `subtitle_ar` (String)
- `description_en` (String)
- `description_ar` (String)
- `is_visible` (Boolean, default: true)
- `image_mime` (String)
- `image_filename` (String)
- `image_size` (Number)

**Response:** `201 Created`

```json
{
  "id": 2,
  "image_url": "https://s3.amazonaws.com/bucket/hero-new.jpg",
  "subtitle_en": "Spring Sale",
  "subtitle_ar": "تخفيضات الربيع",
  "title_en": "Up to 70% Off",
  "title_ar": "خصم حتى 70%",
  "description_en": "Limited time offer on all items",
  "description_ar": "عرض لفترة محدودة على جميع المنتجات",
  "is_visible": true,
  "created_at": "2026-01-05T12:00:00.000Z",
  "updated_at": "2026-01-05T12:00:00.000Z"
}
```

---

#### 1.5 Update Hero Section (Admin)

```http
PATCH /admin/hero-sections/:id
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Request Body:** (All fields optional)

```json
{
  "title_en": "Updated Title",
  "is_visible": false
}
```

**Response:** `200 OK` - Returns updated section

---

#### 1.6 Delete Hero Section (Admin)

```http
DELETE /admin/hero-sections/:id
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

```json
{
  "message": "Hero section deleted successfully"
}
```

---

## 2. Brands Module

**Purpose:** Display brand logos on homepage with ordering and visibility control.

### Database Schema

```prisma
model Brand {
  id          Int      @id @default(autoincrement())
  name_en     String
  name_ar     String
  image_url   String
  display_order Int    @default(0)
  is_visible  Boolean  @default(true)
  created_at  DateTime @default(now())
  updated_at  DateTime @updatedAt
  
  // Image metadata
  image_mime     String?
  image_filename String?
  image_size     Int?
}
```

### Endpoints

#### 2.1 Get All Brands (Public)

```http
GET /brands
```

**Authentication:** None required

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "name_en": "Nike",
    "name_ar": "نايكي",
    "image_url": "https://s3.amazonaws.com/bucket/nike-logo.jpg?presigned-token",
    "display_order": 1,
    "is_visible": true,
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T10:00:00.000Z"
  },
  {
    "id": 2,
    "name_en": "Adidas",
    "name_ar": "أديداس",
    "image_url": "https://s3.amazonaws.com/bucket/adidas-logo.jpg?presigned-token",
    "display_order": 2,
    "is_visible": true,
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T10:00:00.000Z"
  }
]
```

**Note:** 
- Only returns brands where `is_visible = true`
- Sorted by `display_order` ascending

---

#### 2.2 Get All Brands (Admin)

```http
GET /admin/brands
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK` - Returns all brands including hidden ones

---

#### 2.3 Get Brand by ID (Admin)

```http
GET /admin/brands/:id
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

---

#### 2.4 Create Brand (Admin)

```http
POST /admin/brands
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "name_en": "Puma",
  "name_ar": "بوما",
  "image_url": "brands/puma-logo.jpg",
  "display_order": 3,
  "is_visible": true,
  "image_mime": "image/png",
  "image_filename": "puma-logo.png",
  "image_size": 45678
}
```

**Required Fields:**
- `name_en` (String)
- `name_ar` (String)
- `image_url` (String, S3 key or local path)

**Optional Fields:**
- `display_order` (Number, default: 0)
- `is_visible` (Boolean, default: true)
- `image_mime` (String)
- `image_filename` (String)
- `image_size` (Number)

**Response:** `201 Created`

---

#### 2.5 Update Brand (Admin)

```http
PATCH /admin/brands/:id
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Request Body:** (All fields optional)

```json
{
  "name_en": "Puma Sports",
  "name_ar": "بوما رياضية",
  "display_order": 1,
  "is_visible": false
}
```

**Response:** `200 OK`

---

#### 2.6 Delete Brand (Admin)

```http
DELETE /admin/brands/:id
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

```json
{
  "message": "Brand deleted successfully"
}
```

---

## 3. Flash Sale Module

**Purpose:** Time-limited promotional banners with countdown timers.

### Database Schema

```prisma
model FlashSale {
  id                  Int      @id @default(autoincrement())
  title_en            String
  title_ar            String
  description_en      String?
  description_ar      String?
  image_url           String
  sale_start_time     DateTime
  sale_end_time       DateTime
  discount_percentage Int
  is_visible          Boolean  @default(true)
  created_at          DateTime @default(now())
  updated_at          DateTime @updatedAt
  
  // Image metadata
  image_mime     String?
  image_filename String?
  image_size     Int?
}
```

### Endpoints

#### 3.1 Get All Flash Sales (Public)

```http
GET /flash-sales
```

**Authentication:** None required

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "title_en": "Weekend Flash Sale",
    "title_ar": "تخفيضات نهاية الأسبوع",
    "description_en": "Up to 60% off on selected items",
    "description_ar": "خصم حتى 60% على منتجات مختارة",
    "image_url": "https://s3.amazonaws.com/bucket/flash-sale.jpg?presigned-token",
    "sale_start_time": "2026-01-10T00:00:00.000Z",
    "sale_end_time": "2026-01-12T23:59:59.000Z",
    "discount_percentage": 60,
    "is_visible": true,
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T10:00:00.000Z"
  }
]
```

**Note:** Only returns sales where `is_visible = true`

---

#### 3.2 Get Active Flash Sales (Public)

```http
GET /flash-sales/active
```

**Authentication:** None required

**Response:** `200 OK` - Returns only currently active sales

**Note:** 
- Filters by `sale_start_time <= now` and `sale_end_time >= now`
- Only visible sales

---

#### 3.3 Get All Flash Sales (Admin)

```http
GET /admin/flash-sales
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK` - Returns all sales including past and hidden ones

---

#### 3.4 Get Flash Sale by ID (Admin)

```http
GET /admin/flash-sales/:id
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

---

#### 3.5 Create Flash Sale (Admin)

```http
POST /admin/flash-sales
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "title_en": "New Year Sale",
  "title_ar": "تخفيضات رأس السنة",
  "description_en": "Celebrate with huge discounts",
  "description_ar": "احتفل بخصومات كبيرة",
  "image_url": "flash-sales/new-year-sale.jpg",
  "sale_start_time": "2026-01-01T00:00:00.000Z",
  "sale_end_time": "2026-01-07T23:59:59.000Z",
  "discount_percentage": 50,
  "is_visible": true,
  "image_mime": "image/jpeg",
  "image_filename": "new-year.jpg",
  "image_size": 234567
}
```

**Required Fields:**
- `title_en` (String)
- `title_ar` (String)
- `image_url` (String, S3 key or local path)
- `sale_start_time` (ISO 8601 DateTime)
- `sale_end_time` (ISO 8601 DateTime)
- `discount_percentage` (Number, 0-100)

**Optional Fields:**
- `description_en` (String)
- `description_ar` (String)
- `is_visible` (Boolean, default: true)
- `image_mime` (String)
- `image_filename` (String)
- `image_size` (Number)

**Validation:**
- `discount_percentage` must be between 0 and 100
- `sale_end_time` must be after `sale_start_time`

**Response:** `201 Created`

---

#### 3.6 Update Flash Sale (Admin)

```http
PATCH /admin/flash-sales/:id
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Request Body:** (All fields optional)

```json
{
  "discount_percentage": 70,
  "sale_end_time": "2026-01-10T23:59:59.000Z"
}
```

**Response:** `200 OK`

---

#### 3.7 Delete Flash Sale (Admin)

```http
DELETE /admin/flash-sales/:id
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

```json
{
  "message": "Flash sale deleted successfully"
}
```

---

## 4. Featured Categories Module

**Purpose:** Highlight exactly 5 main categories on homepage with custom ordering.

### Database Schema

```prisma
model FeaturedCategory {
  id            Int      @id @default(autoincrement())
  category_id   Int
  display_order Int      @unique
  created_at    DateTime @default(now())
  
  category Category @relation(fields: [category_id], references: [id])
  
  @@unique([category_id])
}
```

### Business Rules

⚠️ **IMPORTANT CONSTRAINTS:**
- Maximum of **5 featured categories** allowed
- `display_order` must be between 1 and 5
- Each `display_order` must be unique
- Each `category_id` can only be featured once

### Endpoints

#### 4.1 Get Featured Categories (Public)

```http
GET /featured-categories
```

**Authentication:** None required

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "category_id": 10,
    "display_order": 1,
    "created_at": "2026-01-05T10:00:00.000Z",
    "category": {
      "id": 10,
      "name_en": "Electronics",
      "name_ar": "الإلكترونيات",
      "description_en": "Latest gadgets and devices",
      "description_ar": "أحدث الأجهزة والأدوات",
      "image_url": "https://s3.amazonaws.com/bucket/electronics.jpg?presigned-token",
      "display_order": 1,
      "status": "VISIBLE",
      "created_at": "2026-01-01T10:00:00.000Z"
    }
  },
  {
    "id": 2,
    "category_id": 15,
    "display_order": 2,
    "created_at": "2026-01-05T10:00:00.000Z",
    "category": {
      "id": 15,
      "name_en": "Fashion",
      "name_ar": "الأزياء",
      "description_en": "Trendy clothing and accessories",
      "description_ar": "ملابس وإكسسوارات عصرية",
      "image_url": "https://s3.amazonaws.com/bucket/fashion.jpg?presigned-token",
      "display_order": 2,
      "status": "VISIBLE",
      "created_at": "2026-01-01T10:00:00.000Z"
    }
  }
]
```

**Note:** 
- Only returns categories where `category.status = "VISIBLE"`
- Always returns maximum 5 categories
- Sorted by `display_order` ascending

---

#### 4.2 Get All Featured Categories (Admin)

```http
GET /admin/featured-categories
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK` - Returns all featured categories with full category details

---

#### 4.3 Get Available Slots (Admin)

```http
GET /admin/featured-categories/slots/available
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

```json
{
  "current_count": 3,
  "available_slots": 2,
  "available_orders": [4, 5]
}
```

**Note:** Use this endpoint to check which display orders are available before creating new featured categories

---

#### 4.4 Get Featured Category by ID (Admin)

```http
GET /admin/featured-categories/:id
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

---

#### 4.5 Create Featured Category (Admin)

```http
POST /admin/featured-categories
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "category_id": 25,
  "display_order": 3
}
```

**Required Fields:**
- `category_id` (Number, must exist in database)
- `display_order` (Number, 1-5, must be available)

**Validation:**
- Maximum 5 featured categories allowed
- `display_order` must be between 1 and 5
- `display_order` must be unique
- `category_id` must exist and be visible
- Category cannot already be featured

**Response:** `201 Created`

```json
{
  "id": 3,
  "category_id": 25,
  "display_order": 3,
  "created_at": "2026-01-05T12:00:00.000Z",
  "category": {
    "id": 25,
    "name_en": "Home & Garden",
    "name_ar": "المنزل والحديقة",
    "image_url": "https://s3.amazonaws.com/bucket/home-garden.jpg?presigned-token",
    "status": "VISIBLE"
  }
}
```

**Error Responses:**
- `400 Bad Request` - When trying to add 6th category or invalid display_order
- `404 Not Found` - When category doesn't exist
- `409 Conflict` - When display_order or category_id already used

---

#### 4.6 Update Featured Category (Admin)

```http
PATCH /admin/featured-categories/:id
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Request Body:** (All fields optional)

```json
{
  "display_order": 1
}
```

**Note:** Cannot change `category_id` - delete and recreate instead

**Response:** `200 OK`

---

#### 4.7 Delete Featured Category (Admin)

```http
DELETE /admin/featured-categories/:id
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

```json
{
  "message": "Featured category removed successfully"
}
```

---

## 5. Featured Products Module

**Purpose:** Showcase exactly 8 featured products on homepage with custom ordering.

### Database Schema

```prisma
model FeaturedProduct {
  id            Int      @id @default(autoincrement())
  product_id    Int
  display_order Int      @unique
  created_at    DateTime @default(now())
  
  product Product @relation(fields: [product_id], references: [id])
  
  @@unique([product_id])
}
```

### Business Rules

⚠️ **IMPORTANT CONSTRAINTS:**
- Maximum of **8 featured products** allowed
- `display_order` must be between 1 and 8
- Each `display_order` must be unique
- Each `product_id` can only be featured once

### Endpoints

#### 5.1 Get Featured Products (Public)

```http
GET /featured-products
```

**Authentication:** None required

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "product_id": 100,
    "display_order": 1,
    "created_at": "2026-01-05T10:00:00.000Z",
    "product": {
      "id": 100,
      "name_en": "Wireless Headphones Pro",
      "name_ar": "سماعات لاسلكية برو",
      "description_en": "Premium noise-cancelling headphones",
      "description_ar": "سماعات فاخرة بتقنية إلغاء الضوضاء",
      "price": "299.99",
      "discount_price": "249.99",
      "sku": "WH-PRO-001",
      "status": "ACTIVE",
      "currency": "EGP",
      "created_at": "2026-01-01T10:00:00.000Z",
      "images": [
        {
          "id": 1,
          "image_url": "https://s3.amazonaws.com/bucket/headphones-1.jpg?presigned-token",
          "is_primary": true,
          "display_order": 1
        }
      ],
      "inventory": {
        "quantity_available": 50,
        "low_stock_threshold": 10
      }
    }
  }
]
```

**Note:** 
- Only returns products where `product.status = "ACTIVE"` and `is_deleted = false`
- Always returns maximum 8 products
- Sorted by `display_order` ascending
- Product images have presigned S3 URLs

---

#### 5.2 Get All Featured Products (Admin)

```http
GET /admin/featured-products
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK` - Returns all featured products with full product details

---

#### 5.3 Get Available Slots (Admin)

```http
GET /admin/featured-products/slots/available
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

```json
{
  "current_count": 6,
  "available_slots": 2,
  "available_orders": [7, 8]
}
```

---

#### 5.4 Get Featured Product by ID (Admin)

```http
GET /admin/featured-products/:id
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

---

#### 5.5 Create Featured Product (Admin)

```http
POST /admin/featured-products
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "product_id": 150,
  "display_order": 5
}
```

**Required Fields:**
- `product_id` (Number, must exist in database)
- `display_order` (Number, 1-8, must be available)

**Validation:**
- Maximum 8 featured products allowed
- `display_order` must be between 1 and 8
- `display_order` must be unique
- `product_id` must exist, be active, and not deleted
- Product cannot already be featured

**Response:** `201 Created`

```json
{
  "id": 7,
  "product_id": 150,
  "display_order": 5,
  "created_at": "2026-01-05T12:00:00.000Z",
  "product": {
    "id": 150,
    "name_en": "Smart Watch X",
    "name_ar": "ساعة ذكية X",
    "price": "799.99",
    "status": "ACTIVE"
  }
}
```

**Error Responses:**
- `400 Bad Request` - When trying to add 9th product or invalid display_order
- `404 Not Found` - When product doesn't exist or is deleted
- `409 Conflict` - When display_order or product_id already used

---

#### 5.6 Update Featured Product (Admin)

```http
PATCH /admin/featured-products/:id
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Request Body:** (All fields optional)

```json
{
  "display_order": 2
}
```

**Note:** Cannot change `product_id` - delete and recreate instead

**Response:** `200 OK`

---

#### 5.7 Delete Featured Product (Admin)

```http
DELETE /admin/featured-products/:id
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

```json
{
  "message": "Featured product removed successfully"
}
```

---

## 6. Product Kits Module

**Purpose:** Create product bundles/packages containing 1-5 products with custom quantities.

### Database Schema

```prisma
model ProductKit {
  id             Int      @id @default(autoincrement())
  name_en        String
  name_ar        String
  description_en String?
  description_ar String?
  image_url      String
  total_price    Decimal  @db.Decimal(10, 2)
  is_active      Boolean  @default(true)
  created_at     DateTime @default(now())
  updated_at     DateTime @updatedAt
  
  products ProductKitItem[]
  
  // Image metadata
  image_mime     String?
  image_filename String?
  image_size     Int?
}

model ProductKitItem {
  id              Int      @id @default(autoincrement())
  product_kit_id  Int
  product_id      Int
  quantity        Int
  display_order   Int
  created_at      DateTime @default(now())
  
  product_kit ProductKit @relation(fields: [product_kit_id], references: [id], onDelete: Cascade)
  product     Product    @relation(fields: [product_id], references: [id])
  
  @@unique([product_kit_id, product_id])
  @@unique([product_kit_id, display_order])
}
```

### Business Rules

⚠️ **IMPORTANT CONSTRAINTS:**
- Each kit must contain **1-5 products**
- No duplicate products in same kit
- Each product has a quantity (minimum 1)
- Products are ordered by `display_order`
- Deleting a kit cascades to delete all items

### Endpoints

#### 6.1 Get All Product Kits (Public)

```http
GET /product-kits
```

**Authentication:** None required

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "name_en": "Gamer Bundle Pro",
    "name_ar": "حزمة الألعاب الاحترافية",
    "description_en": "Complete gaming setup for professionals",
    "description_ar": "إعداد ألعاب كامل للمحترفين",
    "image_url": "https://s3.amazonaws.com/bucket/gaming-bundle.jpg?presigned-token",
    "total_price": "2999.99",
    "is_active": true,
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T10:00:00.000Z",
    "products": [
      {
        "id": 1,
        "product_kit_id": 1,
        "product_id": 50,
        "quantity": 1,
        "display_order": 1,
        "product": {
          "id": 50,
          "name_en": "Gaming Laptop",
          "name_ar": "لابتوب ألعاب",
          "price": "1999.99",
          "status": "ACTIVE",
          "images": [
            {
              "image_url": "https://s3.amazonaws.com/bucket/laptop.jpg?presigned-token",
              "is_primary": true
            }
          ],
          "inventory": {
            "quantity_available": 25
          }
        }
      },
      {
        "id": 2,
        "product_kit_id": 1,
        "product_id": 51,
        "quantity": 1,
        "display_order": 2,
        "product": {
          "id": 51,
          "name_en": "Gaming Mouse",
          "name_ar": "ماوس ألعاب",
          "price": "499.99",
          "status": "ACTIVE",
          "images": [
            {
              "image_url": "https://s3.amazonaws.com/bucket/mouse.jpg?presigned-token",
              "is_primary": true
            }
          ],
          "inventory": {
            "quantity_available": 100
          }
        }
      },
      {
        "id": 3,
        "product_kit_id": 1,
        "product_id": 52,
        "quantity": 1,
        "display_order": 3,
        "product": {
          "id": 52,
          "name_en": "Mechanical Keyboard",
          "name_ar": "لوحة مفاتيح ميكانيكية",
          "price": "499.99",
          "status": "ACTIVE",
          "images": [
            {
              "image_url": "https://s3.amazonaws.com/bucket/keyboard.jpg?presigned-token",
              "is_primary": true
            }
          ],
          "inventory": {
            "quantity_available": 75
          }
        }
      }
    ]
  }
]
```

**Note:** 
- Only returns kits where `is_active = true`
- Only includes products where `status = "ACTIVE"` and `is_deleted = false`
- Products sorted by `display_order` ascending

---

#### 6.2 Get All Product Kits (Admin)

```http
GET /admin/product-kits
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK` - Returns all kits including inactive ones

---

#### 6.3 Get Product Kit by ID (Admin)

```http
GET /admin/product-kits/:id
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

---

#### 6.4 Create Product Kit (Admin)

```http
POST /admin/product-kits
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "name_en": "Home Office Essentials",
  "name_ar": "أساسيات المكتب المنزلي",
  "description_en": "Everything you need for productive work from home",
  "description_ar": "كل ما تحتاجه للعمل المنتج من المنزل",
  "image_url": "product-kits/office-kit.jpg",
  "total_price": 1599.99,
  "is_active": true,
  "products": [
    {
      "product_id": 100,
      "quantity": 1,
      "display_order": 1
    },
    {
      "product_id": 101,
      "quantity": 2,
      "display_order": 2
    },
    {
      "product_id": 102,
      "quantity": 1,
      "display_order": 3
    }
  ],
  "image_mime": "image/jpeg",
  "image_filename": "office-kit.jpg",
  "image_size": 345678
}
```

**Required Fields:**
- `name_en` (String)
- `name_ar` (String)
- `image_url` (String, S3 key or local path)
- `total_price` (Number, decimal with 2 places)
- `products` (Array, 1-5 items)
  - Each item requires:
    - `product_id` (Number, must exist)
    - `quantity` (Number, minimum 1)
    - `display_order` (Number, minimum 1)

**Optional Fields:**
- `description_en` (String)
- `description_ar` (String)
- `is_active` (Boolean, default: true)
- `image_mime` (String)
- `image_filename` (String)
- `image_size` (Number)

**Validation:**
- Must have 1-5 products
- All products must exist and be active
- No duplicate product IDs
- All display orders must be unique within the kit
- All quantities must be >= 1

**Response:** `201 Created`

```json
{
  "id": 2,
  "name_en": "Home Office Essentials",
  "name_ar": "أساسيات المكتب المنزلي",
  "description_en": "Everything you need for productive work from home",
  "description_ar": "كل ما تحتاجه للعمل المنتج من المنزل",
  "image_url": "https://s3.amazonaws.com/bucket/office-kit.jpg",
  "total_price": "1599.99",
  "is_active": true,
  "created_at": "2026-01-05T12:00:00.000Z",
  "updated_at": "2026-01-05T12:00:00.000Z",
  "products": [
    {
      "id": 4,
      "product_kit_id": 2,
      "product_id": 100,
      "quantity": 1,
      "display_order": 1,
      "product": {
        "id": 100,
        "name_en": "Desk Lamp",
        "price": "299.99"
      }
    }
  ]
}
```

**Error Responses:**
- `400 Bad Request` - Invalid data (wrong product count, duplicate products, etc.)
- `404 Not Found` - One or more products don't exist

---

#### 6.5 Update Product Kit (Admin)

```http
PATCH /admin/product-kits/:id
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Request Body:** (All fields optional except products array structure)

```json
{
  "name_en": "Updated Kit Name",
  "total_price": 1799.99,
  "is_active": false
}
```

**Note:** To update products, you must provide the complete products array with new structure

**Response:** `200 OK`

---

#### 6.6 Delete Product Kit (Admin)

```http
DELETE /admin/product-kits/:id
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

```json
{
  "message": "Product kit deleted successfully"
}
```

**Note:** Deleting a kit automatically deletes all associated ProductKitItem records (CASCADE)

---

## 7. Category Banners Module

**Purpose:** Custom banner images for individual categories (one banner per category).

### Database Schema

```prisma
model CategoryBanner {
  id          Int      @id @default(autoincrement())
  category_id Int      @unique
  image_url   String
  title_en    String?
  title_ar    String?
  is_visible  Boolean  @default(true)
  created_at  DateTime @default(now())
  updated_at  DateTime @updatedAt
  
  category Category @relation(fields: [category_id], references: [id])
  
  // Image metadata
  image_mime     String?
  image_filename String?
  image_size     Int?
}
```

### Business Rules

⚠️ **IMPORTANT CONSTRAINTS:**
- Each category can have **only ONE banner**
- `category_id` must be unique

### Endpoints

#### 7.1 Get All Category Banners (Public)

```http
GET /category-banners
```

**Authentication:** None required

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "category_id": 10,
    "image_url": "https://s3.amazonaws.com/bucket/electronics-banner.jpg?presigned-token",
    "title_en": "Latest Electronics",
    "title_ar": "أحدث الإلكترونيات",
    "is_visible": true,
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T10:00:00.000Z",
    "category": {
      "id": 10,
      "name_en": "Electronics",
      "name_ar": "الإلكترونيات",
      "description_en": "Latest gadgets and devices",
      "description_ar": "أحدث الأجهزة والأدوات",
      "image_url": "https://s3.amazonaws.com/bucket/electronics.jpg?presigned-token",
      "status": "VISIBLE"
    }
  }
]
```

**Note:** 
- Only returns banners where `is_visible = true`
- Only includes categories where `status = "VISIBLE"`
- Both banner and category images have presigned S3 URLs

---

#### 7.2 Get Category Banner by Category ID (Public)

```http
GET /category-banners/category/:categoryId
```

**Path Parameters:**
- `categoryId` (Number) - The category ID

**Authentication:** None required

**Response:** `200 OK`

```json
{
  "id": 1,
  "category_id": 10,
  "image_url": "https://s3.amazonaws.com/bucket/electronics-banner.jpg?presigned-token",
  "title_en": "Latest Electronics",
  "title_ar": "أحدث الإلكترونيات",
  "is_visible": true,
  "created_at": "2026-01-05T10:00:00.000Z",
  "updated_at": "2026-01-05T10:00:00.000Z",
  "category": {
    "id": 10,
    "name_en": "Electronics",
    "name_ar": "الإلكترونيات",
    "image_url": "https://s3.amazonaws.com/bucket/electronics.jpg?presigned-token",
    "status": "VISIBLE"
  }
}
```

**Error Responses:**
- `404 Not Found` - When no banner exists for the category

---

#### 7.3 Get All Category Banners (Admin)

```http
GET /admin/category-banners
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK` - Returns all banners including hidden ones

---

#### 7.4 Get Category Banner by ID (Admin)

```http
GET /admin/category-banners/:id
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

---

#### 7.5 Create Category Banner (Admin)

```http
POST /admin/category-banners
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "category_id": 15,
  "image_url": "category-banners/fashion-banner.jpg",
  "title_en": "Fashion Collection 2026",
  "title_ar": "مجموعة الأزياء 2026",
  "is_visible": true,
  "image_mime": "image/jpeg",
  "image_filename": "fashion-banner.jpg",
  "image_size": 456789
}
```

**Required Fields:**
- `category_id` (Number, must exist)
- `image_url` (String, S3 key or local path)

**Optional Fields:**
- `title_en` (String)
- `title_ar` (String)
- `is_visible` (Boolean, default: true)
- `image_mime` (String)
- `image_filename` (String)
- `image_size` (Number)

**Validation:**
- `category_id` must exist and be visible
- Category cannot already have a banner

**Response:** `201 Created`

```json
{
  "id": 2,
  "category_id": 15,
  "image_url": "https://s3.amazonaws.com/bucket/fashion-banner.jpg",
  "title_en": "Fashion Collection 2026",
  "title_ar": "مجموعة الأزياء 2026",
  "is_visible": true,
  "created_at": "2026-01-05T12:00:00.000Z",
  "updated_at": "2026-01-05T12:00:00.000Z",
  "category": {
    "id": 15,
    "name_en": "Fashion",
    "name_ar": "الأزياء",
    "status": "VISIBLE"
  }
}
```

**Error Responses:**
- `404 Not Found` - When category doesn't exist
- `409 Conflict` - When category already has a banner

---

#### 7.6 Update Category Banner (Admin)

```http
PATCH /admin/category-banners/:id
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Request Body:** (All fields optional)

```json
{
  "image_url": "category-banners/new-fashion-banner.jpg",
  "title_en": "Updated Fashion Collection",
  "is_visible": false
}
```

**Note:** Cannot change `category_id` - delete and recreate instead

**Response:** `200 OK`

---

#### 7.7 Delete Category Banner (Admin)

```http
DELETE /admin/category-banners/:id
Authorization: Bearer <admin-jwt-token>
```

**Response:** `200 OK`

```json
{
  "message": "Category banner deleted successfully"
}
```

---

## Authentication

All admin endpoints require JWT authentication with ADMIN role.

### Getting an Admin Token

1. **Login as Admin**

```http
POST /auth/login
Content-Type: application/json
```

**Request Body:**

```json
{
  "email": "admin@example.com",
  "password": "your-password"
}
```

**Response:** `200 OK`

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "full_name": "Admin User",
    "email": "admin@example.com",
    "role": "ADMIN"
  }
}
```

2. **Use Token in Requests**

Include the token in the Authorization header:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Role Requirements

- **Public Endpoints** - No authentication required
- **Admin Endpoints** - Require `Authorization` header with valid JWT token **AND** user role must be `ADMIN`

---

## Error Responses

### Standard Error Format

All errors follow this format:

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

Or for validation errors:

```json
{
  "statusCode": 400,
  "message": [
    "title_en should not be empty",
    "image_url must be a valid URL"
  ],
  "error": "Bad Request"
}
```

### Common HTTP Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request succeeded |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid request data or validation error |
| 401 | Unauthorized | Missing or invalid authentication token |
| 403 | Forbidden | User doesn't have required role (not ADMIN) |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate constraint violation |
| 500 | Internal Server Error | Server error |

### Specific Error Scenarios

#### 1. Authentication Errors

```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

#### 2. Forbidden (Not Admin)

```json
{
  "statusCode": 403,
  "message": "Forbidden resource"
}
```

#### 3. Validation Errors

```json
{
  "statusCode": 400,
  "message": [
    "display_order must not be greater than 5",
    "category_id must be a number"
  ],
  "error": "Bad Request"
}
```

#### 4. Not Found

```json
{
  "statusCode": 404,
  "message": "Hero section not found"
}
```

#### 5. Conflict (Duplicate)

```json
{
  "statusCode": 409,
  "message": "Display order 1 is already in use"
}
```

Or:

```json
{
  "statusCode": 409,
  "message": "Banner already exists for category 15"
}
```

---

## Image Handling

### Image Upload Workflow

All homepage content modules support a **2-step image upload process**:

#### Step 1: Create the Content Record

First, create the record (hero section, brand, flash sale, product kit, or category banner) with minimal data. You can use a placeholder for `image_url` or provide the S3 key if you already have it:

```http
POST /admin/hero-sections
Content-Type: application/json
Authorization: Bearer <token>

{
  "title_en": "Summer Sale",
  "title_ar": "تخفيضات الصيف",
  "image_url": "hero-sections/placeholder.jpg"
}
```

Response:
```json
{
  "id": 3,
  "title_en": "Summer Sale",
  ...
}
```

#### Step 2: Get Presigned Upload URL

Use the record ID to get a presigned S3 upload URL:

```http
POST /admin/hero-sections/3/image
Content-Type: application/json
Authorization: Bearer <token>

{
  "filename": "summer-banner.jpg",
  "mime": "image/jpeg"
}
```

**Response:**
```json
{
  "uploadUrl": "https://your-bucket.s3.amazonaws.com/hero-sections/3/1704461234567-summer-banner.jpg?X-Amz-Algorithm=...",
  "key": "hero-sections/3/1704461234567-summer-banner.jpg",
  "expiresIn": 300,
  "message": "Upload your image to the uploadUrl, then the image_url field will be automatically updated"
}
```

**Important Notes:**
- The presigned URL expires in **5 minutes** (300 seconds)
- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`
- The `image_url` field is **automatically updated** with the S3 key when you request the presigned URL
- After uploading to S3, the record is ready - no additional API call needed

#### Step 3: Upload to S3

Use the `uploadUrl` to upload your image file directly to S3:

```javascript
// Example using fetch
const file = document.getElementById('imageInput').files[0];

await fetch(uploadUrl, {
  method: 'PUT',
  body: file,
  headers: {
    'Content-Type': 'image/jpeg'
  }
});
```

#### Alternative: Direct S3 Key Assignment

If you're managing S3 uploads separately, you can directly provide the S3 key when creating or updating records:

```json
{
  "title_en": "Summer Sale",
  "title_ar": "تخفيضات الصيف",
  "image_url": "hero-sections/my-uploaded-image.jpg"
}
```

### API Returns Presigned URLs

When fetching data via GET endpoints, the API automatically converts S3 keys to **presigned URLs** valid for **1 hour** (3600 seconds):

**Example GET Response:**
```json
{
  "id": 3,
  "title_en": "Summer Sale",
  "image_url": "https://your-bucket.s3.amazonaws.com/hero-sections/3/1704461234567-summer-banner.jpg?X-Amz-Algorithm=...&X-Amz-Expires=3600&..."
}
```

### Frontend Guidelines

1. **Creating Content with Image:**
   - Create record first
   - Request presigned upload URL using record ID
   - Upload image directly to S3 using the presigned URL
   - Fetch the updated record to get presigned download URL

2. **Displaying Images:**
   - Use the presigned URL from GET responses in `<img>` tags
   - Presigned URLs expire after 1 hour

3. **Updating Images:**
   - Call the `/admin/{module}/:id/image` endpoint with new filename/mime
   - Upload the new image to the presigned URL
   - Old image key is replaced automatically

4. **Caching:**
   - Cache the data (not presigned URLs) for recommended duration
   - Refresh data periodically to get new presigned URLs

5. **Local Development:**
   - For local development, you can use local paths like `/uploads/hero-sections/banner.jpg`
   - System detects if path starts with `/uploads/` and serves from local storage

### Image Upload Endpoints

All modules support the same pattern:

| Module | Endpoint |
|--------|----------|
| Hero Sections | `POST /admin/hero-sections/:id/image` |
| Brands | `POST /admin/brands/:id/image` |
| Flash Sales | `POST /admin/flash-sales/:id/image` |
| Product Kits | `POST /admin/product-kits/:id/image` |
| Category Banners | `POST /admin/category-banners/:id/image` |

**Request Body:**
```json
{
  "filename": "image-name.jpg",
  "mime": "image/jpeg"
}
```

**Response:**
```json
{
  "uploadUrl": "https://...",
  "key": "module-name/id/timestamp-filename.jpg",
  "expiresIn": 300
}
```

---

## Data Types Reference

### VisibilityStatus Enum
```typescript
enum VisibilityStatus {
  VISIBLE = "VISIBLE",
  HIDDEN = "HIDDEN"
}
```

### ProductStatus Enum
```typescript
enum ProductStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  OUT_OF_STOCK = "OUT_OF_STOCK"
}
```

### Currency Enum
```typescript
enum Currency {
  EGP = "EGP",
  USD = "USD"
}
```

---

## Frontend Implementation Checklist

### Hero Section
- [ ] Display carousel/slider with all visible hero sections
- [ ] Show title, subtitle, description in appropriate language
- [ ] Display hero image
- [ ] Admin panel to CRUD hero sections
- [ ] Toggle visibility

### Brands
- [ ] Display brand logos in grid/carousel
- [ ] Respect display_order for sorting
- [ ] Link to brand website if available
- [ ] Admin panel to CRUD brands

### Flash Sale
- [ ] Display active flash sales with countdown timer
- [ ] Calculate time remaining using sale_start_time and sale_end_time
- [ ] Show discount percentage
- [ ] Admin panel to CRUD flash sales
- [ ] Validate date ranges

### Featured Categories
- [ ] Display exactly 5 categories in specified order
- [ ] Show category image and name
- [ ] Link to category page
- [ ] Admin panel with drag-and-drop ordering (1-5)
- [ ] Show available slots before adding
- [ ] Enforce max 5 constraint

### Featured Products
- [ ] Display exactly 8 products in specified order
- [ ] Show product image, name, price, discount
- [ ] Link to product detail page
- [ ] Admin panel with drag-and-drop ordering (1-8)
- [ ] Show available slots before adding
- [ ] Enforce max 8 constraint

### Product Kits
- [ ] Display kit with all included products
- [ ] Show quantities for each product
- [ ] Calculate total savings vs individual prices
- [ ] "Add Kit to Cart" button
- [ ] Admin panel to create/edit kits
- [ ] Enforce 1-5 products per kit
- [ ] Prevent duplicate products in kit

### Category Banners
- [ ] Display custom banner on category pages
- [ ] Fall back to default category image if no banner
- [ ] Admin panel to upload banner per category
- [ ] Prevent duplicate banners per category

---

## Performance Considerations

### Caching Strategy

Recommended caching for frontend:

1. **Hero Sections** - Cache for 5-10 minutes
2. **Brands** - Cache for 1 hour
3. **Flash Sales** - Cache for 1 minute (frequent updates during active sales)
4. **Featured Categories** - Cache for 1 hour
5. **Featured Products** - Cache for 15-30 minutes
6. **Product Kits** - Cache for 30 minutes
7. **Category Banners** - Cache for 1 hour

### Pagination

Currently, these endpoints don't support pagination as they return limited items:
- Hero sections: Typically 3-5 items
- Brands: Typically 10-20 items
- Flash sales: Typically 1-3 active at a time
- Featured categories: Exactly 5 items
- Featured products: Exactly 8 items
- Product kits: Typically 5-15 items
- Category banners: One per category

If you need more items, request pagination support.

---

## Testing Endpoints

### Using cURL

**Get Featured Categories:**
```bash
curl https://your-api.com/featured-categories
```

**Create Hero Section (Admin):**
```bash
curl -X POST https://your-api.com/admin/hero-sections \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title_en": "Summer Sale",
    "title_ar": "تخفيضات الصيف",
    "image_url": "hero-sections/summer-banner.jpg"
  }'
```

### Using Postman

1. Import the API endpoints
2. Set up environment variable for JWT token
3. Use Bearer Token authentication for admin endpoints
4. Test all CRUD operations

---

## Support

For issues or questions:
- Check error responses for detailed validation messages
- Verify authentication token is valid and user has ADMIN role
- Ensure all required fields are provided
- Check data types match schema requirements

---

## Changelog

### Version 1.0.0 (January 5, 2026)
- Initial release
- Added 7 homepage content management modules
- Support for English and Arabic languages
- S3 image integration with presigned URLs
- Role-based access control (ADMIN)
- Comprehensive validation and constraints

---

**End of Documentation**
