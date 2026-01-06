# Category Banners - Homepage Module

## 📌 Overview
The Category Banners module allows admins to create custom promotional banners for specific categories. Display attractive category-specific banners to enhance category pages and drive engagement.

---

## 🎯 Purpose
- Create custom banners for category pages
- Promote category-specific sales/collections
- Enhance visual appeal of category pages
- Support bilingual banner titles
- One banner per category
- Control banner visibility independently

---

## 📊 Database Schema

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
  
  // Image metadata
  image_mime     String?
  image_filename String?
  image_size     Int?
  
  // Relations
  category    Category @relation(fields: [category_id], references: [id], onDelete: Cascade)
}
```

### Field Details:
- **category_id**: Unique - one banner per category
- **image_url**: S3 key for category banner image
- **title_en/ar**: Optional overlay text for banner
- **is_visible**: Controls if banner appears on category page
- **Cascade Delete**: Deleting category removes its banner

---

## 🔌 API Endpoints

### **Public Endpoints**

#### 1. Get All Visible Category Banners
- **Endpoint**: `GET /category-banners`
- **Auth**: Not required
- **Description**: Returns all category banners where `is_visible=true`

**Response Example**:
```json
[
  {
    "id": 1,
    "category_id": 10,
    "image_url": "https://presigned-s3-url.com/electronics-banner.jpg",
    "title_en": "Electronics Sale - Up to 40% Off",
    "title_ar": "تخفيضات الإلكترونيات - حتى 40٪",
    "is_visible": true,
    "created_at": "2026-01-05T10:00:00Z",
    "updated_at": "2026-01-05T10:00:00Z",
    "image_mime": "image/jpeg",
    "image_filename": "electronics-sale-banner.jpg",
    "image_size": 456789,
    "category": {
      "id": 10,
      "name_en": "Electronics",
      "name_ar": "إلكترونيات",
      "slug": "electronics",
      "status": "VISIBLE"
    }
  },
  {
    "id": 2,
    "category_id": 15,
    "image_url": "https://presigned-s3-url.com/fashion-banner.jpg",
    "title_en": null,
    "title_ar": null,
    "is_visible": true,
    "created_at": "2026-01-05T11:00:00Z",
    "updated_at": "2026-01-05T11:00:00Z",
    "image_mime": "image/webp",
    "image_filename": "fashion-banner.webp",
    "image_size": 324567,
    "category": {
      "id": 15,
      "name_en": "Fashion",
      "name_ar": "أزياء",
      "slug": "fashion",
      "status": "VISIBLE"
    }
  }
]
```

#### 2. Get Category Banner by ID
- **Endpoint**: `GET /category-banners/:id`
- **Auth**: Not required
- **Description**: Returns a specific category banner

---

#### 3. Get Banner by Category ID
- **Endpoint**: `GET /category-banners/category/:categoryId`
- **Auth**: Not required
- **Description**: Returns banner for a specific category (useful when viewing category page)

**Response Example**:
```json
{
  "id": 1,
  "category_id": 10,
  "image_url": "https://presigned-s3-url.com/electronics-banner.jpg",
  "title_en": "Electronics Sale - Up to 40% Off",
  "title_ar": "تخفيضات الإلكترونيات - حتى 40٪",
  "is_visible": true,
  "category": {
    "id": 10,
    "name_en": "Electronics",
    "name_ar": "إلكترونيات",
    "slug": "electronics"
  }
}
```

**Use Case**: Call this when rendering `/categories/electronics` page to get its banner

---

### **Admin Endpoints**

#### 4. Get All Category Banners (Admin)
- **Endpoint**: `GET /admin/category-banners`
- **Auth**: Admin JWT token required
- **Description**: Returns all category banners including hidden ones

**Response**: Same structure as public endpoint but includes all banners regardless of is_visible status.

---

#### 5. Create Category Banner
- **Endpoint**: `POST /admin/category-banners`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "category_id": 25,
  "title_en": "Summer Home & Garden Sale",
  "title_ar": "تخفيضات المنزل والحديقة الصيفية",
  "is_visible": true
}
```

**Required Fields**:
- `category_id` (integer, must be valid existing category)

