# Content Management - Homepage Sections & Announcements

## 📌 Overview
The Content Management module handles two key homepage elements:
1. **Announcements**: Promotional messages displayed as banners/marquees
2. **Homepage Sections**: Customizable content blocks with images

---

## 🎯 Purpose
- Display promotional announcements across the site
- Create flexible homepage content sections
- Support bilingual content (English & Arabic)
- Control visibility and ordering
- Manage multiple section images (up to 3 per section)
- Build dynamic homepage layouts

---

## 📊 Database Schema

### Announcements
```prisma
model HomepageAnnouncement {
  id         Int      @id @default(autoincrement())
  message_en String
  message_ar String
  is_active  Boolean  @default(true)
  created_at DateTime @default(now())
}
```

### Homepage Sections
```prisma
model HomepageSection {
  id            Int      @id @default(autoincrement())
  title_en      String
  title_ar      String
  link          String?
  display_order Int      @default(0)
  is_visible    Boolean  @default(true)
  created_at    DateTime @default(now())
  updated_at    DateTime @updatedAt
  
  // Relations
  images        HomepageSectionImage[]
}

model HomepageSectionImage {
  id            Int      @id @default(autoincrement())
  section_id    Int
  image_url     String
  display_order Int      @default(0)
  created_at    DateTime @default(now())
  
  // Image metadata
  image_mime     String?
  image_filename String?
  image_size     Int?
  
  // Relations
  section       HomepageSection @relation(fields: [section_id], references: [id], onDelete: Cascade)
}
```

### Key Features:
- **Announcements**: Simple text messages (bilingual)
- **Sections**: Complex content blocks with titles, links, and images
- **Multiple Images**: Up to 3 images per section
- **Image Ordering**: Control display order within section
- **Cascade Delete**: Deleting section removes all its images

---

## 🔌 API Endpoints

## PART 1: ANNOUNCEMENTS

### **Public Endpoints**

#### 1. Get Homepage Content (Combined)
- **Endpoint**: `GET /homepage`
- **Auth**: Not required
- **Description**: Returns all active announcements and visible sections in one call

**Response Example**:
```json
{
  "announcements": [
    {
      "id": 1,
      "message_en": "Big Sale! 50% Off on All Items",
      "message_ar": "خصم هائل! 50% خصم على جميع المنتجات",
      "is_active": true,
      "created_at": "2026-01-05T10:30:00Z"
    },
    {
      "id": 2,
      "message_en": "Free Shipping on Orders Over $50",
      "message_ar": "شحن مجاني للطلبات فوق 50 دولار",
      "is_active": true,
      "created_at": "2026-01-04T14:20:00Z"
    }
  ],
  "sections": [
    {
      "id": 1,
      "title_en": "Featured Collection",
      "title_ar": "مجموعة مميزة",
      "link": "/collections/featured",
      "display_order": 1,
      "is_visible": true,
      "created_at": "2026-01-02T08:00:00Z",
      "updated_at": "2026-01-05T12:30:00Z",
      "images": [
        {
          "id": 101,
          "section_id": 1,
          "image_url": "https://presigned-s3-url.com/section-image-1.jpg",
          "display_order": 0,
          "created_at": "2026-01-02T08:15:00Z",
          "image_filename": "featured-banner.jpg",
          "image_mime": "image/jpeg",
          "image_size": 245632
        },
        {
          "id": 102,
          "section_id": 1,
          "image_url": "https://presigned-s3-url.com/section-image-2.jpg",
          "display_order": 1,
          "created_at": "2026-01-02T08:20:00Z",
          "image_filename": "featured-secondary.jpg",
          "image_mime": "image/jpeg",
          "image_size": 189421
        }
      ]
    }
  ]
}
```

### **Admin Endpoints - Announcements**

#### 2. Get All Announcements (Admin)
- **Endpoint**: `GET /admin/content/announcements`
- **Auth**: Admin JWT token required
- **Description**: Returns all announcements including inactive ones

