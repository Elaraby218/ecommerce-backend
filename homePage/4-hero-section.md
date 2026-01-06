# Hero Section - Homepage Module

## 📌 Overview
The Hero Section module manages the main banner area at the top of the homepage. Display large, attractive hero banners with titles, subtitles, and descriptions to capture visitor attention and convey key messages.

---

## 🎯 Purpose
- Create impactful first impressions on homepage
- Display large promotional banners with messaging
- Support bilingual content (English & Arabic)
- Control visibility of hero sections
- Showcase products, collections, or campaigns
- Drive engagement through visual storytelling

---

## 📊 Database Schema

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

### Field Details:
- **image_url**: S3 key for the hero banner image (large, prominent)
- **subtitle_en/ar**: Optional small text above title
- **title_en/ar**: Main heading (required, bilingual)
- **description_en/ar**: Optional supporting text below title
- **is_visible**: Controls whether section appears on homepage

---

## 🔌 API Endpoints

### **Public Endpoints**

#### 1. Get All Visible Hero Sections
- **Endpoint**: `GET /hero-sections`
- **Auth**: Not required
- **Description**: Returns all hero sections where `is_visible=true`

**Response Example**:
```json
[
  {
    "id": 1,
    "image_url": "https://presigned-s3-url.com/hero-banner-1.jpg",
    "subtitle_en": "New Collection",
    "subtitle_ar": "مجموعة جديدة",
    "title_en": "Summer Fashion 2026",
    "title_ar": "أزياء صيف 2026",
    "description_en": "Discover our latest summer collection with exclusive designs",
    "description_ar": "اكتشف مجموعتنا الصيفية الأحدث بتصاميم حصرية",
    "is_visible": true,
    "created_at": "2026-01-05T10:00:00Z",
    "updated_at": "2026-01-05T10:00:00Z",
    "image_mime": "image/jpeg",
    "image_filename": "summer-hero-banner.jpg",
    "image_size": 487234
  },
  {
    "id": 2,
    "image_url": "https://presigned-s3-url.com/hero-banner-2.jpg",
    "subtitle_en": "Limited Time Offer",
    "subtitle_ar": "عرض لفترة محدودة",
    "title_en": "Up to 50% Off Electronics",
    "title_ar": "خصم حتى 50% على الإلكترونيات",
    "description_en": null,
    "description_ar": null,
    "is_visible": true,
    "created_at": "2026-01-06T08:00:00Z",
    "updated_at": "2026-01-06T08:00:00Z",
    "image_mime": "image/webp",
    "image_filename": "electronics-sale.webp",
    "image_size": 312456
  }
]
```

#### 2. Get Hero Section by ID
- **Endpoint**: `GET /hero-sections/:id`
- **Auth**: Not required
- **Description**: Returns a specific hero section with full details

---

### **Admin Endpoints**

#### 3. Get All Hero Sections (Admin)
- **Endpoint**: `GET /admin/hero-sections`
- **Auth**: Admin JWT token required
- **Description**: Returns all hero sections including hidden ones

**Response**: Same structure as public endpoint but includes all records regardless of is_visible status.

---

#### 4. Create Hero Section
- **Endpoint**: `POST /admin/hero-sections`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "title_en": "Winter Clearance Sale",
  "title_ar": "تصفية الشتاء",
  "subtitle_en": "Final Days",
  "subtitle_ar": "الأيام الأخيرة",
  "description_en": "Save big on winter items before they're gone",
  "description_ar": "وفر الكثير على منتجات الشتاء قبل نفادها",
  "is_visible": true
}
```

**Required Fields**:
- `title_en` (required)
- `title_ar` (required)

**Optional Fields**:
- `subtitle_en`
- `subtitle_ar`
- `description_en`
- `description_ar`
- `is_visible` (default: true)

**Notes**:
- Initially created without image (must upload separately)
- All text fields support Unicode for proper Arabic rendering

**Success Response** (201):
```json
{
  "id": 5,
  "image_url": "",
  "title_en": "Winter Clearance Sale",
  "title_ar": "تصفية الشتاء",
  "subtitle_en": "Final Days",
  "subtitle_ar": "الأيام الأخيرة",
  "description_en": "Save big on winter items before they're gone",
  "description_ar": "وفر الكثير على منتجات الشتاء قبل نفادها",
  "is_visible": true,
  "created_at": "2026-01-06T14:30:00Z",
  "updated_at": "2026-01-06T14:30:00Z",
  "image_mime": null,
  "image_filename": null,
  "image_size": null
}
```

---

#### 5. Update Hero Section
- **Endpoint**: `PATCH /admin/hero-sections/:id`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body** (all fields optional):
```json
{
  "title_en": "Updated Title",
  "subtitle_en": "New Subtitle",
  "description_en": "Updated description",
  "is_visible": false
}
```

**Common Use Cases**:
- Update messaging for campaigns
- Toggle visibility to hide/show banners
- Translate or improve text content
- Update for seasonal changes

---

#### 6. Delete Hero Section
- **Endpoint**: `DELETE /admin/hero-sections/:id`
- **Auth**: Admin JWT token required
- **Description**: Permanently deletes hero section and its banner image from S3

**Success Response** (200):
```json
{
  "id": 5,
  "title_en": "Winter Clearance Sale",
  "title_ar": "تصفية الشتاء",
  "is_visible": true
}
```

---

### **Image Upload Endpoints**

#### 7. Get Presigned URL for Image Upload
- **Endpoint**: `POST /admin/hero-sections/:id/image`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "filename": "summer-hero-banner.jpg",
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
  "uploadUrl": "https://your-s3-bucket.s3.amazonaws.com/hero-sections/5/1735123456-summer-hero-banner.jpg?X-Amz-Algorithm=...",
  "key": "hero-sections/5/1735123456-summer-hero-banner.jpg",
  "expiresIn": 300
}
```