**Optional Fields**:
- `title_en` (string)
- `title_ar` (string)
- `is_visible` (boolean, default: true)

**Validation**:
- Category must exist
- Category cannot already have a banner (unique constraint)

**Notes**:
- Initially created without image (must upload separately)
- One banner per category maximum

**Success Response** (201):
```json
{
  "id": 8,
  "category_id": 25,
  "image_url": "",
  "title_en": "Summer Home & Garden Sale",
  "title_ar": "تخفيضات المنزل والحديقة الصيفية",
  "is_visible": true,
  "created_at": "2026-01-06T14:30:00Z",
  "updated_at": "2026-01-06T14:30:00Z",
  "image_mime": null,
  "image_filename": null,
  "image_size": null,
  "category": {
    "id": 25,
    "name_en": "Home & Garden",
    "name_ar": "المنزل والحديقة",
    "slug": "home-garden"
  }
}
```

**Error Responses**:
- `404`: Category not found
- `409`: Category already has a banner

---

#### 6. Update Category Banner
- **Endpoint**: `PATCH /admin/category-banners/:id`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body** (all fields optional):
```json
{
  "title_en": "Updated Banner Title",
  "title_ar": "عنوان اللافتة المحدث",
  "is_visible": false
}
```

**Notes**:
- Cannot change category_id (create new banner instead)
- Update text and visibility only

---

#### 7. Delete Category Banner
- **Endpoint**: `DELETE /admin/category-banners/:id`
- **Auth**: Admin JWT token required
- **Description**: Permanently deletes category banner and its image from S3

**Success Response** (200):
```json
{
  "id": 8,
  "category_id": 25,
  "title_en": "Summer Home & Garden Sale",
  "is_visible": true
}
```

**Note**: This does NOT delete the category itself, only the banner.

---

### **Image Upload Endpoints**

#### 8. Get Presigned URL for Banner Upload
- **Endpoint**: `POST /admin/category-banners/:id/image`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "filename": "electronics-sale-banner.jpg",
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
  "uploadUrl": "https://your-s3-bucket.s3.amazonaws.com/category-banners/8/1735123456-electronics-sale-banner.jpg?X-Amz-Algorithm=...",
  "key": "category-banners/8/1735123456-electronics-sale-banner.jpg",
  "expiresIn": 300
}
```

---

#### 9. Complete Banner Upload
- **Endpoint**: `POST /admin/category-banners/:id/image/complete`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "key": "category-banners/8/1735123456-electronics-sale-banner.jpg",
  "filename": "electronics-sale-banner.jpg",
  "mime": "image/jpeg",
  "size": 456789
}
```

**Success Response**:
```json
{
  "id": 8,
  "image_url": "category-banners/8/1735123456-electronics-sale-banner.jpg",
  "image_filename": "electronics-sale-banner.jpg",
  "image_mime": "image/jpeg",
  "image_size": 456789,
  "updated_at": "2026-01-06T14:35:00Z"
}
```

---

## 📋 Integration Steps for Frontend Dashboard

### **Phase 1: Display Category Banners List**
1. Create "Category Banners" page in admin dashboard
2. Fetch all category banners on page load (`GET /admin/category-banners`)
3. Display in cards/table showing:
   - Banner image thumbnail
   - Category name (EN/AR)
   - Banner title (EN/AR) if present
   - Visibility toggle
   - Edit/Delete action buttons
   - Category status indicator
4. Group by category or show all together

### **Phase 2: Create New Category Banner**
1. Add "Create Category Banner" button
2. Open modal/form:
   - **Category Selection** - dropdown/search of categories
     - Only show categories without existing banners
     - If all categories have banners, show message
   - **Banner Title (English)** - text input (optional)
   - **Banner Title (Arabic)** - text input (optional, RTL)
   - **Visible** - toggle switch (default: true)
3. Submit to `POST /admin/category-banners`
4. After creation, prompt for banner image upload immediately

### **Phase 3: Banner Image Upload**
1. Add "Upload Banner Image" button (prominent)
2. Recommend banner dimensions: **1920x400px** or **16:4 aspect ratio**
3. On file selection:
   - Validate file type (JPEG, PNG, WebP)
   - Show preview with title overlay
   - Call `POST /admin/category-banners/:id/image`
   - Upload to S3 (PUT request)
   - Call `POST /admin/category-banners/:id/image/complete`