**Response Example**:
```json
[
  {
    "id": 1,
    "message_en": "Big Sale! 50% Off on All Items",
    "message_ar": "خصم هائل! 50% خصم على جميع المنتجات",
    "is_active": true,
    "created_at": "2026-01-05T10:30:00Z"
  },
  {
    "id": 2,
    "message_en": "Free Shipping on Orders Over $50",
    "message_ar": "شحن مجاني للطلبات فوق 50 دولار",
    "is_active": false,
    "created_at": "2026-01-03T14:20:00Z"
  }
]
```

---

#### 3. Create Announcement
- **Endpoint**: `POST /admin/content/announcements`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "message_en": "New Year Sale - Up to 70% Off!",
  "message_ar": "تخفيضات رأس السنة - خصم حتى 70%!",
  "is_active": true
}
```

**Required Fields**:
- `message_en` (string, required)
- `message_ar` (string, required)

**Optional Fields**:
- `is_active` (boolean, default: true)

**Success Response** (201):
```json
{
  "id": 5,
  "message_en": "New Year Sale - Up to 70% Off!",
  "message_ar": "تخفيضات رأس السنة - خصم حتى 70%!",
  "is_active": true,
  "created_at": "2026-01-06T14:30:00Z"
}
```

---

#### 4. Update Announcement
- **Endpoint**: `PATCH /admin/content/announcements/:id`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body** (all fields optional):
```json
{
  "message_en": "Updated Sale Message",
  "message_ar": "رسالة تخفيضات محدثة",
  "is_active": false
}
```

---

#### 5. Delete Announcement
- **Endpoint**: `DELETE /admin/content/announcements/:id`
- **Auth**: Admin JWT token required

**Success Response** (200):
```json
{
  "id": 5,
  "message_en": "New Year Sale - Up to 70% Off!",
  "message_ar": "تخفيضات رأس السنة - خصم حتى 70%!",
  "is_active": true
}
```

---

## PART 2: HOMEPAGE SECTIONS

### **Admin Endpoints - Sections**

#### 6. Get All Sections (Admin)
- **Endpoint**: `GET /admin/content/sections`
- **Auth**: Admin JWT token required
- **Description**: Returns all sections (visible and hidden) with presigned image URLs

**Response Example**:
```json
[
  {
    "id": 1,
    "title_en": "Featured Collection",
    "title_ar": "مجموعة مميزة",
    "link": "/collections/featured",
    "display_order": 1,
    "is_visible": true,
    "created_at": "2026-01-02T08:00:00Z",
    "updated_at": "2026-01-05T12:30:00Z",
    "images": [
      {
        "id": 101,
        "section_id": 1,
        "image_url": "https://presigned-s3-url.com/image.jpg",
        "display_order": 0,
        "created_at": "2026-01-02T08:15:00Z",
        "image_filename": "featured-banner.jpg",
        "image_mime": "image/jpeg",
        "image_size": 245632
      }
    ]
  },
  {
    "id": 2,
    "title_en": "Shop by Category",
    "title_ar": "تسوق حسب الفئة",
    "link": "/categories",
    "display_order": 2,
    "is_visible": true,
    "created_at": "2026-01-03T10:00:00Z",
    "updated_at": "2026-01-03T10:00:00Z",
    "images": []
  }
]
```

---

#### 7. Create Section
- **Endpoint**: `POST /admin/content/sections`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "title_en": "Summer Collection",
  "title_ar": "مجموعة الصيف",
  "link": "/collections/summer",
  "display_order": 3,
  "is_visible": true
}
```

**Required Fields**:
- `title_en` (string)
- `title_ar` (string)

**Optional Fields**:
- `link` (string, URL or path)
- `display_order` (integer, default: 0)
- `is_visible` (boolean, default: true)