**Upload Process**:
1. Get presigned URL from this endpoint
2. Upload file directly to S3 using PUT request
3. Set `Content-Type` header to match mime type
4. Complete within 5 minutes (300 seconds)

---

#### 8. Complete Image Upload
- **Endpoint**: `POST /admin/hero-sections/:id/image/complete`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "key": "hero-sections/5/1735123456-summer-hero-banner.jpg",
  "filename": "summer-hero-banner.jpg",
  "mime": "image/jpeg",
  "size": 487234
}
```

**Description**: Call after successfully uploading to S3 to save metadata

**Success Response**:
```json
{
  "id": 5,
  "image_url": "hero-sections/5/1735123456-summer-hero-banner.jpg",
  "image_filename": "summer-hero-banner.jpg",
  "image_mime": "image/jpeg",
  "image_size": 487234,
  "updated_at": "2026-01-06T14:35:00Z"
}
```

---

## 📋 Integration Steps for Frontend Dashboard

### **Phase 1: Display Hero Sections List**
1. Create "Hero Sections" page in admin dashboard
2. Fetch all hero sections on page load (`GET /admin/hero-sections`)
3. Display as large preview cards showing:
   - Hero banner image (large thumbnail)
   - Title (EN/AR)
   - Subtitle (if present)
   - Visibility toggle switch
   - Edit/Delete action buttons
   - Created/Updated dates
4. Use card-based layout for easy visual scanning

### **Phase 2: Create New Hero Section**
1. Add "Create Hero Section" button
2. Open full-screen modal/page with form fields:
   - **Title (English)** - text input (required)
   - **Title (Arabic)** - text input (required, RTL)
   - **Subtitle (English)** - text input (optional)
   - **Subtitle (Arabic)** - text input (optional, RTL)
   - **Description (English)** - textarea (optional)
   - **Description (Arabic)** - textarea (optional, RTL)
   - **Visible** - toggle switch (default: true)
3. Submit to `POST /admin/hero-sections`
4. After creation, immediately prompt for hero image upload
5. Show preview of how it will look on homepage

### **Phase 3: Hero Image Upload**
1. Add "Upload Hero Image" button (prominent on each card)
2. Show image dimension recommendation: **1920x600px** or **16:9 aspect ratio**
3. On file selection:
   - Validate file type (JPEG, PNG, WebP)
   - Show image preview with overlay text
   - Call `POST /admin/hero-sections/:id/image` with filename & mime
   - Receive presigned URL
   - Upload directly to S3 (PUT request)
   - Call `POST /admin/hero-sections/:id/image/complete`
4. Update card with new image immediately
5. Show upload progress bar

### **Phase 4: Update Hero Section**
1. Add edit button on each card
2. Open same form as creation, pre-populated
3. Allow editing all text fields and visibility
4. Submit to `PATCH /admin/hero-sections/:id`
5. Show real-time preview of changes

### **Phase 5: Manage Visibility**
1. Add quick toggle switch for is_visible
2. Call `PATCH /admin/hero-sections/:id` with visibility value
3. Update UI immediately (no page refresh)
4. Show visual indicator (e.g., opacity change when hidden)

### **Phase 6: Delete Hero Section**
1. Add delete button with confirmation
2. Warn: "This will permanently delete the hero section and its image"
3. Call `DELETE /admin/hero-sections/:id`
4. Remove card from list on success

### **Phase 7: Preview & Reorder**
1. Add "Preview" button to see how it looks on actual homepage
2. Implement drag-and-drop to reorder hero sections
3. Consider adding animation settings (slide, fade, etc.)

### **Phase 8: Customer-Facing Homepage**
1. Call `GET /hero-sections` on homepage load
2. Implement hero carousel/slider:
   - Full-width banner at top of page
   - Auto-play with 5-second intervals
   - Dot indicators for navigation
   - Left/Right arrow controls
   - Touch swipe support for mobile
3. Display text overlay on image:
   - Subtitle (small, top)
   - Title (large, bold, center)
   - Description (medium, bottom)
   - CTA button (optional, configurable)
4. Ensure text is readable:
   - Use semi-transparent overlay behind text
   - Choose contrasting colors
   - Support RTL layout for Arabic
5. Optimize for responsiveness:
   - Different image sizes for mobile/tablet/desktop
   - Stack text on mobile if needed
   - Adjust font sizes per breakpoint

---

## 🎨 Usage Scenarios

### **For Admins:**
- Promote seasonal collections
- Announce major sales/events
- Showcase new product lines
- Build brand storytelling
- Highlight unique selling points
- Test different messaging strategies

### **For Customers:**
- See latest promotions immediately
- Discover new collections
- Navigate to featured content
- Understand brand value proposition
- Get inspired for purchases

---

## 🔧 Technical Considerations

1. **Image Dimensions**: Recommend 1920x600px for desktop, provide responsive versions
2. **File Size**: Optimize images (WebP preferred), target < 500KB
3. **Text Overlay**: Frontend must ensure readability on various images
4. **RTL Support**: Arabic text requires right-to-left layout
5. **Multiple Sections**: Support multiple hero sections in carousel
6. **Presigned URLs**: Image URLs expire in 1 hour, regenerate on each fetch
7. **Loading Performance**: Lazy load images below fold, preload first hero
8. **Accessibility**: Add alt text, ensure keyboard navigation

---

## 💡 Best Practices

1. **Image Quality**:
   - Use high-resolution images (1920px+ width)
   - Optimize file size with WebP format
   - Ensure consistent aspect ratio
   - Use professional photography
   - Consider mobile crop areas

2. **Text Content**:
   - Keep titles short and impactful (< 8 words)
   - Subtitles should complement, not repeat
   - Descriptions optional but add context
   - Test text readability on image background
   - Use action-oriented language

3. **Carousel Strategy**:
   - 3-5 hero sections maximum
   - Auto-rotate every 5-7 seconds
   - Pause on hover for desktop
   - Allow manual control
   - First slide most important

4. **Visibility Management**:
   - Hide outdated campaigns quickly
   - Test new sections before making visible
   - Schedule visibility changes for campaigns
   - Keep 2-3 sections active at once

5. **Design Consistency**:
   - Maintain consistent typography
   - Use brand colors in overlays
   - Similar layout patterns across sections
   - Smooth transitions between slides

---

## 🚨 Error Handling

| Error Code | Scenario | User Message |
|------------|----------|--------------|
| 400 | Missing required field | "Title (EN) and Title (AR) are required" |
| 400 | Invalid image type | "Only JPEG, PNG, and WebP images are allowed" |
| 404 | Hero section not found | "Hero section not found" |
| 413 | Image too large | "Image size must be less than 10MB" |

---

## 📊 Data Flow Summary

```
Admin Creates Hero Section → Upload Hero Image (S3) → Set Text Content & Visibility
                                                                  ↓