4. Update card with new banner image
5. Show upload progress bar

### **Phase 4: Update Category Banner**
1. Add edit button on each banner card
2. Pre-populate form with existing data
3. Allow editing:
   - Banner titles (EN/AR)
   - Visibility toggle
   - Cannot change category (create new banner instead)
4. Submit to `PATCH /admin/category-banners/:id`

### **Phase 5: Manage Visibility**
1. Add quick toggle switch for is_visible
2. Call `PATCH /admin/category-banners/:id` with visibility value
3. Update UI immediately
4. Show visual indicator (opacity or badge)

### **Phase 6: Delete Category Banner**
1. Add delete button with confirmation
2. Warn: "This will delete the banner and its image. The category will remain."
3. Call `DELETE /admin/category-banners/:id`
4. Remove from list on success

### **Phase 7: Preview Banner**
1. Add "Preview" button to see how banner looks on category page
2. Open modal showing full-width banner with overlay text
3. Test both English and Arabic versions

### **Phase 8: Bulk Operations**
1. Show which categories have no banners
2. "Create Banners" wizard for multiple categories
3. Batch visibility toggle
4. Filter by visibility status

### **Phase 9: Customer-Facing Category Page**
1. When loading category page (e.g., `/categories/electronics`):
   - Call `GET /category-banners/category/{categoryId}`
   - If banner exists and is_visible=true, display at top of page
2. Banner display:
   - Full-width banner below navigation
   - Banner image as background
   - Title text overlay (if provided)
   - Responsive height (400px desktop, 200px mobile)
3. Banner text overlay:
   - Semi-transparent dark background
   - White text centered or left-aligned
   - Larger font size (36-48px)
   - Support RTL for Arabic
4. No banner scenario:
   - Simply don't show banner section
   - Use default category layout

---

## 🎨 Usage Scenarios

### **For Admins:**
- Create seasonal category promotions
- Highlight category sales
- Brand category pages visually
- Test different messaging per category
- Drive traffic to specific categories
- Improve category page aesthetics

### **For Customers:**
- Immediate visual context for category
- See category-specific promotions
- Understand category value proposition
- Enhanced shopping experience
- Clear promotional messaging

---

## 🔧 Technical Considerations

1. **One Banner Per Category**: Unique constraint enforced
2. **Category Deletion**: Cascade delete removes banner automatically
3. **Image Dimensions**: Recommend 1920x400px for desktop
4. **Presigned URLs**: Banner images expire in 1 hour
5. **Optional Titles**: Banners work with or without text overlay
6. **Visibility Control**: Can hide banner without deleting
7. **S3 Storage**: Images stored under `category-banners/{id}/`
8. **RTL Support**: Arabic titles require right-to-left layout

---

## 💡 Best Practices

1. **Banner Design**:
   - Use high-quality category-relevant images
   - Maintain consistent style across all category banners
   - Ensure text readability on image background
   - Use brand colors and fonts
   - Keep text concise (< 10 words)

2. **Image Guidelines**:
   - Dimensions: 1920x400px (desktop)
   - File size: < 500KB (WebP preferred)
   - Format: WebP > JPEG > PNG
   - Optimize for web
   - Mobile-responsive versions

3. **Text Overlay**:
   - Use only when adding value
   - Don't repeat category name (already shown)
   - Focus on promotions or key messages
   - Test readability on different screens
   - Consider removing text on mobile

4. **When to Use Category Banners**:
   - Main/parent categories (not all subcategories)
   - Categories with active promotions
   - High-traffic categories
   - Seasonal category updates
   - New category launches

5. **Update Frequency**:
   - Refresh seasonally (4x/year minimum)
   - Update for sales/promotions
   - Test different designs
   - Remove outdated promotional text
   - Keep images current

---

## 🚨 Error Handling

| Error Code | Scenario | User Message |
|------------|----------|--------------|
| 404 | Category not found | "Category does not exist" |
| 404 | Banner not found | "Category banner not found" |
| 409 | Category has banner | "This category already has a banner" |
| 400 | Invalid image type | "Only JPEG, PNG, and WebP images are allowed" |