**Success Response** (201):
```json
{
  "id": 8,
  "title_en": "Summer Collection",
  "title_ar": "مجموعة الصيف",
  "link": "/collections/summer",
  "display_order": 3,
  "is_visible": true,
  "created_at": "2026-01-06T14:30:00Z",
  "updated_at": "2026-01-06T14:30:00Z",
  "images": []
}
```

---

#### 8. Update Section
- **Endpoint**: `PATCH /admin/content/sections/:id`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body** (all fields optional):
```json
{
  "title_en": "Updated Summer Collection",
  "title_ar": "مجموعة الصيف المحدثة",
  "link": "/collections/summer-2026",
  "display_order": 5,
  "is_visible": false
}
```

---

#### 9. Delete Section
- **Endpoint**: `DELETE /admin/content/sections/:id`
- **Auth**: Admin JWT token required
- **Description**: Deletes section and all its images from S3 and database

**Success Response** (200):
```json
{
  "id": 8,
  "title_en": "Summer Collection",
  "title_ar": "مجموعة الصيف",
  "is_visible": true
}
```

---

### **Section Image Management**

#### 10. Get Presigned URL for Section Image Upload
- **Endpoint**: `POST /admin/content/sections/:id/image`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "filename": "section-banner.jpg",
  "mime": "image/jpeg"
}
```

**Validation**:
- Maximum 3 images per section (enforced)
- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`

**Response**:
```json
{
  "uploadUrl": "https://your-s3-bucket.s3.amazonaws.com/homepage-sections/8/1735123456-section-banner.jpg?X-Amz-Algorithm=...",
  "key": "homepage-sections/8/1735123456-section-banner.jpg",
  "expiresIn": 300
}
```

**Error Response** (400):
```json
{
  "statusCode": 400,
  "message": "Section cannot have more than 3 images"
}
```

---

#### 11. Complete Section Image Upload
- **Endpoint**: `POST /admin/content/sections/:id/image/complete`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "key": "homepage-sections/8/1735123456-section-banner.jpg",
  "filename": "section-banner.jpg",
  "mime": "image/jpeg",
  "size": 345678
}
```

**Success Response**:
```json
{
  "id": 205,
  "section_id": 8,
  "image_url": "homepage-sections/8/1735123456-section-banner.jpg",
  "image_filename": "section-banner.jpg",
  "image_mime": "image/jpeg",
  "image_size": 345678,
  "display_order": 0,
  "created_at": "2026-01-06T14:35:00Z"
}
```

---

#### 12. Delete Section Image
- **Endpoint**: `DELETE /admin/content/sections/:sectionId/images/:imageId`
- **Auth**: Admin JWT token required
- **Description**: Deletes specific image from section (from S3 and database)

**Success Response** (200):
```json
{
  "id": 205,
  "section_id": 8,
  "image_url": "homepage-sections/8/1735123456-section-banner.jpg",
  "display_order": 0
}
```

---

#### 13. Update Image Display Order
- **Endpoint**: `PATCH /admin/content/sections/images/:imageId/order`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "display_order": 2
}
```

**Success Response**:
```json
{
  "id": 205,
  "section_id": 8,
  "image_url": "homepage-sections/8/1735123456-section-banner.jpg",
  "display_order": 2,
  "created_at": "2026-01-06T14:35:00Z"
}
```

---

## 📋 Integration Steps for Frontend Dashboard

### **ANNOUNCEMENTS MANAGEMENT**

#### **Phase 1: Display Announcements List**
1. Create "Announcements" tab/section in Content page
2. Fetch all announcements (`GET /admin/content/announcements`)
3. Display as list/table with:
   - Message (EN/AR) - truncated if long
   - Status (Active/Inactive) badge
   - Created date
   - Toggle switch for active status
   - Edit/Delete buttons

#### **Phase 2: Create Announcement**
1. Add "Create Announcement" button
2. Open modal with:
   - **Message (English)** - textarea (required)
   - **Message (Arabic)** - textarea (required, RTL)
   - **Active** - toggle switch (default: true)
3. Submit to `POST /admin/content/announcements`
4. Add to list immediately

