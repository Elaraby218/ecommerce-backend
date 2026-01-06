# Product Kits - Homepage Module

## 📌 Overview
The Product Kits module allows admins to create curated product bundles containing 1-5 products at a special total price. Perfect for gift sets, combo offers, and themed collections.

---

## 🎯 Purpose
- Create product bundles/packages
- Offer special bundle pricing
- Increase average order value
- Promote related products together
- Simplify gift shopping
- Clear inventory through kits

---

## 📊 Database Schema

```prisma
model ProductKit {
  id             Int      @id @default(autoincrement())
  name_en        String
  name_ar        String
  image_url      String
  total_price    Decimal  @db.Decimal(10, 2)
  description_en String?
  description_ar String?
  is_active      Boolean  @default(true)
  created_at     DateTime @default(now())
  updated_at     DateTime @updatedAt
  
  // Image metadata
  image_mime     String?
  image_filename String?
  image_size     Int?
  
  // Relations
  products       ProductKitItem[]
}

model ProductKitItem {
  id             Int        @id @default(autoincrement())
  product_kit_id Int
  product_id     Int
  quantity       Int        @default(1)
  display_order  Int        @default(0)
  created_at     DateTime   @default(now())
  
  // Relations
  product_kit    ProductKit @relation(fields: [product_kit_id], references: [id])
  product        Product    @relation(fields: [product_id], references: [id])
  
  @@unique([product_kit_id, product_id])
}
```

### Key Features:
- **1-5 Products per Kit**: Each kit contains between 1 and 5 products
- **Custom Quantities**: Each product can have different quantities
- **Display Order**: Control product order within kit
- **Bundle Pricing**: Set special total_price for the kit
- **Unique Constraint**: Same product cannot appear twice in one kit

---

## 🔌 API Endpoints

### **Public Endpoints**

#### 1. Get All Active Product Kits
- **Endpoint**: `GET /product-kits`
- **Auth**: Not required
- **Description**: Returns all active product kits with their products

**Response Example**:
```json
[
  {
    "id": 1,
    "name_en": "Gaming Starter Bundle",
    "name_ar": "حزمة بداية الألعاب",
    "image_url": "https://presigned-s3-url.com/gaming-kit.jpg",
    "total_price": "599.99",
    "description_en": "Everything you need to start gaming",
    "description_ar": "كل ما تحتاجه لبدء الألعاب",
    "is_active": true,
    "created_at": "2026-01-05T10:00:00Z",
    "updated_at": "2026-01-05T10:00:00Z",
    "image_mime": "image/jpeg",
    "image_filename": "gaming-bundle.jpg",
    "image_size": 324567,
    "products": [
      {
        "id": 101,
        "product_kit_id": 1,
        "product_id": 250,
        "quantity": 1,
        "display_order": 0,
        "created_at": "2026-01-05T10:05:00Z",
        "product": {
          "id": 250,
          "name_en": "Gaming Mouse",
          "name_ar": "ماوس ألعاب",
          "price": "79.99",
          "stock": 45,
          "images": [
            {
              "image_url": "https://presigned-s3-url.com/mouse.jpg"
            }
          ]
        }
      },
      {
        "id": 102,
        "product_kit_id": 1,
        "product_id": 251,
        "quantity": 1,
        "display_order": 1,
        "created_at": "2026-01-05T10:05:00Z",
        "product": {
          "id": 251,
          "name_en": "Gaming Keyboard",
          "name_ar": "لوحة مفاتيح ألعاب",
          "price": "149.99",
          "stock": 32,
          "images": [
            {
              "image_url": "https://presigned-s3-url.com/keyboard.jpg"
            }
          ]
        }
      },
      {
        "id": 103,
        "product_kit_id": 1,
        "product_id": 252,
        "quantity": 1,
        "display_order": 2,
        "created_at": "2026-01-05T10:05:00Z",
        "product": {
          "id": 252,
          "name_en": "Gaming Headset",
          "name_ar": "سماعة رأس للألعاب",
          "price": "199.99",
          "stock": 28,
          "images": [
            {
              "image_url": "https://presigned-s3-url.com/headset.jpg"
            }
          ]
        }
      }
    ],
    "savings": "229.98",
    "savingsPercentage": 27.7
  }
]
```

**Note**: The response includes calculated `savings` (sum of individual prices minus total_price) and `savingsPercentage`.

