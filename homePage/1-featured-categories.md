# Featured Categories - Homepage Module

## 📌 Overview
The Featured Categories module allows admins to showcase **exactly 5 categories** on the homepage in a specific order. This helps highlight the most important product categories to customers.

---

## 🎯 Purpose
- Display exactly 5 featured categories on the homepage
- Control the display order (1-5)
- Show only visible categories to customers
- Link customers directly to category pages

---

## 📊 Database Schema

```prisma
model FeaturedCategory {
  id            Int      @id @default(autoincrement())
  category_id   Int      @unique
  display_order Int      @unique // Must be 1-5
  created_at    DateTime @default(now())
  updated_at    DateTime @updatedAt
  
  category Category @relation(fields: [category_id], references: [id])
}
```

### Constraints:
- **Maximum**: Exactly 5 featured categories
- **Unique category_id**: Each category can only be featured once
- **Unique display_order**: Each position (1-5) can only be used once

---

## 🔌 API Endpoints

### **Public Endpoints**

#### 1. Get All Featured Categories
- **Endpoint**: `GET /featured-categories`
- **Auth**: Not required
- **Description**: Returns exactly 5 featured categories ordered by display_order
- **Filters**: Only returns categories with `status = 'VISIBLE'`

**Response Example**:
```json
[
  {
    "id": 1,
    "category_id": 10,
    "display_order": 1,
    "created_at": "2026-01-05T10:00:00Z",
    "updated_at": "2026-01-05T10:00:00Z",
    "category": {
      "id": 10,
      "name_en": "Electronics",
      "name_ar": "إلكترونيات",
      "slug": "electronics",
      "description_en": "Latest electronic devices",
      "description_ar": "أحدث الأجهزة الإلكترونية",
      "status": "VISIBLE",
      "image_url": "https://presigned-s3-url.com/category-image.jpg",
      "parent_id": null,
      "created_at": "2026-01-01T08:00:00Z"
    }
  },
  {
    "id": 2,
    "category_id": 15,
    "display_order": 2,
    "created_at": "2026-01-05T10:05:00Z",
    "updated_at": "2026-01-05T10:05:00Z",
    "category": {
      "id": 15,
      "name_en": "Fashion",
      "name_ar": "أزياء",
      "slug": "fashion",
      "description_en": "Trendy fashion items",
      "description_ar": "أزياء عصرية",
      "status": "VISIBLE",
      "image_url": "https://presigned-s3-url.com/fashion.jpg",
      "parent_id": null,
      "created_at": "2026-01-02T09:00:00Z"
    }
  }
  // ... 3 more categories
]
```

#### 2. Get Featured Category by ID
- **Endpoint**: `GET /featured-categories/:id`
- **Auth**: Not required
- **Description**: Returns a specific featured category with full category details

---

### **Admin Endpoints**

#### 3. Get All Featured Categories (Admin)
- **Endpoint**: `GET /admin/featured-categories`
- **Auth**: Admin JWT token required
- **Description**: Returns all featured categories (including non-visible categories)

**Response**: Same structure as public endpoint but includes all categories regardless of visibility status.

---

#### 4. Get Available Slots
- **Endpoint**: `GET /admin/featured-categories/slots/available`
- **Auth**: Admin JWT token required
- **Description**: Returns which display_order positions (1-5) are currently available

**Response Example**:
```json
{
  "availableSlots": [3, 5],
  "takenSlots": [1, 2, 4],
  "totalSlots": 5,
  "remainingSlots": 2
}
```

---

