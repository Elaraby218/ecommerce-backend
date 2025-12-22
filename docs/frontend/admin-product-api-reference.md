# 🛠️ Admin Product Management - API Reference

This document provides the technical details required for the frontend to integrate product management features.

---

## 1. Get All Products (Admin)
Fetches all products in the system, including "hidden" (Inactive) and "retired" (Soft-deleted) ones.

- **Endpoint**: `GET /api/admin/products`
- **Auth**: `Bearer Token` (Admin Required)
- **Response**: `200 OK`
- **Payload**: Array of Product objects including `is_deleted` and `status` flags.

---

## 2. Create Product
Starts the product lifecycle by creating the base record and initial inventory.

- **Endpoint**: `POST /api/admin/products`
- **Auth**: `Bearer Token` (Admin Required)
- **Request Body**:
```json
{
  "name_en": "String (Required)",
  "name_ar": "String (Required)",
  "description_en": "String (Required)",
  "description_ar": "String (Required)",
  "price": "Number (Required, Min 0)",
  "discount_price": "Number (Optional, Min 0)",
  "sku": "String (Required, Unique)",
  "brand": "String (Optional)",
  "category_id": "Integer (Required)",
  "subcategory_id": "Integer (Required)",
  "status": "Enum (Optional: ACTIVE, INACTIVE. Default: ACTIVE)",
  "initial_stock": "Integer (Optional, Min 0, Default: 0)",
  "min_stock_threshold": "Integer (Optional, Min 0, Default: 5)"
}
```

- **Validation Rules**:
    - `name_en/ar`: Cannot be empty.
    - `price`: Must be a positive decimal/number.
    - `sku`: Alpha-numeric unique identifier.
    - `category_id`: Must exist in system.

---

## 3. Update Product Detail
Modify specific fields of an existing product.

- **Endpoint**: `PATCH /api/admin/products/:productId`
- **Auth**: `Bearer Token` (Admin Required)
- **Request Body**: Partial of **Create Product** (All fields optional).

---

## 4. Update Product Status (Toggle Visibility)
Quickly hide/show a product without deleting it.

- **Endpoint**: `PATCH /api/admin/products/:productId/status`
- **Auth**: `Bearer Token` (Admin Required)
- **Request Body**:
```json
{
  "status": "ACTIVE" | "INACTIVE"
}
```

---

## 5. Soft Delete Product (Retirement)
Marks the product as deleted. It will remain in the database for historical order records but will be hidden from the storefront.

- **Endpoint**: `DELETE /api/admin/products/:productId`
- **Auth**: `Bearer Token` (Admin Required)
- **Response**: `200 OK`
- **Behavior**: Sets `is_deleted: true` and `status: INACTIVE`.

---

## 6. Media Management

### Upload Image (3-Step Process)

1.  **Request Presigned URL**
    - **Endpoint**: `POST /api/admin/products/:productId/images`
    - **Auth**: `Bearer Token` (Admin Required)
    - **Body**:
      ```json
      {
        "filename": "image.jpg",
        "mime": "image/jpeg"
      }
      ```
    - **Response**: Returns `uploadUrl`, `key`, and `expiresIn`.

2.  **Upload to Storage**
    - **Method**: `PUT`
    - **URL**: Use the `uploadUrl` from Step 1.
    - **Headers**: Set `Content-Type` to the same `mime` type used in Step 1.
    - **Body**: Binary file data.

3.  **Complete Upload**
    - **Endpoint**: `POST /api/admin/products/:productId/images/complete`
    - **Auth**: `Bearer Token` (Admin Required)
    - **Body**:
      ```json
      {
        "key": "The key from Step 1",
        "filename": "image.jpg",
        "mime": "image/jpeg",
        "size": 12345,
        "is_primary": true,
        "alt_text": "Optional description",
        "display_order": 0
      }
      ```

### Manage Images
- **Set Primary**: `PATCH /api/admin/products/images/:imageId/primary`
- **Update Alt Text**: `PATCH /api/admin/products/images/:imageId`
- **Delete Image**: `DELETE /api/admin/products/images/:imageId`
