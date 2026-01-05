# Homepage Sections Image Upload - Fixed Implementation

## Changes Made

### Problem
The homepage sections had TWO different image upload methods:
1. Presigned URL method (like products/categories)
2. Direct multipart upload method (NOT used by products/categories)

This was causing confusion and upload failures from the frontend.

### Solution
**Removed the direct upload method** and kept ONLY the presigned URL method to match exactly how products and categories handle image uploads.

### Updated Files
1. `src/content/content.controller.ts`
   - ✅ Added MIME type validation to presign endpoint (like categories)
   - ✅ Added `@HttpCode(200)` decorator (like categories)
   - ✅ Removed direct upload endpoint `POST /admin/content/sections/:id/upload`
   - ✅ Cleaned up unused imports

2. `src/content/content.service.ts`
   - ✅ Commented out `directUploadSectionImage()` method (no longer used)
   - ✅ Kept presigned URL methods: `getUploadPresignSection()` and `completeSectionImageUpload()`

---

## How to Upload Images (Same as Products/Categories)

### Step 1: Get Presigned URL
**Endpoint:** `POST /admin/content/sections/:id/image`

**Request Body:**
```json
{
  "filename": "hero-banner.jpg",
  "mime": "image/jpeg"
}
```

**Allowed MIME types:**
- `image/jpeg`
- `image/png`
- `image/webp`

**Response:**
```json
{
  "uploadUrl": "https://supabase-s3-url.com/...",
  "key": "homepage-sections/1/1234567890-hero-banner.jpg",
  "expiresIn": 300
}
```

### Step 2: Upload to S3
Use the `uploadUrl` from Step 1 to upload your image file directly to S3.

**Method:** `PUT`  
**URL:** Use the `uploadUrl` from Step 1  
**Headers:**
```
Content-Type: image/jpeg  (or image/png, image/webp)
```
**Body:** Raw image file (binary)

### Step 3: Complete Upload
After successfully uploading to S3, notify the backend to create the database record.

**Endpoint:** `POST /admin/content/sections/:id/image/complete`

**Request Body:**
```json
{
  "key": "homepage-sections/1/1234567890-hero-banner.jpg",
  "filename": "hero-banner.jpg",
  "mime": "image/jpeg",
  "size": 245678
}
```

**Response:** Returns the created `HomepageSectionImage` record
```json
{
  "id": 1,
  "section_id": 1,
  "image_url": "homepage-sections/1/1234567890-hero-banner.jpg",
  "image_filename": "hero-banner.jpg",
  "image_mime": "image/jpeg",
  "image_size": 245678,
  "display_order": 0,
  "created_at": "2025-01-01T12:00:00.000Z"
}
```

---

## Additional Image Management Endpoints

### Get Section with Images
**GET** `/admin/content/sections/:id`

Returns the section with all its images (up to 3).

### Delete Image
**DELETE** `/admin/content/sections/:sectionId/images/:imageId`

Deletes an image from both the database and S3.

### Update Image Order
**PATCH** `/admin/content/sections/:sectionId/images/:imageId/order`

**Request Body:**
```json
{
  "display_order": 2
}
```

Changes the display order of an image.

---

## Image Limits
- **Maximum images per section:** 3
- **Validation:** The presign endpoint will reject requests if section already has 3 images

---

## Comparison with Products/Categories

| Feature | Products | Categories | Homepage Sections |
|---------|----------|------------|-------------------|
| Presign URL | ✅ | ✅ | ✅ |
| Complete Upload | ✅ | ✅ | ✅ |
| Direct Multipart Upload | ❌ | ❌ | ❌ (removed) |
| MIME Validation | ✅ | ✅ | ✅ |
| S3 Storage | ✅ | ✅ | ✅ |
| Max Images | Multiple | 1 | 3 |

**Homepage sections now use the exact same upload pattern as products and categories!**

---

## Frontend Implementation Example

```typescript
async function uploadSectionImage(sectionId: number, file: File) {
  // Step 1: Get presigned URL
  const presignResponse = await fetch(`/admin/content/sections/${sectionId}/image`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      filename: file.name,
      mime: file.type
    })
  });
  
  const { uploadUrl, key } = await presignResponse.json();
  
  // Step 2: Upload to S3
  await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type
    },
    body: file
  });
  
  // Step 3: Complete upload
  const completeResponse = await fetch(`/admin/content/sections/${sectionId}/image/complete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      key: key,
      filename: file.name,
      mime: file.type,
      size: file.size
    })
  });
  
  return await completeResponse.json();
}
```

---

## Testing with Postman

### 1. Get Presigned URL
```
POST http://localhost:3000/admin/content/sections/1/image
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "filename": "test-image.jpg",
  "mime": "image/jpeg"
}
```

### 2. Upload to S3 (use returned uploadUrl)
```
PUT <uploadUrl from step 1>
Content-Type: image/jpeg
Body: Select file (binary)
```

### 3. Complete Upload
```
POST http://localhost:3000/admin/content/sections/1/image/complete
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "key": "homepage-sections/1/1234567890-test-image.jpg",
  "filename": "test-image.jpg",
  "mime": "image/jpeg",
  "size": 123456
}
```

---

## Summary
✅ Homepage sections now use **ONLY presigned URL upload** (same as products/categories)  
✅ Removed confusing direct upload endpoint  
✅ Added proper MIME type validation  
✅ Matches the exact pattern used throughout the rest of the application  
✅ Maximum 3 images per section enforced