Customer Visits Homepage → Fetch Visible Sections → Display in Carousel → Auto-rotate
```

---

## 🎯 Display Recommendations

### **Desktop Layout:**
- Full-width hero carousel (1920px)
- Height: 500-700px
- Text overlay: Left or center aligned
- CTA button prominent
- Navigation dots bottom-center
- Arrow controls on sides

### **Mobile Layout:**
- Full-width responsive
- Height: 300-400px
- Text overlay: Center bottom
- Smaller font sizes
- Swipe gestures enabled
- Simplified controls

### **Text Overlay Style:**
- Semi-transparent dark overlay (opacity 0.3-0.5)
- White text for contrast
- Subtitle: 14-16px
- Title: 36-48px (desktop), 24-32px (mobile)
- Description: 16-18px
- Add text shadow for better readability

### **Animation:**
- Fade transition between slides (500ms)
- Ken Burns effect (slow zoom) optional
- Text fade-in after slide change
- Smooth arrow/dot interactions

---

## 🔄 Performance Optimization

1. **Lazy Loading**: Load only first hero image initially
2. **Preload Next**: Preload next carousel image in background
3. **Responsive Images**: Serve different sizes based on device
4. **CDN Caching**: Cache hero images aggressively
5. **WebP Format**: Use with JPEG fallback
6. **Compress Images**: Target 70-85% quality
7. **Critical CSS**: Inline styles for above-fold hero

---

## 📈 Analytics Suggestions

Track these metrics for hero sections:
- Click-through rate per hero
- Time spent viewing each slide
- Most effective slide positions (1st vs 2nd vs 3rd)
- Conversion rates from hero CTAs
- Mobile vs desktop engagement
- A/B test different messaging
- Optimal carousel speed