#### 5. Create Featured Category
- **Endpoint**: `POST /admin/featured-categories`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "category_id": 25,
  "display_order": 3
}
```

**Validation Rules**:
- `category_id`: Must be a valid existing category ID
- `display_order`: Must be between 1-5 and not already taken
- Category cannot already be featured
- Cannot exceed 5 total featured categories

**Success Response** (201):
```json
{
  "id": 5,
  "category_id": 25,
  "display_order": 3,
  "created_at": "2026-01-06T14:30:00Z",
  "updated_at": "2026-01-06T14:30:00Z",
  "category": {
    "id": 25,
    "name_en": "Home & Garden",
    "name_ar": "المنزل والحديقة",
    "slug": "home-garden",
    "status": "VISIBLE",
    "image_url": "https://presigned-s3-url.com/home-garden.jpg"
  }
}
```

**Error Responses**:
- `404`: Category not found
- `409`: Display order already taken OR category already featured
- `400`: Maximum of 5 featured categories reached

---

#### 6. Update Featured Category
- **Endpoint**: `PATCH /admin/featured-categories/:id`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body** (all fields optional):
```json
{
  "category_id": 30,
  "display_order": 2
}
```

**Notes**:
- Can change which category is featured
- Can reorder the display position
- Subject to same validation rules as create

---

#### 7. Delete Featured Category
- **Endpoint**: `DELETE /admin/featured-categories/:id`
- **Auth**: Admin JWT token required
- **Description**: Removes a category from featured list

**Success Response** (200):
```json
{
  "id": 5,
  "category_id": 25,
  "display_order": 3,
  "created_at": "2026-01-06T14:30:00Z",
  "updated_at": "2026-01-06T14:30:00Z"
}
```

---

## 📋 Integration Steps for Frontend Dashboard

### **Phase 1: Display Featured Categories List**
1. Create "Featured Categories" page in admin dashboard
2. Fetch all featured categories on page load (`GET /admin/featured-categories`)
3. Display in a grid/list showing:
   - Display Order (1-5)
   - Category Name (EN/AR)
   - Category Image thumbnail
   - Category Status badge
   - Edit/Delete action buttons

### **Phase 2: Add New Featured Category**
1. Check available slots first (`GET /admin/featured-categories/slots/available`)
2. If slots available, show "Add Featured Category" button
3. If no slots available (all 5 taken), disable button with tooltip
4. On click, open modal with:
   - Category dropdown/search (fetch from `/admin/categories`)
   - Display order dropdown (show only available slots)
5. Submit to `POST /admin/featured-categories`
6. Show success/error message
7. Refresh list

### **Phase 3: Reorder Featured Categories**
1. Implement drag-and-drop functionality
2. On reorder, call `PATCH /admin/featured-categories/:id` for affected items
3. Update display_order values sequentially
4. Show loading state during updates

### **Phase 4: Remove Featured Category**
1. Add delete button with confirmation dialog
2. Call `DELETE /admin/featured-categories/:id`
3. Refresh list after successful deletion
4. Update available slots indicator

### **Phase 5: Customer-Facing Homepage**
1. Call `GET /featured-categories` on homepage load
2. Display exactly 5 categories in a prominent section
3. Show category image, name (based on user language)
4. Make categories clickable → Link to `/categories/{slug}`
5. Implement responsive grid (5 columns desktop, 2-3 mobile)

---

## 🎨 Usage Scenarios

### **For Admins:**
- Promote seasonal categories (e.g., "Summer Collection", "Back to School")
- Highlight best-selling categories
- Strategic category placement based on business goals
- Quick category updates for campaigns

### **For Customers:**
- Quick navigation to popular categories
- Discover product ranges
- Visual browsing experience
- Easy access to main shopping areas

---

## 🔧 Technical Considerations

1. **Exactly 5 Categories**: System enforces this limit strictly
2. **Category Visibility**: Only visible categories appear on public endpoint
3. **Image URLs**: Category images use presigned S3 URLs (expire in 1 hour)
4. **Ordering**: Display order must be unique and between 1-5
5. **Cascading Delete**: If a category is deleted, its featured entry is also removed
6. **Conflict Prevention**: Cannot feature the same category twice
7. **Validation**: All operations validate category existence and slot availability

---

## 💡 Best Practices

1. **Keep Categories Relevant**: Update featured categories regularly based on:
   - Seasonal trends
   - Sales data
   - Marketing campaigns
   - Inventory levels

2. **Test Visibility**: Always check public view after changes

3. **Balance Content**: Mix different category types for variety

4. **Monitor Performance**: Track click-through rates for each position

5. **Image Quality**: Ensure category images are high-quality and consistent

---

## 🚨 Error Handling

| Error Code | Scenario | User Message |
|------------|----------|--------------|
| 400 | Maximum reached | "Cannot add more than 5 featured categories" |
| 404 | Category not found | "The selected category does not exist" |
| 409 | Display order taken | "Position {order} is already occupied" |
| 409 | Category already featured | "This category is already featured" |

---

## 📊 Data Flow Summary

```
Admin Dashboard → Create/Update Featured Category → Validation → Save to Database
                                                                       ↓
Customer Homepage → Fetch Featured Categories → Filter Visible → Add Presigned URLs → Display
```
