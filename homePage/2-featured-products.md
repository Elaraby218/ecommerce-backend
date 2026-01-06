# Featured Products - Homepage Module

## 📌 Overview
The Featured Products module allows admins to showcase **exactly 8 products** on the homepage in a specific order. This highlights the most important, popular, or promotional products to customers.

---

## 🎯 Purpose
- Display exactly 8 featured products on the homepage
- Control the display order (1-8)
- Promote specific products strategically
- Drive sales through prominent product placement

---

## 📊 Database Schema

```prisma
model FeaturedProduct {
  id            Int      @id @default(autoincrement())
  product_id    Int      @unique
  display_order Int      @unique // Must be 1-8
  created_at    DateTime @default(now())
  updated_at    DateTime @updatedAt
  
  product Product @relation(fields: [product_id], references: [id])
}
```

### Constraints:
- **Maximum**: Exactly 8 featured products
- **Unique product_id**: Each product can only be featured once
- **Unique display_order**: Each position (1-8) can only be used once

---

## 🔌 API Endpoints

### **Public Endpoints**

#### 1. Get All Featured Products
- **Endpoint**: `GET /featured-products`
- **Auth**: Not required
- **Description**: Returns exactly 8 featured products ordered by display_order
- **Includes**: Full product details with presigned image URLs

**Response Example**:
```json
[
  {
    "id": 1,
    "product_id": 125,
    "display_order": 1,
    "created_at": "2026-01-05T10:00:00Z",
    "updated_at": "2026-01-05T10:00:00Z",
    "product": {
      "id": 125,
      "name_en": "Wireless Headphones Pro",
      "name_ar": "سماعات رأس لاسلكية برو",
      "slug": "wireless-headphones-pro",
      "description_en": "Premium noise-cancelling wireless headphones",
      "description_ar": "سماعات لاسلكية ممتازة بخاصية إلغاء الضوضاء",
      "price": "299.99",
      "discount_price": "249.99",
      "stock": 50,
      "sku": "WHP-PRO-001",
      "category_id": 10,
      "brand_id": 5,
      "is_available": true,
      "created_at": "2026-01-01T08:00:00Z",
      "images": [
        {
          "id": 501,
          "image_url": "https://presigned-s3-url.com/product-image1.jpg",
          "display_order": 0
        },
        {
          "id": 502,
          "image_url": "https://presigned-s3-url.com/product-image2.jpg",
          "display_order": 1
        }
      ],
      "category": {
        "id": 10,
        "name_en": "Electronics",
        "name_ar": "إلكترونيات"
      }
    }
  },
  {
    "id": 2,
    "product_id": 87,
    "display_order": 2,
    "created_at": "2026-01-05T10:05:00Z",
    "updated_at": "2026-01-05T10:05:00Z",
    "product": {
      "id": 87,
      "name_en": "Smart Watch Ultra",
      "name_ar": "ساعة ذكية ألترا",
      "slug": "smart-watch-ultra",
      "price": "399.99",
      "discount_price": null,
      "stock": 30,
      "is_available": true,
      "images": [
        {
          "id": 320,
          "image_url": "https://presigned-s3-url.com/smartwatch.jpg",
          "display_order": 0
        }
      ]
    }
  }
  // ... 6 more products
]
```

#### 2. Get Featured Product by ID
- **Endpoint**: `GET /featured-products/:id`
- **Auth**: Not required
- **Description**: Returns a specific featured product with full product details

---

### **Admin Endpoints**

#### 3. Get All Featured Products (Admin)
- **Endpoint**: `GET /admin/featured-products`
- **Auth**: Admin JWT token required
- **Description**: Returns all featured products with complete details

**Response**: Same structure as public endpoint with full product information.

---

#### 4. Get Available Slots
- **Endpoint**: `GET /admin/featured-products/slots/available`
- **Auth**: Admin JWT token required
- **Description**: Returns which display_order positions (1-8) are currently available

**Response Example**:
```json
{
  "availableSlots": [4, 6, 7],
  "takenSlots": [1, 2, 3, 5, 8],
  "totalSlots": 8,
  "remainingSlots": 3
}
```

---