#### **Phase 3: Edit Announcement**
1. Edit button opens same form as create
2. Pre-populate with existing data
3. Submit to `PATCH /admin/content/announcements/:id`

#### **Phase 4: Quick Toggle Active Status**
1. Toggle switch on each announcement row
2. Call `PATCH /admin/content/announcements/:id` with `is_active`
3. Update UI immediately

#### **Phase 5: Delete Announcement**
1. Delete button with confirmation
2. Call `DELETE /admin/content/announcements/:id`
3. Remove from list

---

### **HOMEPAGE SECTIONS MANAGEMENT**

#### **Phase 6: Display Sections List**
1. Create "Homepage Sections" tab in Content page
2. Fetch all sections (`GET /admin/content/sections`)
3. Display as cards showing:
   - Section title (EN/AR)
   - Link (if present)
   - Images thumbnails (up to 3)
   - Display order
   - Visibility toggle
   - Edit/Delete/Add Image buttons

#### **Phase 7: Create Section**
1. Add "Create Section" button
2. Open form with:
   - **Title (English)** - text input (required)
   - **Title (Arabic)** - text input (required, RTL)
   - **Link** - URL input (optional)
   - **Display Order** - number input (default: 0)
   - **Visible** - toggle switch (default: true)
3. Submit to `POST /admin/content/sections`
4. Prompt to add images immediately

#### **Phase 8: Section Image Upload**
1. Show "Add Image" button on section card
2. Disable if already has 3 images (max limit)
3. On file selection:
   - Validate image type
   - Call `POST /admin/content/sections/:id/image`
   - Upload to S3
   - Call complete endpoint
4. Add image thumbnail to section card
5. Show count: "2/3 images"

#### **Phase 9: Reorder Section Images**
1. Display images in grid within section card
2. Implement drag-and-drop to reorder
3. Call `PATCH /admin/content/sections/images/:imageId/order`
4. Update display_order values

#### **Phase 10: Delete Section Image**
1. "X" button on each image thumbnail
2. Confirm deletion
3. Call `DELETE /admin/content/sections/:sectionId/images/:imageId`
4. Remove thumbnail from UI

#### **Phase 11: Reorder Sections**
1. Implement drag-and-drop for entire sections
2. Update display_order for affected sections
3. Call `PATCH /admin/content/sections/:id` for each

#### **Phase 12: Delete Section**
1. Delete button with warning
2. "This will delete the section and all its images"
3. Call `DELETE /admin/content/sections/:id`
4. Remove from list

---

### **CUSTOMER-FACING HOMEPAGE**

#### **Phase 13: Display Announcements**
1. Call `GET /homepage` on page load
2. Get announcements from response
3. Display as banner/marquee at top:
   - Rotating text ticker
   - Auto-scroll every 5 seconds
   - Show one message at a time
   - Or show all in scrolling marquee
4. Use user's language preference (EN or AR)
5. Style:
   - Background: Accent color (red, orange)
   - Text: White, centered
   - Height: 40-50px
   - Icon: Megaphone or bell

#### **Phase 14: Display Homepage Sections**
1. Get sections from `/homepage` response
2. Sort by display_order
3. Render each section:
   - Section title as heading
   - Images in grid/carousel
   - Make section clickable if link exists
4. Different section layouts:
   - Single image: Full width banner
   - Two images: 50/50 split
   - Three images: Grid (1 large + 2 small)
5. Responsive design

---

## 🎨 Usage Scenarios

### **Announcements For:**
- Site-wide promotional messages
- Holiday greetings
- Shipping updates
- New feature announcements
- Flash sale notifications
- Important customer notices

### **Homepage Sections For:**
- Featured collections
- Category showcases
- Seasonal promotions
- Brand highlights
- "Shop by" sections (occasion, style, etc.)
- Editorial content blocks
- Lookbooks
- Lifestyle imagery

---

## 🔧 Technical Considerations

