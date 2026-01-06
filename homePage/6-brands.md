# Brands - Homepage Module

## 📌 Overview
The Brands module allows admins to showcase brand logos on the homepage. Display trusted brands to build credibility and allow customers to shop by their favorite brands.

---

## 🎯 Purpose
- Showcase partner/featured brands
- Build trust and credibility
- Enable brand-based navigation
- Promote brand partnerships
- Create brand awareness
- Link to brand-specific product collections

---

## 📊 Database Schema

```prisma
model Brand {
  id            Int      @id @default(autoincrement())
  brand_name    String
  image_url     String
  website_url   String?
  is_visible    Boolean  @default(true)
  display_order Int      @default(0)
  created_at    DateTime @default(now())
  updated_at    DateTime @updatedAt
  
  // Image metadata
  image_mime     String?
  image_filename String?
  image_size     Int?
}
```

### Field Details:
- **brand_name**: Official brand name (e.g., "Nike", "Samsung")
- **image_url**: S3 key for brand logo image
- **website_url**: Optional link to brand's official website
- **is_visible**: Controls if brand appears on homepage
- **display_order**: Controls sorting order (lower numbers first)

---

## 🔌 API Endpoints

### **Public Endpoints**

#### 1. Get All Visible Brands
- **Endpoint**: `GET /brands`
- **Auth**: Not required
- **Description**: Returns all brands where `is_visible=true`, ordered by display_order

**Response Example**:
```json
[
  {
    "id": 1,
    "brand_name": "Nike",
    "image_url": "https://presigned-s3-url.com/nike-logo.png",
    "website_url": "https://www.nike.com",
    "is_visible": true,
    "display_order": 0,
    "created_at": "2026-01-05T10:00:00Z",
    "updated_at": "2026-01-05T10:00:00Z",
    "image_mime": "image/png",
    "image_filename": "nike-logo.png",
    "image_size": 24567
  },
  {
    "id": 2,
    "brand_name": "Samsung",
    "image_url": "https://presigned-s3-url.com/samsung-logo.png",
    "website_url": "https://www.samsung.com",
    "is_visible": true,
    "display_order": 1,
    "created_at": "2026-01-05T10:05:00Z",
    "updated_at": "2026-01-05T10:05:00Z",
    "image_mime": "image/png",
    "image_filename": "samsung-logo.png",
    "image_size": 18234
  },
  {
    "id": 3,
    "brand_name": "Apple",
    "image_url": "https://presigned-s3-url.com/apple-logo.svg",
    "website_url": null,
    "is_visible": true,
    "display_order": 2,
    "created_at": "2026-01-05T10:10:00Z",
    "updated_at": "2026-01-05T10:10:00Z",
    "image_mime": "image/svg+xml",
    "image_filename": "apple-logo.svg",
    "image_size": 3456
  }
]
```

#### 2. Get Brand by ID
- **Endpoint**: `GET /brands/:id`
- **Auth**: Not required
- **Description**: Returns a specific brand with full details

**Response Example**:
```json
{
  "id": 1,
  "brand_name": "Nike",
  "image_url": "https://presigned-s3-url.com/nike-logo.png",
  "website_url": "https://www.nike.com",
  "is_visible": true,
  "display_order": 0,
  "created_at": "2026-01-05T10:00:00Z",
  "updated_at": "2026-01-05T10:00:00Z"
}
```

---

### **Admin Endpoints**

#### 3. Get All Brands (Admin)
- **Endpoint**: `GET /admin/brands`
- **Auth**: Admin JWT token required
- **Description**: Returns all brands including hidden ones

**Response**: Same structure as public endpoint but includes all brands regardless of is_visible status.

---

#### 4. Create Brand
- **Endpoint**: `POST /admin/brands`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "brand_name": "Adidas",
  "website_url": "https://www.adidas.com",
  "display_order": 5,
  "is_visible": true
}
```

**Required Fields**:
- `brand_name` (string, required)

**Optional Fields**:
- `website_url` (string, URL format)
- `display_order` (integer, default: 0)
- `is_visible` (boolean, default: true)

**Notes**:
- Initially created without logo (must upload separately)
- Brand name should be unique (not enforced by database but recommended)

**Success Response** (201):
```json
{
  "id": 15,
  "brand_name": "Adidas",
  "image_url": "",
  "website_url": "https://www.adidas.com",
  "is_visible": true,
  "display_order": 5,
  "created_at": "2026-01-06T14:30:00Z",
  "updated_at": "2026-01-06T14:30:00Z",
  "image_mime": null,
  "image_filename": null,
  "image_size": null
}
```

---

#### 5. Update Brand
- **Endpoint**: `PATCH /admin/brands/:id`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body** (all fields optional):
```json
{
  "brand_name": "Updated Brand Name",
  "website_url": "https://www.newurl.com",
  "display_order": 3,
  "is_visible": false
}
```

**Common Use Cases**:
- Correct brand name spelling
- Update website URL
- Reorder brands
- Toggle visibility

---

#### 6. Delete Brand
- **Endpoint**: `DELETE /admin/brands/:id`
- **Auth**: Admin JWT token required
- **Description**: Permanently deletes brand and its logo image from S3

**Success Response** (200):
```json
{
  "id": 15,
  "brand_name": "Adidas",
  "website_url": "https://www.adidas.com",
  "is_visible": true
}
```

**Warning**: This does NOT delete products associated with this brand. Products may have `brand_id` reference.

---

### **Image Upload Endpoints**

#### 7. Get Presigned URL for Logo Upload
- **Endpoint**: `POST /admin/brands/:id/image`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "filename": "brand-logo.png",
  "mime": "image/png"
}
```