#### 5. Create Featured Product
- **Endpoint**: `POST /admin/featured-products`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "product_id": 145,
  "display_order": 4
}
```

**Validation Rules**:
- `product_id`: Must be a valid existing product ID
- `display_order`: Must be between 1-8 and not already taken
- Product cannot already be featured
- Cannot exceed 8 total featured products

**Success Response** (201):
```json
{
  "id": 9,
  "product_id": 145,
  "display_order": 4,
  "created_at": "2026-01-06T14:30:00Z",
  "updated_at": "2026-01-06T14:30:00Z",
  "product": {
    "id": 145,
    "name_en": "Gaming Laptop",
    "name_ar": "لابتوب للألعاب",
    "price": "1299.99",
    "stock": 15,
    "is_available": true,
    "images": [...]
  }
}
```

**Error Responses**:
- `404`: Product not found
- `409`: Display order already taken OR product already featured
- `400`: Maximum of 8 featured products reached

---

#### 6. Update Featured Product
- **Endpoint**: `PATCH /admin/featured-products/:id`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body** (all fields optional):
```json
{
  "product_id": 150,
  "display_order": 3
}
```

**Notes**:
- Can change which product is featured
- Can reorder the display position
- Subject to same validation rules as create

---

#### 7. Delete Featured Product
- **Endpoint**: `DELETE /admin/featured-products/:id`
- **Auth**: Admin JWT token required
- **Description**: Removes a product from featured list

**Success Response** (200):
```json
{
  "id": 9,
  "product_id": 145,
  "display_order": 4,
  "created_at": "2026-01-06T14:30:00Z",
  "updated_at": "2026-01-06T14:30:00Z"
}
```

---

## 📋 Integration Steps for Frontend Dashboard

### **Phase 1: Display Featured Products List**
1. Create "Featured Products" page in admin dashboard
2. Fetch all featured products on page load (`GET /admin/featured-products`)
3. Display in a grid/list showing:
   - Display Order (1-8)
   - Product Image thumbnail
   - Product Name (EN/AR)
   - Price & Discount Price
   - Stock level
   - Availability status
   - Edit/Delete action buttons

### **Phase 2: Add New Featured Product**
1. Check available slots first (`GET /admin/featured-products/slots/available`)
2. If slots available, show "Add Featured Product" button
3. If no slots available (all 8 taken), disable button with tooltip
4. On click, open modal with:
   - Product search/dropdown (with autocomplete from `/admin/products`)
   - Display order dropdown (show only available slots)
   - Product preview (image, name, price)
5. Submit to `POST /admin/featured-products`
6. Show success/error message
7. Refresh list

### **Phase 3: Reorder Featured Products**
1. Implement drag-and-drop functionality (8 slots)
2. On reorder, call `PATCH /admin/featured-products/:id` for affected items
3. Update display_order values sequentially
4. Show loading state during updates
5. Provide visual feedback for dragging

### **Phase 4: Remove Featured Product**
1. Add delete button with confirmation dialog
2. Call `DELETE /admin/featured-products/:id`
3. Refresh list after successful deletion
4. Update available slots indicator

### **Phase 5: Quick Actions**
1. Add "View Product Details" button → Opens product edit page
2. Add stock level indicator with color coding
3. Show discount badge if discount_price exists
4. Display "Out of Stock" warning

### **Phase 6: Customer-Facing Homepage**
1. Call `GET /featured-products` on homepage load
2. Display exactly 8 products in a featured section
3. Show product card with:
   - Product image (first image from array)
   - Product name (based on user language)
   - Current price (show discount if available)
   - "Add to Cart" button
   - Quick view option
4. Implement responsive grid (4 columns desktop, 2 mobile)
5. Make products clickable → Link to `/products/{slug}`

---

## 🎨 Usage Scenarios

### **For Admins:**
- Promote new arrivals
- Highlight best-sellers
- Feature discounted items
- Support marketing campaigns
- Seasonal product showcases
- Clear slow-moving inventory

### **For Customers:**
- Discover trending products
- Quick access to popular items
- Find deals and promotions
- Personalized shopping experience
- Simplified product discovery

---

## 🔧 Technical Considerations

1. **Exactly 8 Products**: System enforces this limit strictly
2. **Product Availability**: Can feature unavailable products, but frontend should indicate status
3. **Image URLs**: Product images use presigned S3 URLs (expire in 1 hour)
4. **Ordering**: Display order must be unique and between 1-8
5. **Cascading Delete**: If a product is deleted, its featured entry is also removed
6. **Stock Levels**: Featured products still respect inventory rules
7. **Price Updates**: Product price changes reflect immediately (no caching)
8. **Conflict Prevention**: Cannot feature the same product twice

---

## 💡 Best Practices

1. **Product Selection Strategy**:
   - Mix different categories for variety
   - Include both high-margin and popular items
   - Feature products with good stock levels
   - Highlight time-sensitive promotions

2. **Regular Updates**: Refresh featured products:
   - Weekly or bi-weekly
   - When launching new products
   - For seasonal campaigns
   - Based on sales performance

3. **Visual Consistency**: 
   - Ensure all product images are high-quality
   - Use consistent image dimensions
   - Show products from appealing angles

4. **Stock Management**:
   - Monitor stock levels of featured products
   - Replace out-of-stock items quickly
   - Consider featuring products with healthy inventory

5. **Performance Tracking**:
   - Monitor click-through rates per position
   - Track conversion rates
   - A/B test different product placements
   - Analyze sales impact

---

## 🚨 Error Handling

| Error Code | Scenario | User Message |
|------------|----------|--------------|
| 400 | Maximum reached | "Cannot add more than 8 featured products" |
| 404 | Product not found | "The selected product does not exist" |
| 409 | Display order taken | "Position {order} is already occupied" |
| 409 | Product already featured | "This product is already featured" |

---

## 📊 Data Flow Summary

```
Admin Dashboard → Create/Update Featured Product → Validation → Save to Database
                                                                       ↓
Customer Homepage → Fetch Featured Products → Add Presigned Image URLs → Display with Actions
```

---

## 🎯 Display Recommendations

### **Homepage Layout Suggestions:**
- **Desktop**: 4x2 grid (8 products)
- **Tablet**: 2x4 grid
- **Mobile**: 1x8 vertical scroll or 2x4 grid

### **Product Card Elements:**
- Product image (primary)
- Product name
- Current price (with strikethrough if discounted)
- Discount badge (if applicable)
- "Add to Cart" button
- Wishlist icon
- Quick view button

---

## 🔄 Synchronization Notes

- Featured products update in real-time
- No caching on public endpoint for accurate stock/price
- Admin view shows complete product state
- Image URLs refresh on each request
- Product changes reflect immediately (name, price, availability)