#### 2. Get Product Kit by ID
- **Endpoint**: `GET /product-kits/:id`
- **Auth**: Not required
- **Description**: Returns a specific product kit with all product details

---

### **Admin Endpoints**

#### 3. Get All Product Kits (Admin)
- **Endpoint**: `GET /admin/product-kits`
- **Auth**: Admin JWT token required
- **Description**: Returns all product kits including inactive ones

**Response**: Same structure as public endpoint but includes all kits regardless of is_active status.

---

#### 4. Create Product Kit
- **Endpoint**: `POST /admin/product-kits`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "name_en": "Home Office Essentials",
  "name_ar": "أساسيات المكتب المنزلي",
  "description_en": "Complete setup for working from home",
  "description_ar": "إعداد كامل للعمل من المنزل",
  "total_price": 499.99,
  "is_active": true,
  "products": [
    {
      "product_id": 120,
      "quantity": 1,
      "display_order": 0
    },
    {
      "product_id": 121,
      "quantity": 2,
      "display_order": 1
    },
    {
      "product_id": 122,
      "quantity": 1,
      "display_order": 2
    }
  ]
}
```

**Required Fields**:
- `name_en` (string)
- `name_ar` (string)
- `total_price` (decimal)
- `products` (array, 1-5 items)

**Products Array Requirements**:
- Minimum 1 product, maximum 5 products
- Each product needs:
  - `product_id` (must exist in database)
  - `quantity` (integer, min 1)
  - `display_order` (integer, for ordering)

**Validation Rules**:
- All product IDs must be valid
- Cannot have duplicate products in one kit
- Must have between 1-5 products
- Total price must be positive

**Success Response** (201):
```json
{
  "id": 8,
  "name_en": "Home Office Essentials",
  "name_ar": "أساسيات المكتب المنزلي",
  "image_url": "",
  "total_price": "499.99",
  "description_en": "Complete setup for working from home",
  "description_ar": "إعداد كامل للعمل من المنزل",
  "is_active": true,
  "created_at": "2026-01-06T14:30:00Z",
  "updated_at": "2026-01-06T14:30:00Z",
  "products": [
    {
      "id": 201,
      "product_id": 120,
      "quantity": 1,
      "display_order": 0,
      "product": { /* full product details */ }
    },
    {
      "id": 202,
      "product_id": 121,
      "quantity": 2,
      "display_order": 1,
      "product": { /* full product details */ }
    },
    {
      "id": 203,
      "product_id": 122,
      "quantity": 1,
      "display_order": 2,
      "product": { /* full product details */ }
    }
  ]
}
```

---

#### 5. Update Product Kit
- **Endpoint**: `PATCH /admin/product-kits/:id`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body** (all fields optional):
```json
{
  "name_en": "Updated Kit Name",
  "total_price": 449.99,
  "is_active": false,
  "products": [
    {
      "product_id": 120,
      "quantity": 2,
      "display_order": 0
    }
  ]
}
```

**Notes**:
- Can update kit details without changing products
- Updating products replaces entire product list
- Partial product updates not supported (full replacement)

---

#### 6. Delete Product Kit
- **Endpoint**: `DELETE /admin/product-kits/:id`
- **Auth**: Admin JWT token required
- **Description**: Permanently deletes product kit, its products association, and kit image from S3

**Success Response** (200):
```json
{
  "id": 8,
  "name_en": "Home Office Essentials",
  "name_ar": "أساسيات المكتب المنزلي",
  "total_price": "499.99"
}
```

---

### **Image Upload Endpoints**

#### 7. Get Presigned URL for Kit Image Upload
- **Endpoint**: `POST /admin/product-kits/:id/image`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "filename": "office-kit-banner.jpg",
  "mime": "image/jpeg"
}
```

**Allowed MIME Types**:
- `image/jpeg`
- `image/png`
- `image/webp`

**Response**:
```json
{
  "uploadUrl": "https://your-s3-bucket.s3.amazonaws.com/product-kits/8/1735123456-office-kit-banner.jpg?X-Amz-Algorithm=...",
  "key": "product-kits/8/1735123456-office-kit-banner.jpg",
  "expiresIn": 300
}
```

---