**Allowed MIME Types**:
- `image/jpeg`
- `image/png`
- `image/webp`

**Response**:
```json
{
  "uploadUrl": "https://your-s3-bucket.s3.amazonaws.com/brands/15/1735123456-brand-logo.png?X-Amz-Algorithm=...",
  "key": "brands/15/1735123456-brand-logo.png",
  "expiresIn": 300
}
```

**Upload Process**:
1. Get presigned URL
2. Upload logo file to S3 using PUT request
3. Set Content-Type header to match mime type
4. Complete within 5 minutes

---

#### 8. Complete Logo Upload
- **Endpoint**: `POST /admin/brands/:id/image/complete`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "key": "brands/15/1735123456-brand-logo.png",
  "filename": "brand-logo.png",
  "mime": "image/png",
  "size": 24567
}
```

**Success Response**:
```json
{
  "id": 15,
  "image_url": "brands/15/1735123456-brand-logo.png",
  "image_filename": "brand-logo.png",
  "image_mime": "image/png",
  "image_size": 24567,
  "updated_at": "2026-01-06T14:35:00Z"
}
```

---

## 📋 Integration Steps for Frontend Dashboard

### **Phase 1: Display Brands List**
1. Create "Brands" page in admin dashboard
2. Fetch all brands on page load (`GET /admin/brands`)
3. Display in grid/table showing:
   - Brand logo thumbnail (or placeholder if missing)
   - Brand name
   - Website URL (as clickable link)
   - Display order number
   - Visibility toggle
   - Edit/Delete action buttons
4. Implement sortable by display_order (drag-and-drop)

### **Phase 2: Create New Brand**
1. Add "Add Brand" button
2. Open modal/form with fields:
   - **Brand Name** - text input (required)
   - **Website URL** - URL input (optional)
   - **Display Order** - number input (default: 0)
   - **Visible** - toggle switch (default: true)
3. Submit to `POST /admin/brands`
4. After creation, immediately prompt for logo upload
5. Show success message

### **Phase 3: Logo Upload**
1. Add "Upload Logo" button on each brand card
2. Recommend logo specs:
   - Format: PNG with transparent background (preferred)
   - Size: 200x80px or similar
   - File size: < 100KB
   - Monochrome or colored
3. On file selection:
   - Validate file type (PNG, JPEG, WebP)
   - Show logo preview
   - Call `POST /admin/brands/:id/image` for presigned URL
   - Upload to S3 (PUT request)
   - Call `POST /admin/brands/:id/image/complete`
4. Update brand card with new logo
5. Show upload progress

### **Phase 4: Update Brand**
1. Add edit button on each brand card
2. Pre-populate form with existing data
3. Allow editing:
   - Brand name
   - Website URL
   - Display order
   - Visibility
4. Submit to `PATCH /admin/brands/:id`
5. Update list without full refresh

### **Phase 5: Reorder Brands**
1. Implement drag-and-drop functionality
2. On reorder, update display_order for affected brands
3. Call `PATCH /admin/brands/:id` for each changed brand
4. Show loading state during updates
5. Provide visual feedback (ghost element while dragging)

### **Phase 6: Toggle Visibility**
1. Add quick toggle switch on each card
2. Call `PATCH /admin/brands/:id` with is_visible value
3. Update UI immediately (opacity change when hidden)
4. No confirmation needed for visibility toggle

### **Phase 7: Delete Brand**
1. Add delete button with confirmation
2. Warn: "This will delete the brand and its logo. Products linked to this brand will remain."
3. Call `DELETE /admin/brands/:id`
4. Remove from list on success

### **Phase 8: Customer-Facing Homepage**
1. Call `GET /brands` on homepage load
2. Display brands section:
   - Section title: "Shop by Brand" or "Featured Brands"
   - Grid layout: 4-6 brands per row (desktop)
   - Logo images with white/light background
   - Grayscale logos with color on hover (optional)
3. Make each logo clickable:
   - Link to `/brands/{brand-slug}` or `/products?brand={id}`
   - Show products filtered by that brand
4. Implement carousel if > 12 brands
5. Mobile: 2-3 logos per row, horizontal scroll

---

## 🎨 Usage Scenarios

### **For Admins:**
- Showcase partner brands
- Highlight premium brands
- Organize brand hierarchy
- Promote brand collaborations
- Seasonal brand features
- A/B test brand positioning

### **For Customers:**
- Shop by favorite brand
- Discover new brands
- Trust indicators (reputable brands)
- Quick brand navigation
- Brand comparison shopping

---

## 🔧 Technical Considerations

1. **Logo Format**: PNG with transparent background recommended
2. **Image Size**: Small files (< 100KB) for fast loading
3. **Display Order**: Lower numbers appear first (0, 1, 2, ...)
4. **Multiple Visibility**: All visible brands shown, no limit
5. **Presigned URLs**: Logo URLs expire in 1 hour, regenerate on each fetch
6. **Brand-Product Link**: Products may reference brand_id (separate table)
7. **Website URLs**: Optional, can be internal or external links
8. **Logo Consistency**: Maintain similar dimensions and style

---

## 💡 Best Practices

1. **Logo Guidelines**:
   - Use official brand logos only (copyright compliance)
   - PNG with transparent background
   - Consistent dimensions (e.g., 200x80px)
   - Monochrome versions for visual consistency
   - SVG format for scalability (if supported)

2. **Brand Selection**:
   - Feature 10-20 brands on homepage
   - Mix of popular and premium brands
   - Update seasonally
   - Prioritize brands with most products
   - Remove brands with discontinued products

3. **Display Strategy**:
   - Order by popularity or sales
   - Group by category (electronics, fashion, etc.)
   - Use subtle background for logo grid
   - Ensure adequate spacing between logos
   - Consistent hover effects

4. **Link Strategy**:
   - Link to filtered product pages
   - Consider brand landing pages
   - Track click-through rates
   - Test different layouts

5. **Mobile Optimization**:
   - Horizontal scrolling brand list
   - Touch-friendly spacing
   - Lazy load brand logos
   - Reduce number of visible brands

---

## 🚨 Error Handling

| Error Code | Scenario | User Message |
|------------|----------|--------------|
| 400 | Missing brand name | "Brand name is required" |
| 400 | Invalid URL format | "Please provide a valid website URL" |
| 400 | Invalid image type | "Only JPEG, PNG, and WebP images are allowed" |
| 404 | Brand not found | "Brand not found" |
| 409 | Duplicate brand name | "A brand with this name already exists" (optional) |

---

## 📊 Data Flow Summary

```
Admin Creates Brand → Upload Brand Logo (S3) → Set Display Order & Visibility
                                                            ↓
