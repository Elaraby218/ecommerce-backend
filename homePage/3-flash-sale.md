# Flash Sale - Homepage Module

## 📌 Overview
The Flash Sale module allows admins to create time-limited promotional sales with countdown timers. Display attractive sale banners with discount percentages to create urgency and drive conversions.

---

## 🎯 Purpose
- Create time-sensitive promotional campaigns
- Display sale banners with countdown timers
- Show discount percentages prominently
- Drive urgency-based purchasing decisions
- Support multiple simultaneous or scheduled flash sales

---

## 📊 Database Schema

```prisma
model FlashSale {
  id                  Int      @id @default(autoincrement())
  sale_start_time     DateTime
  sale_end_time       DateTime
  image_url           String
  discount_percentage Int      // Percentage value (e.g., 25 for 25%)
  is_active           Boolean  @default(true)
  created_at          DateTime @default(now())
  updated_at          DateTime @updatedAt
  
  // Image metadata
  image_mime          String?
  image_filename      String?
  image_size          Int?
}
```

### Field Details:
- **sale_start_time**: When the flash sale begins
- **sale_end_time**: When the flash sale ends
- **image_url**: S3 key for the promotional banner image
- **discount_percentage**: Integer representing percentage (e.g., 25 = 25% off)
- **is_active**: Admin toggle to enable/disable without deleting

---

## 🔌 API Endpoints

### **Public Endpoints**

#### 1. Get All Flash Sales
- **Endpoint**: `GET /flash-sales`
- **Auth**: Not required
- **Description**: Returns all flash sales (past, current, and future)

**Response Example**:
```json
[
  {
    "id": 1,
    "sale_start_time": "2026-01-10T00:00:00Z",
    "sale_end_time": "2026-01-15T23:59:59Z",
    "image_url": "https://presigned-s3-url.com/flash-sale-banner.jpg",
    "discount_percentage": 50,
    "is_active": true,
    "created_at": "2026-01-05T10:00:00Z",
    "updated_at": "2026-01-05T10:00:00Z",
    "image_mime": "image/jpeg",
    "image_filename": "january-flash-sale.jpg",
    "image_size": 245632
  },
  {
    "id": 2,
    "sale_start_time": "2026-01-20T12:00:00Z",
    "sale_end_time": "2026-01-21T12:00:00Z",
    "image_url": "https://presigned-s3-url.com/24hour-sale.jpg",
    "discount_percentage": 30,
    "is_active": true,
    "created_at": "2026-01-06T08:00:00Z",
    "updated_at": "2026-01-06T08:00:00Z",
    "image_mime": "image/png",
    "image_filename": "24-hour-flash.png",
    "image_size": 189234
  }
]
```

#### 2. Get Active Flash Sales
- **Endpoint**: `GET /flash-sales/active`
- **Auth**: Not required
- **Description**: Returns only currently active flash sales (current time between start and end, and is_active=true)

**Response Example**:
```json
[
  {
    "id": 1,
    "sale_start_time": "2026-01-06T00:00:00Z",
    "sale_end_time": "2026-01-08T23:59:59Z",
    "image_url": "https://presigned-s3-url.com/active-sale.jpg",
    "discount_percentage": 40,
    "is_active": true,
    "created_at": "2026-01-05T10:00:00Z",
    "updated_at": "2026-01-05T10:00:00Z"
  }
]
```

#### 3. Get Flash Sale by ID
- **Endpoint**: `GET /flash-sales/:id`
- **Auth**: Not required
- **Description**: Returns a specific flash sale with full details

---

### **Admin Endpoints**

#### 4. Get All Flash Sales (Admin)
- **Endpoint**: `GET /admin/flash-sales`
- **Auth**: Admin JWT token required
- **Description**: Returns all flash sales (including inactive ones) with complete details

**Response**: Same structure as public endpoint but includes all records regardless of is_active status.

---