#### 8. Complete Kit Image Upload
- **Endpoint**: `POST /admin/product-kits/:id/image/complete`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "key": "product-kits/8/1735123456-office-kit-banner.jpg",
  "filename": "office-kit-banner.jpg",
  "mime": "image/jpeg",
  "size": 298456
}
```

**Success Response**:
```json
{
  "id": 8,
  "image_url": "product-kits/8/1735123456-office-kit-banner.jpg",
  "image_filename": "office-kit-banner.jpg",
  "image_mime": "image/jpeg",
  "image_size": 298456,
  "updated_at": "2026-01-06T14:35:00Z"
}
```

---

## 📋 Integration Steps for Frontend Dashboard

### **Phase 1: Display Product Kits List**
1. Create "Product Kits" page in admin dashboard
2. Fetch all product kits on page load (`GET /admin/product-kits`)
3. Display in cards showing:
   - Kit image thumbnail
   - Kit name (EN/AR)
   - Total price with savings badge
   - Number of products included
   - Active status toggle
   - Edit/Delete action buttons
   - List of products in kit (collapsed/expandable)

### **Phase 2: Create New Product Kit**
1. Add "Create Product Kit" button
2. Open multi-step modal/page:

**Step 1: Basic Info**
- Name (English) - required
- Name (Arabic) - required
- Description (English) - optional
- Description (Arabic) - optional
- Total Price - required (with calculator helper)
- Active toggle - default true

**Step 2: Add Products**
- Product search/dropdown with autocomplete
- Add 1-5 products maximum
- For each product:
  - Show product image & name
  - Quantity input (min 1)
  - Display order (drag to reorder)
  - Remove button
- Show running calculation:
  - Sum of individual prices × quantities
  - Your kit price
  - Savings amount & percentage
  - Color code: green if savings, red if loss

**Step 3: Upload Kit Image**
- Image upload area
- Recommended size display
- Preview before upload

3. Submit all data to `POST /admin/product-kits`
4. Then upload image using presigned URL flow
5. Show success and redirect to kits list

### **Phase 3: Calculate Pricing Helper**
1. As admin adds products, automatically calculate:
   - Total individual price: Sum of (product.price × quantity)
   - Suggested bundle price: e.g., 15% off total
   - Savings visualization
2. Allow manual override of total_price
3. Show warning if bundle price > individual total (no savings)

### **Phase 4: Update Product Kit**
1. Add edit button on each kit card
2. Pre-populate form with existing data
3. Allow editing all fields and product list
4. When changing products:
   - Show which products will be removed
   - Show which products will be added
   - Warn if removing products that were ordered
5. Submit to `PATCH /admin/product-kits/:id`

### **Phase 5: Manage Products in Kit**
1. Implement drag-and-drop to reorder products
2. Add/remove products dynamically
3. Update quantities with +/- controls
4. Real-time price calculation
5. Visual product grid within kit card

### **Phase 6: Kit Image Management**
1. Add "Upload/Change Image" button
2. Show current image if exists
3. Use presigned URL upload flow
4. Image recommendations: 800x800px, square
5. Show upload progress

### **Phase 7: Delete Product Kit**
1. Add delete button with confirmation
2. Show warning: "This will delete the kit and its image. Products will remain in catalog."
3. Call `DELETE /admin/product-kits/:id`
4. Remove from list on success

### **Phase 8: Customer-Facing Display**
1. Call `GET /product-kits` on relevant pages (homepage, shop)
2. Display product kits as special cards:
   - Kit image
   - Kit name (user language)
   - Total price prominently
   - Strike-through of individual total
   - "Save X%" badge
   - "Bundle" badge/icon
3. On click, show kit detail modal:
   - Large kit image
   - Description
   - List of included products with thumbnails
   - Quantities clearly shown
   - "Add Kit to Cart" button
   - Option to "View Individual Products"
4. Add to cart functionality:
   - Add all products with specified quantities
   - Track as kit purchase for analytics
   - Apply bundle pricing

---

## 🎨 Usage Scenarios

### **For Admins:**
- Create gift sets (e.g., "Mother's Day Gift Box")
- Bundle complementary products (e.g., "Complete Skincare Routine")
- Starter kits for beginners (e.g., "Yoga Starter Kit")
- Seasonal bundles (e.g., "Back to School Bundle")
- Clear old inventory in attractive packages
- Upsell related products

### **For Customers:**
- Save money on bundles
- Discover product combinations
- Gift shopping made easy
- Get complete solutions
- Try themed collections
- Convenient package deals

---

## 🔧 Technical Considerations

1. **Product Limits**: 1-5 products per kit (enforced)
2. **Stock Validation**: Check if all products have sufficient stock when ordering kit
3. **Price Updates**: Product prices may change but kit total_price remains fixed
4. **Product Deletion**: If a product in kit is deleted, kit becomes invalid
5. **Unique Products**: Same product cannot appear twice in one kit
6. **Quantity Handling**: Each product can have different quantity
7. **Image Storage**: Kit images stored in S3 under `product-kits/{id}/`
8. **Cart Integration**: Kit added as multiple cart items with special marker
9. **Order Tracking**: Track kit purchases separately for analytics

---

## 💡 Best Practices

1. **Kit Pricing Strategy**:
   - Offer 10-25% discount vs individual prices
   - Calculate break-even and profit margins
   - Consider shipping cost savings
   - Use psychological pricing ($99.99 vs $100)

2. **Product Selection**:
   - Choose complementary products
   - Mix high and low margin items
   - Include one "hero" product
   - Ensure all products in stock
   - Avoid mixing incompatible items

3. **Kit Naming**:
   - Use descriptive, benefit-focused names
   - Include use case (e.g., "Summer Beach Kit")
   - Keep names concise
   - Translate accurately to Arabic

4. **Image Design**:
   - Show all products in kit image
   - Use consistent styling
   - Include "Bundle" or "Kit" label
   - Show savings percentage on image
   - Professional product photography

5. **Seasonal Kits**:
   - Create holiday gift sets
   - Back-to-school bundles
   - Seasonal care packages
   - Limited-time themed kits

---

## 🚨 Error Handling

| Error Code | Scenario | User Message |
|------------|----------|--------------|
| 400 | Too many products | "Kit can contain maximum 5 products" |
| 400 | Too few products | "Kit must contain at least 1 product" |
| 400 | Duplicate product | "Cannot add the same product twice to a kit" |
| 404 | Product not found | "Product {id} not found" |
| 400 | Invalid price | "Total price must be greater than 0" |

---

## 📊 Data Flow Summary

```
Admin Creates Kit → Add Products (1-5) → Set Bundle Price → Upload Kit Image
                                                                   ↓