Customer Views Homepage → Fetch Visible Brands → Display Logos → Click → Brand Products
```

---

## 🎯 Display Recommendations

### **Homepage Layout:**
- **Section Title**: "Shop by Brand" or "Featured Brands"
- **Desktop**: 5-6 logos per row
- **Tablet**: 3-4 logos per row
- **Mobile**: 2-3 logos per row or horizontal scroll
- **Background**: Light gray or white
- **Logo Style**: Contained in equal-sized boxes (e.g., 200x100px)

### **Logo Display:**
- Grayscale by default
- Full color on hover (smooth transition)
- Subtle border or shadow
- Equal spacing (padding: 20px)
- Center aligned within container
- Scale slightly on hover (transform: scale(1.05))

### **Brand Section Placement:**
- Below featured products
- Above footer
- Dedicated "Brands" page
- Category pages (relevant brands only)

---

## 🎨 CSS Examples

```css
.brand-logo-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 20px;
  padding: 40px 20px;
  background: #f8f8f8;
}

.brand-logo {
  background: white;
  padding: 20px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100px;
  cursor: pointer;
  transition: all 0.3s ease;
  filter: grayscale(100%);
}

.brand-logo:hover {
  filter: grayscale(0%);
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.brand-logo img {
  max-width: 100%;
  max-height: 60px;
  object-fit: contain;
}
```

---

## 🔄 Brand-Product Integration

### **Linking Brands to Products:**
Products table likely has `brand_id` field:

```sql
-- Example: Get all Nike products
SELECT * FROM products WHERE brand_id = 1;
```

### **Frontend Filter URL:**
```
/products?brand=1
/brands/nike
/shop?brand=nike
```

### **Brand Page Structure:**
- Brand logo and description
- Filtered product grid
- Brand story/about section
- Official website link
- Social media links

---

## 📈 Analytics Suggestions

Track these metrics for brands:
- Click-through rate per brand
- Conversion rate by brand
- Most clicked brands
- Brand section engagement
- Position vs. click correlation
- Revenue per brand
- Customer brand preferences
- Seasonal brand performance

---

## 🌐 SEO Considerations

1. **Alt Text**: Use brand name as image alt text
2. **Structured Data**: Implement Organization schema for brands
3. **Brand Pages**: Create dedicated SEO-friendly brand pages
4. **Internal Linking**: Link brand logos to branded product pages
5. **Meta Tags**: Brand-specific meta descriptions
6. **Sitemap**: Include brand pages in sitemap

---

## 🔒 Legal Considerations

1. **Trademark Usage**: Ensure permission to use brand logos
2. **Brand Guidelines**: Follow official brand guidelines for logo usage
3. **Authorized Retailer**: Confirm authorization to sell branded products
4. **Logo Copyright**: Respect intellectual property rights
5. **Partnership Agreements**: Document brand partnerships formally