#### 5. Create Flash Sale
- **Endpoint**: `POST /admin/flash-sales`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "sale_start_time": "2026-01-15T00:00:00Z",
  "sale_end_time": "2026-01-20T23:59:59Z",
  "discount_percentage": 35,
  "is_active": true
}
```

**Notes**:
- Initially created without image (image_url will be empty)
- Use image upload endpoints to add banner after creation
- `sale_end_time` must be after `sale_start_time`
- `discount_percentage` typically between 1-100

**Success Response** (201):
```json
{
  "id": 5,
  "sale_start_time": "2026-01-15T00:00:00Z",
  "sale_end_time": "2026-01-20T23:59:59Z",
  "image_url": "",
  "discount_percentage": 35,
  "is_active": true,
  "created_at": "2026-01-06T14:30:00Z",
  "updated_at": "2026-01-06T14:30:00Z",
  "image_mime": null,
  "image_filename": null,
  "image_size": null
}
```

---

#### 6. Update Flash Sale
- **Endpoint**: `PATCH /admin/flash-sales/:id`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body** (all fields optional):
```json
{
  "sale_start_time": "2026-01-16T00:00:00Z",
  "sale_end_time": "2026-01-22T23:59:59Z",
  "discount_percentage": 45,
  "is_active": false
}
```

**Common Use Cases**:
- Extend/shorten sale duration
- Change discount percentage
- Toggle active status to pause/resume sale
- Update timing for scheduled sales

---

#### 7. Delete Flash Sale
- **Endpoint**: `DELETE /admin/flash-sales/:id`
- **Auth**: Admin JWT token required
- **Description**: Permanently deletes flash sale and its banner image from S3

**Success Response** (200):
```json
{
  "id": 5,
  "sale_start_time": "2026-01-15T00:00:00Z",
  "sale_end_time": "2026-01-20T23:59:59Z",
  "discount_percentage": 35,
  "is_active": true
}
```

---

### **Image Upload Endpoints**

#### 8. Get Presigned URL for Image Upload
- **Endpoint**: `POST /admin/flash-sales/:id/image`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "filename": "mega-flash-sale-banner.jpg",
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
  "uploadUrl": "https://your-s3-bucket.s3.amazonaws.com/flash-sales/5/1735123456-mega-flash-sale-banner.jpg?X-Amz-Algorithm=...",
  "key": "flash-sales/5/1735123456-mega-flash-sale-banner.jpg",
  "expiresIn": 300
}
```

**Upload Instructions**:
1. Use the `uploadUrl` to upload the image file directly to S3
2. Make a PUT request with the file as binary data
3. Set `Content-Type` header to the same mime type
4. Upload must complete within 300 seconds (5 minutes)

---

#### 9. Complete Image Upload
- **Endpoint**: `POST /admin/flash-sales/:id/image/complete`
- **Auth**: Admin JWT token required
- **Content-Type**: `application/json`

**Request Body**:
```json
{
  "key": "flash-sales/5/1735123456-mega-flash-sale-banner.jpg",
  "filename": "mega-flash-sale-banner.jpg",
  "mime": "image/jpeg",
  "size": 356789
}
```

**Description**: Call this endpoint after successfully uploading to S3 to save metadata

**Success Response**:
```json
{
  "id": 5,
  "image_url": "flash-sales/5/1735123456-mega-flash-sale-banner.jpg",
  "image_filename": "mega-flash-sale-banner.jpg",
  "image_mime": "image/jpeg",
  "image_size": 356789,
  "updated_at": "2026-01-06T14:35:00Z"
}
```

---

## 📋 Integration Steps for Frontend Dashboard

### **Phase 1: Display Flash Sales List**
1. Create "Flash Sales" page in admin dashboard
2. Fetch all flash sales on page load (`GET /admin/flash-sales`)
3. Display in cards/table showing:
   - Sale banner image (thumbnail)
   - Discount percentage badge (e.g., "50% OFF")
   - Start & End dates/times
   - Status indicator (Upcoming/Active/Expired)
   - Active toggle switch
   - Edit/Delete action buttons
4. Color-code by status:
   - **Green**: Currently active
   - **Blue**: Upcoming (not started)
   - **Gray**: Expired/Inactive

### **Phase 2: Create New Flash Sale**
1. Add "Create Flash Sale" button
2. Open modal/form with fields:
   - Discount Percentage (number input, 1-100)
   - Start Date & Time picker
   - End Date & Time picker
   - Active toggle (default: true)
3. Validate: End time must be after start time
4. Submit to `POST /admin/flash-sales`
5. After creation, immediately prompt for banner image upload
6. Show success message and redirect to edit/upload

### **Phase 3: Image Upload Implementation**
1. Add "Upload Banner" button on flash sale card
2. On file selection:
   - Validate file type (JPEG, PNG, WebP only)
   - Show preview before upload
   - Call `POST /admin/flash-sales/:id/image` with filename & mime
   - Receive presigned URL
   - Upload file directly to S3 using PUT request
   - Call `POST /admin/flash-sales/:id/image/complete` with metadata
3. Update flash sale card with new image
4. Show upload progress indicator
5. Handle upload errors gracefully

### **Phase 4: Update Flash Sale**
1. Add edit button that opens update modal
2. Pre-populate form with existing data
3. Allow changing:
   - Discount percentage
   - Start/End times
   - Active status
4. Submit to `PATCH /admin/flash-sales/:id`
5. Refresh list after update

### **Phase 5: Delete Flash Sale**
1. Add delete button with confirmation dialog
2. Warn: "This will permanently delete the flash sale and its banner image"
3. Call `DELETE /admin/flash-sales/:id`
4. Remove from list on success

