# API Endpoints Comparison - Upload Methods

## Products Image Upload

### Presign
```
POST /admin/products/:productId/images
Body: { filename: string, mime: string }
Response: { uploadUrl: string, key: string, expiresIn: number }
```

### Complete
```
POST /admin/products/:productId/images/complete
Body: { key: string, filename: string, mime: string, size: number }
Response: ProductImage record
```

---

## Categories Image Upload

### Presign
```
POST /admin/categories/:categoryId/image
Body: { filename: string, mime: string }
Response: { uploadUrl: string, key: string, expiresIn: number }
```

### Complete
```
POST /admin/categories/:categoryId/image/complete
Body: { key: string, filename: string, mime: string, size: number }
Response: Updated Category record
```

---

## Homepage Sections Image Upload (NOW MATCHES!)

### Presign
```
POST /admin/content/sections/:id/image
Body: { filename: string, mime: string }
Response: { uploadUrl: string, key: string, expiresIn: number }
```

### Complete
```
POST /admin/content/sections/:id/image/complete
Body: { key: string, filename: string, mime: string, size: number }
Response: HomepageSectionImage record
```

---

## ✅ All Three Now Use Identical Pattern!

1. **Presign endpoint**: Returns `uploadUrl`, `key`, and `expiresIn`
2. **Complete endpoint**: Creates database record with image metadata
3. **MIME validation**: `image/jpeg`, `image/png`, `image/webp`
4. **S3 Storage**: All use Supabase S3 with presigned URLs
5. **No direct multipart upload**: All use 2-step presigned URL flow

The only difference:
- Products: Multiple images per product
- Categories: 1 image per category
- **Homepage Sections: Max 3 images per section**