---

## 📊 Data Flow Summary

```
Admin Creates Category Banner → Upload Banner Image → Set Title & Visibility
                                                                ↓
Customer Views Category Page → Fetch Category Banner → Display at Top of Page
```

---

## 🎯 Display Recommendations

### **Category Page Layout:**
```
┌─────────────────────────────────────┐
│         Navigation Menu             │
├─────────────────────────────────────┤
│                                     │
│   [ CATEGORY BANNER - FULL WIDTH ] │
│   Title overlay on image            │
│                                     │
├─────────────────────────────────────┤
│  Category Name | Filters | Sort     │
├─────────────────────────────────────┤
│  [Product Grid]                     │
│                                     │
```

### **Banner Styling:**
- **Desktop**: Full width (1920px), Height 400px
- **Tablet**: Full width, Height 300px
- **Mobile**: Full width, Height 200px
- **Background**: Cover image, centered
- **Overlay**: rgba(0,0,0,0.4) for text readability
- **Text**: Centered or left-aligned, white color

### **Text Overlay CSS:**
```css
.category-banner {
  width: 100%;
  height: 400px;
  background-size: cover;
  background-position: center;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.category-banner-overlay {
  background: rgba(0, 0, 0, 0.4);
  padding: 40px;
  border-radius: 8px;
}

.category-banner-title {
  font-size: 48px;
  font-weight: bold;
  color: white;
  text-align: center;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
}

@media (max-width: 768px) {
  .category-banner {
    height: 200px;
  }
  .category-banner-title {
    font-size: 24px;
  }
}
```

---

## 🔄 Integration with Category System

### **When Fetching Category Page Data:**
```javascript
// Fetch category details and banner together
const categoryId = 10;

const [category, banner] = await Promise.all([
  fetch(`/api/categories/${categoryId}`),
  fetch(`/api/category-banners/category/${categoryId}`)
]);

// Render page
if (banner && banner.is_visible) {
  renderCategoryBanner(banner);
}
renderCategoryProducts(category);
```

### **Category Page Components:**
1. Category Banner (if exists)
2. Category Name & Description
3. Breadcrumbs
4. Filter Sidebar
5. Product Grid
6. Pagination

---

## 📈 Analytics Suggestions

Track these metrics for category banners:
- View rate (how many see banner vs. total category visits)
- Click-through rate (if banner is clickable)
- Time on category page with vs. without banner
- Conversion rate by category with banner
- A/B test different banner designs
- Banner upload completion rate (admin)
- Categories without banners

---

## 🎨 Design Variations

### **Banner Types:**

1. **Promotional Banner**:
   - Bold sale message
   - Discount percentage
   - "Shop Now" CTA button
   - Bright colors

2. **Seasonal Banner**:
   - Seasonal imagery
   - Thematic colors
   - Seasonal messaging
   - Limited time indicator

3. **Brand Banner**:
   - Category branding
   - Lifestyle imagery
   - Aspirational messaging
   - Minimalist design

4. **Image-Only Banner**:
   - No text overlay
   - Pure visual appeal
   - Category representative image
   - Clean and simple

---

## 🌐 Multi-Language Considerations

1. **Text Direction**:
   - English: LTR (Left-to-Right)
   - Arabic: RTL (Right-to-Left)

2. **Font Selection**:
   - Arabic-compatible fonts
   - Proper kerning and ligatures
   - Consistent weight across languages

3. **Banner Design**:
   - Design works for both languages
   - Text placement flexible
   - Consider longer Arabic text
   - Test both versions before publishing

---

## 🔒 Best Practices for Production

1. **Performance**:
   - Lazy load banners below fold
   - Use WebP with JPEG fallback
   - Implement CDN caching
   - Responsive image sizes

2. **SEO**:
   - Add alt text to banner images
   - Include category keywords in titles
   - Proper heading hierarchy
   - Schema markup for category pages

3. **Accessibility**:
   - Ensure text contrast ratio (4.5:1 minimum)
   - Provide alt text for images
   - Keyboard navigation support
   - Screen reader compatibility

4. **Testing**:
   - Test on different devices
   - Check text readability
   - Verify image loading
   - Test with/without banners
   - Verify both languages