Customer Views Kit → See Savings → Add to Cart → All Products Added with Quantities
                                                                   ↓
Order Processing → Validate Stock for All Products → Fulfill Kit Order
```

---

## 🎯 Display Recommendations

### **Kit Card Design:**
- **Image**: Square (800x800px) showing all products
- **Badge**: "BUNDLE" or "KIT" in corner
- **Savings**: Large percentage off (e.g., "SAVE 20%")
- **Price**: 
  - ~~$629.95~~ (strike-through individual total)
  - **$499.99** (bold, large bundle price)
- **Contents**: "Includes 3 items" below price
- **CTA**: "View Bundle" button

### **Kit Detail Page:**
- Large kit image at top
- Kit name and description
- Price comparison section
- Expandable product list with images
- Individual product prices × quantities
- Clear "What's Included" section
- "Add Bundle to Cart" primary button
- "Or buy products separately" link

### **Homepage Display:**
- Dedicated "Product Kits" or "Bundles" section
- 2-4 featured kits
- Carousel if more than 4
- Prominent savings badges
- "Shop All Bundles" link

---

## 📈 Analytics Suggestions

Track these metrics for product kits:
- Kit conversion rate vs individual products
- Most popular kits
- Average order value with kits
- Kit purchase frequency
- Product combinations that work best
- Seasonal kit performance
- Customer savings perception
- Inventory movement from kits

---

## 🔄 Cart & Order Integration

### **Adding Kit to Cart**:
```json
{
  "items": [
    {
      "product_id": 120,
      "quantity": 1,
      "kit_id": 8,
      "kit_item_id": 201
    },
    {
      "product_id": 121,
      "quantity": 2,
      "kit_id": 8,
      "kit_item_id": 202
    },
    {
      "product_id": 122,
      "quantity": 1,
      "kit_id": 8,
      "kit_item_id": 203
    }
  ],
  "applied_kit_discount": 179.98
}
```

### **Order Line Items**:
- Mark items as part of kit
- Apply bundle pricing proportionally
- Track kit sales separately
- Show kit name in order details