1. **Announcement Limits**: No hard limit, but recommend 2-3 active max
2. **Section Image Limit**: Maximum 3 images per section
3. **Display Order**: Lower numbers appear first
4. **Presigned URLs**: Image URLs expire in 1 hour
5. **Cascade Delete**: Deleting section removes all images
6. **Link Validation**: Links can be internal paths or external URLs
7. **Mobile Optimization**: Responsive image loading
8. **Performance**: Lazy load section images

---

## 💡 Best Practices

### **Announcements**:
1. **Keep Short**: Max 10-15 words per message
2. **Clear CTA**: Include action words (Shop, Save, Get)
3. **Urgency**: Use time-sensitive language
4. **Rotate**: Change every 5-10 seconds if multiple
5. **Limit Active**: 2-3 active announcements maximum
6. **Remove Expired**: Delete old announcements regularly

### **Sections**:
1. **Consistent Naming**: Use clear, descriptive titles
2. **Strategic Ordering**: Place most important sections first
3. **Image Quality**: Use high-resolution images
4. **Link Validity**: Ensure links work before publishing
5. **Layout Planning**: Plan homepage layout before creating sections
6. **Seasonal Updates**: Refresh sections regularly

### **Images**:
1. **Dimensions**: Use consistent image sizes within section
2. **File Size**: Optimize (< 500KB per image)
3. **Format**: WebP preferred, JPEG acceptable
4. **Alt Text**: Descriptive filenames
5. **Mobile**: Test on small screens

---

## 🚨 Error Handling

| Error Code | Scenario | User Message |
|------------|----------|--------------|
| 400 | Too many images | "Section cannot have more than 3 images" |
| 400 | Missing required field | "Title (EN) and Title (AR) are required" |
| 400 | Invalid image type | "Only JPEG, PNG, and WebP images allowed" |
| 404 | Section not found | "Homepage section not found" |
| 404 | Image not found | "Image not found" |

---

## 📊 Data Flow Summary

```
Admin Creates Content → Uploads Images (if section) → Sets Visibility/Order
                                                                ↓
Customer Visits Homepage → Fetch /homepage → Display Announcements + Sections
```

---

## 🎯 Display Recommendations

### **Announcement Bar:**
```css
.announcement-bar {
  background: #ff4444;
  color: white;
  padding: 12px 20px;
  text-align: center;
  font-size: 14px;
  animation: slideDown 0.3s ease;
}
```

### **Homepage Section Layouts:**

**Layout 1: Single Image (Full Width)**
```
┌─────────────────────────┐
│      Section Title      │
├─────────────────────────┤
│                         │
│    [Full Width Image]   │
│                         │
└─────────────────────────┘
```

**Layout 2: Two Images (Split)**
```
┌─────────────────────────┐
│      Section Title      │
├───────────┬─────────────┤
│           │             │
│  Image 1  │   Image 2   │
│           │             │
└───────────┴─────────────┘
```

**Layout 3: Three Images (Grid)**
```
┌─────────────────────────┐
│      Section Title      │
├───────────┬─────────────┤
│           │   Image 2   │
│  Image 1  ├─────────────┤
│  (Large)  │   Image 3   │
└───────────┴─────────────┘
```

---

## 📈 Analytics Suggestions

Track these metrics:
- Announcement visibility time
- Announcement click-through (if clickable)
- Section interaction rates
- Image click-through rates
- Most effective section positions
- Conversion by section
- Time spent per section
- Mobile vs. desktop engagement

---

## 🎨 Advanced Features (Future Enhancements)

1. **Announcement Scheduling**: Auto-activate/deactivate by date
2. **Section Templates**: Pre-built section layouts
3. **Video Support**: Add video to sections
4. **Interactive Sections**: Clickable hotspots on images
5. **A/B Testing**: Test different section designs
6. **Personalization**: Show different sections per user
7. **Animation**: Entrance animations for sections
8. **Countdown Timers**: Add to time-sensitive sections