### **Phase 6: Status Management**
1. Add quick toggle for active/inactive status
2. Call `PATCH /admin/flash-sales/:id` with `is_active` value
3. Update UI immediately without refresh
4. Show status change notification

### **Phase 7: Customer-Facing Homepage**
1. Call `GET /flash-sales/active` on homepage load
2. Display active flash sales prominently:
   - Large banner image
   - Countdown timer showing time remaining
   - Discount percentage badge
   - "Shop Now" call-to-action button
3. Implement countdown timer:
   - Calculate time difference between now and sale_end_time
   - Update every second
   - Show format: "2 Days 5 Hours 30 Minutes 15 Seconds"
   - Change color when < 1 hour remaining (urgency)
4. When sale expires, automatically hide or refresh to get new active sales
5. Link to sale products collection/category

---

## 🎨 Usage Scenarios

### **For Admins:**
- Schedule flash sales in advance
- Run 24-hour lightning sales
- Weekend/holiday promotions
- Clear inventory with time-limited discounts
- Test different discount levels
- Seasonal sales campaigns

### **For Customers:**
- Create urgency with countdown timers
- Find time-limited deals
- Plan purchases around sales
- Get notified of special promotions
- Save money on bulk purchases

---

## 🔧 Technical Considerations

1. **Timezone Handling**: All times stored in UTC, convert to user's timezone on frontend
2. **Overlapping Sales**: System allows multiple simultaneous flash sales
3. **Image Storage**: Banner images stored in S3 under `flash-sales/{id}/` path
4. **Presigned URLs**: Image URLs expire in 1 hour (regenerated on each request)
5. **Active Status**: Both `is_active=true` AND current time within range required for `/active` endpoint
6. **Countdown Accuracy**: Frontend should sync with server time periodically
7. **Image Size**: Recommend 1920x600px or similar banner dimensions
8. **Cascading Delete**: Deleting flash sale also removes image from S3

---

## 💡 Best Practices

1. **Sale Planning**:
   - Schedule sales at least 24 hours in advance
   - Avoid overlapping similar sales
   - Consider timezone of target audience
   - Test countdown timers before going live

2. **Banner Design**:
   - Use eye-catching colors (red, orange for urgency)
   - Include large, clear discount percentage
   - Add countdown timer graphic
   - Show enticing product images
   - Keep text minimal and readable

3. **Discount Strategy**:
   - 20-30%: Regular promotions
   - 40-50%: Major sales events
   - 60%+: Clearance/liquidation
   - Consider profit margins carefully

4. **Timing**:
   - Best times: Thursday-Sunday
   - Avoid major holidays (unless themed)
   - Run 24-48 hour sales for best results
   - Use hourly flash sales for extreme urgency

5. **Monitoring**:
   - Track conversion rates during sale
   - Monitor server load during flash sales
   - Prepare inventory for increased demand
   - Have customer support ready

---

## 🚨 Error Handling

| Error Code | Scenario | User Message |
|------------|----------|--------------|
| 400 | End time before start | "End time must be after start time" |
| 400 | Invalid discount | "Discount percentage must be between 1 and 100" |
| 400 | Invalid image type | "Only JPEG, PNG, and WebP images are allowed" |
| 404 | Flash sale not found | "Flash sale not found" |

---

## 📊 Data Flow Summary

```
Admin Creates Flash Sale → Upload Banner Image (S3) → Set Schedule & Discount
                                                               ↓
Customer Views Homepage → Fetch Active Sales → Display with Countdown → Shop Sale
                                                               ↓
Sale Expires → Automatically Hidden from Active Endpoint
```

---

## 🎯 Display Recommendations

### **Homepage Layout:**
- **Desktop**: Full-width banner above fold
- **Mobile**: Responsive banner with stacked countdown timer
- **Placement**: Between hero section and featured products

### **Banner Elements:**
- High-quality promotional image
- Large discount badge (e.g., "50% OFF")
- Countdown timer (Days:Hours:Minutes:Seconds)
- Clear CTA button ("Shop Flash Sale")
- Sale duration text ("Limited Time Offer")

### **Countdown Timer Design:**
- Use flip animation for number changes
- Show 4 segments: Days | Hours | Minutes | Seconds
- Use contrasting colors for visibility
- Make timer prominent but not overwhelming
- Add pulsing animation when < 1 hour remains

---

## 🔄 Real-Time Considerations

- Frontend should poll `/flash-sales/active` every 5-10 minutes
- Countdown timer runs on client-side (JS/React)
- Sync with server time on initial load
- Handle timezone conversions properly
- Auto-remove expired sales from display
- Consider showing "Coming Soon" for future sales (24 hours notice)

---

## 📈 Analytics Suggestions

Track these metrics for flash sales:
- Click-through rate on banner
- Conversion rate during sale
- Revenue per sale
- Average order value during flash sale
- Traffic spike analysis
- Most effective discount percentages
- Best performing time slots
