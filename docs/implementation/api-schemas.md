# 📄 API Schema Master Reference

This document provides the exact **Request Body (JSON)** and **Response Structure** for every endpoint in the system. Use this as your primary data contract for frontend development.

---

## 🔐 1. Authentication

### **User Login**
- **Method**: `POST`
- **Path**: `/api/auth/login`
- **Request Body**:
  ```json
  {
    "email": "string (Required, Email)",
    "password": "string (Required)"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "access_token": "string (JWT)",
    "user": { "id": 1, "email": "...", "role": "USER" }
  }
  ```

### **User Registration**
- **Method**: `POST`
- **Path**: `/api/auth/register`
- **Request Body**:
  ```json
  {
    "email": "string (Required, Email)",
    "fullName": "string (Required)",
    "password": "string (Required, Min 6 chars)"
  }
  ```
- **Response (201 Created)**: Same as Login or User Profile.

---

## 🛍️ 2. Product Management

### **Get Product Detail**
- **Method**: `GET`
- **Path**: `/api/products/:id`
- **Response (200 OK)**:
  ```json
  {
    "id": 1,
    "name_en": "string",
    "price": 299.99,
    "discount_price": 249.99,
    "brand": "string",
    "status": "ACTIVE",
    "average_rating": 4.5,
    "review_count": 12,
    "images": [
      { "url": "...", "is_primary": true, "display_order": 1 }
    ],
    "reviews": [
      { "rating": 5, "comment": "...", "user": { "full_name": "..." } }
    ],
    "attributes": [
      { "name": "Color", "value": "Space Gray" }
    ],
    "category": { "name_en": "..." },
    "inventory": { "stock_quantity": 50 }
  }
  ```

### **Create Product (Admin)**
- **Method**: `POST`
- **Path**: `/api/admin/products`
- **Request Body**:
  ```json
  {
    "name_en": "string (Required)",
    "name_ar": "string (Required)",
    "description_en": "string (Required)",
    "description_ar": "string (Required)",
    "price": "number (Required)",
    "discount_price": "number (Optional)",
    "sku": "string (Required, Unique)",
    "brand": "string (Optional)",
    "category_id": "number (Required)",
    "subcategory_id": "number (Required)",
    "status": "ACTIVE | DRAFT | INACTIVE (Optional)",
    "initial_stock": "number (Optional, Default 0)",
    "min_stock_threshold": "number (Optional, Default 5)"
  }
  ```

---

## 🛒 3. Orders & Checkout

### **Create Order (Checkout)**
- **Method**: `POST`
- **Path**: `/api/orders`
- **Request Body**:
  ```json
  {
    "addressId": "number (Required)",
    "couponCode": "string (Optional)"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "id": 123,
    "total_price": 500.00,
    "discount_amount": 50.00,
    "order_status": "PENDING",
    "items": [
      { "product_id": 1, "quantity": 2, "price_at_purchase": 250.00 }
    ]
  }
  ```

---

## 📊 4. Analytics & Reports (Admin)

### **Dashboard Statistics**
- **Method**: `GET`
- **Path**: `/api/admin/reports/dashboard`
- **Response (200 OK)**:
  ```json
  {
    "revenue": { "total": 50000, "discount": 2000, "net": 48000 },
    "orders": { "total": 150, "pending": 10, "completed": 140 },
    "products": { "total": 500, "active": 450, "lowStock": 15 },
    "users": { "total": 1000, "active": 950 },
    "lowStockAlerts": [
        { "id": 1, "sku": "...", "stock": 2, "threshold": 5 }
    ]
  }
  ```

### **Revenue Trends**
- **Method**: `GET`
- **Path**: `/api/admin/reports/revenue-over-time`
- **Response (200 OK)**:
  ```json
  [
    { "date": "2023-10-01", "revenue": 1500 },
    { "date": "2023-10-02", "revenue": 1850 }
  ]
  ```

---

## 🎟️ 5. Coupons

### **Create Coupon (Admin)**
- **Method**: `POST`
- **Path**: `/api/admin/coupons`
- **Request Body**:
  ```json
  {
    "code": "string (Required, Unique)",
    "discount_type": "PERCENTAGE | FIXED_AMOUNT (Required)",
    "discount_value": "number (Required)",
    "min_order_value": "number (Optional)",
    "max_discount": "number (Optional, for percentage)",
    "usage_limit": "number (Optional, null = unlimited)",
    "start_date": "string (ISO Date, Required)",
    "end_date": "string (ISO Date, Required)",
    "is_active": "boolean (Optional, Default true)"
  }
  ```

---

## ⭐ 6. Reviews

### **Submit Review (User)**
- **Method**: `POST`
- **Path**: `/api/products/:productId/reviews`
- **Request Body**:
  ```json
  {
    "rating": "number (1-5, Required)",
    "comment": "string (Optional)"
  }
  ```

---

## 🚚 7. Shipments

### **Create Shipment (Admin)**
- **Method**: `POST`
- **Path**: `/api/admin/orders/:id/shipment`
- **Request Body**:
  ```json
  {
    "carrier": "string (Required, e.g. DHL)",
    "tracking_number": "string (Optional)",
    "status": "PENDING (Default)"
  }
  ```

---

## 🛡️ 8. User Security (Admin)

### **Suspend User**
- **Method**: `PATCH`
- **Path**: `/api/admin/users/:id/suspend`
- **Response (200 OK)**:
  ```json
  { "message": "User suspended successfully", "status": "SUSPENDED" }
  ```

---

## 💡 Implementation Notes
- **Empty Fields**: Optional fields not provided in request will be ignored or set to DB defaults.
- **Date Formats**: All dates are returned as **ISO 8601 strings** (UTC).
- **Price Format**: Returned as **Numbers** (Floats) with 2 decimal precision.
- **Error Responses**:
  ```json
  {
    "statusCode": 400,
    "message": ["sku must be unique", "price must be a number"],
    "error": "Bad Request"
  }
  ```
