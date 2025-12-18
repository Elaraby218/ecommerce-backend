# 📡 Complete System API Schema Reference

This document provides the 100% complete schema description for every endpoint in the system, following the exact structure requested. 

**Global Prefix**: `/api`

---

## 🏗️ 0. App
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **GET** | `/api` | None required | `"Hello World!"` (Plain string) |

---

## 👥 3. User Management (Admin Only)
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **GET** | `/api/admin/users` | Query: `search`, `status`, `role`, `startDate`, `endDate` | `[{ "id": 1, "email": "...", "full_name": "...", "account_status": "ACTIVE", "role": "USER", "created_at": "ISO-Date" }]` |
| **GET** | `/api/admin/users/{userId}` | None required | `{ "id": 1, "email": "...", "full_name": "...", "account_status": "ACTIVE", "role": "USER", "addresses": [...], "orders": [...] }` |
| **PATCH** | `/api/admin/users/{userId}/suspend` | None required | `{ "id": 1, "account_status": "SUSPENDED" }` |
| **PATCH** | `/api/admin/users/{userId}/activate` | None required | `{ "id": 1, "account_status": "ACTIVE" }` |
| **POST** | `/api/admin/users/{userId}/force-logout`| None required | `{ "message": "User logged out from all devices." }` |
| **GET** | `/api/admin/users/{userId}/orders` | None required | `[{ "id": 101, "total_price": 250, "order_status": "PENDING", "created_at": "ISO-Date" }]` |
| **GET** | `/api/admin/users/{userId}/wishlist`| None required | `{ "items": [{ "id": 5, "product": { "name_en": "...", "price": 100 } }] }` |
| **GET** | `/api/admin/users/{userId}/cart` | None required | `{ "items": [{ "id": 12, "quantity": 2, "product": { "name_en": "...", "price": 50 } }] }` |

---

## 🔐 1. Authentication (Public)
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **POST** | `/api/auth/register` | `{ "email": "...", "fullName": "...", "password": "..." }` | `{ "id": 1, "email": "...", "full_name": "..." }` |
| **POST** | `/api/auth/login` | `{ "email": "...", "password": "..." }` | `{ "access_token": "JWT_STR", "user": { "id": 1, "role": "USER" } }` |
| **POST** | `/api/auth/logout` | None (Token in Header) | `{ "message": "Logged out successfully" }` |
| **POST** | `/api/auth/refresh` | None (Token in Header) | `{ "access_token": "NEW_JWT_STR" }` |

---

## 🛡️ 2. Admin Authentication
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **POST** | `/api/admin/auth/login` | `{ "email": "...", "password": "..." }` | `{ "access_token": "JWT_STR", "user": { "id": 1, "role": "ADMIN" } }` |
| **POST** | `/api/admin/auth/logout` | None (Token in Header) | `{ "message": "Logged out successfully" }` |

---

## 📂 4. Category Management
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **GET** | `/api/categories` | None required | `[{ "id": 1, "name_en": "Electronics", "subcategories": [{ "id": 2, "name_en": "Phones" }] }]` |
| **GET** | `/api/categories/{id}/subcategories` | None required | `[{ "id": 2, "name_en": "Phones", "category_id": 1 }]` |
| **POST** | `/api/admin/categories` | `{ "name_en": "...", "name_ar": "...", "image_url": "..." (opt) }` | `{ "id": 3, "name_en": "..." }` |
| **PATCH** | `/api/admin/categories/{id}` | `{ "name_en": "...", "name_ar": "...", "image_url": "..." }` (All Opt) | `{ "id": 3, "name_en": "Updated Name" }` |
| **DELETE** | `/api/admin/categories/{id}` | None required | `{ "id": 3, "message": "Deleted" }` |
| **POST** | `/api/admin/categories/{id}/image`| `FormData: { image: FILE }` | `{ "id": 3, "image_url": "..." }` |
| **POST** | `/api/admin/subcategories` | `{ "name_en": "...", "name_ar": "...", "category_id": 1 }` | `{ "id": 10, "name_en": "...", "category_id": 1 }` |
| **PATCH** | `/api/admin/subcategories/{id}` | `{ "name_en": "...", "name_ar": "..." }` (Opt) | `{ "id": 10, "name_en": "Updated" }` |
| **DELETE** | `/api/admin/subcategories/{id}` | None required | `{ "id": 10, "message": "Deleted" }` |

---

## 🧾 9. Orders
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **POST** | `/api/orders` | `{ "addressId": 1, "couponCode": "SUMMER10" (opt) }` | `{ "id": 500, "total_price": 450, "discount_amount": 50, "items": [...] }` |
| **GET** | `/api/orders` | None required | `[{ "id": 500, "total_price": 450, "order_status": "PENDING" }]` |
| **GET** | `/api/orders/{id}` | None required | `{ "id": 500, "total_price": 450, "items": [...], "status_history": [...] }` |
| **GET** | `/api/orders/{id}/status` | None required | `{ "status": "SHIPPED", "history": [...] }` |
| **GET** | `/api/admin/orders` | Query: `userId`, `status`, `paymentStatus`, `startDate`, `endDate` | `[{ "id": 500, "total_price": 450, "user": { "full_name": "..." } }]` |
| **GET** | `/api/admin/orders/{id}` | None required | `{ All order details, address, user, items, history }` |
| **GET** | `/api/admin/orders/{id}/history`| None required | `[{ "status": "PENDING", "created_at": "...", "admin": { "full_name": "..." } }]` |
| **PATCH** | `/api/admin/orders/{id}/status` | `{ "status": "DELIVERED" }` | `{ "id": 500, "order_status": "DELIVERED" }` |
| **POST** | `/api/admin/orders/{id}/note` | `{ "note": "Customer requested delivery after 5pm" }` | `{ "id": 1, "note": "...", "created_at": "..." }` |
| **POST** | `/api/admin/orders/{id}/refund` | None required | `{ "id": 500, "order_status": "CANCELLED", "payment_status": "REFUNDED" }` |

---

## 🏠 12. Homepage & Content
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **GET** | `/api/homepage` | None required | `{ "announcements": [...], "sections": [{ "type": "FEATURED", "products": [...] }] }` |
| **POST** | `/api/admin/content/announcements`| `{ "content_en": "...", "content_ar": "...", "is_active": true }` | `{ "id": 1, "content_en": "..." }` |
| **PATCH** | `/api/admin/content/announcements/{id}`| `{ "content_en": "...", "is_active": false }` (Opt) | `{ "id": 1, "is_active": false }` |
| **DELETE** | `/api/admin/content/announcements/{id}`| None required | `{ "id": 1, "message": "Deleted" }` |
| **POST** | `/api/admin/content/sections` | `{ "title_en": "New Arrivals", "type": "NEW", "display_order": 1 }` | `{ "id": 1, "title_en": "..." }` |
| **PATCH** | `/api/admin/content/sections/{id}`| `{ "title_en": "New Arrivals", "display_order": 1 }` (Opt) | `{ "id": 1, "title_en": "..." }` |
| **DELETE** | `/api/admin/content/sections/{id}`| None required | `{ "id": 1, "message": "Deleted" }` |

---

## 🛒 7. Cart Management
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **GET** | `/api/cart` | None required | `{ "items": [{ "id": 1, "quantity": 1, "product": {...} }], "total_amount": 299 }` |
| **POST** | `/api/cart/items` | `{ "productId": 1, "quantity": 1 }` | `{ "id": 1, "productId": 1, "quantity": 1 }` |
| **PATCH** | `/api/cart/items/{id}` | `{ "quantity": 5 }` | `{ "id": 1, "quantity": 5 }` |
| **DELETE** | `/api/cart/items/{id}` | None required | `{ "message": "Item removed" }` |
| **DELETE** | `/api/cart/clear` | None required | `{ "message": "Cart cleared" }` |

---

## 💳 11. Payments
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **POST** | `/api/payments/initiate` | `{ "orderId": 500, "method": "STRIPE" }` | `{ "paymentId": 202, "url": "STRIPE_CHECKOUT_URL" }` |
| **GET** | `/api/payments/status/{orderId}` | None required | `{ "orderId": 500, "payment_status": "PAID", "transaction_id": "tx_..." }` |
| **GET** | `/api/admin/payments` | None required | `[{ "id": 202, "order_id": 500, "amount": 450, "status": "SUCCESS" }]` |
| **GET** | `/api/admin/payments/{id}` | None required | `{ Full payment details, logs, transaction response }` |

---

## 📦 6. Inventory Management (Admin Only)
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **GET** | `/api/admin/inventory` | None required | `[{ "product_id": 1, "sku": "ABC", "stock_quantity": 50, "min_stock_threshold": 5 }]` |
| **GET** | `/api/admin/inventory/{id}` | None required | `{ "id": 1, "stock_quantity": 50, "logs": [...] }` |
| **PATCH** | `/api/admin/inventory/{id}/increase` | `{ "amount": 10 }` | `{ "id": 1, "stock_quantity": 60 }` |
| **PATCH** | `/api/admin/inventory/{id}/decrease` | `{ "amount": 2 }` | `{ "id": 1, "stock_quantity": 58 }` |
| **PATCH** | `/api/admin/inventory/{id}/threshold` | `{ "threshold": 10 }` | `{ "id": 1, "min_stock_threshold": 10 }` |

---

## ❤️ 8. Wishlist & Favorites
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **GET** | `/api/wishlist` | None required | `[{ "id": 1, "product": { "id": 5, "name_en": "..." } }]` |
| **POST** | `/api/wishlist/items` | `{ "productId": 5 }` | `{ "id": 1, "productId": 5 }` |
| **DELETE** | `/api/wishlist/items/{id}` | None required | `{ "message": "Removed from wishlist" }` |

---

## 📊 13. Reports & Analytics
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **GET** | `/api/admin/reports/dashboard` | None required | `{ revenue: {...}, orders: {...}, products: {...}, users: {...}, low_stock_alerts: [...] }` |
| **GET** | `/api/admin/reports/sales` | None required | `{ "total_sales": 15000, "by_category": [...] }` |
| **GET** | `/api/admin/reports/orders` | None required | `[{ "order_status": "PENDING", "_count": { "id": 15 } }, ...]` |
| **GET** | `/api/admin/reports/products` | None required | `{ "active_products": 450, "low_stock_items": 12 }` |
| **GET** | `/api/admin/reports/users` | None required | `[{ "account_status": "ACTIVE", "_count": { "id": 950 } }, ...]` |
| **GET** | `/api/admin/reports/top-products` | None required | `[{ "product_id": 1, "product_name": "...", "total_sold": 100 }]` |
| **GET** | `/api/admin/reports/revenue-over-time`| None required | `[{ "date": "2023-10-01", "revenue": 1500, "orders": 5 }, ...]` |

---

## 🛡️ 14. Admin Logs
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **GET** | `/api/admin/logs` | None required | `[{ "id": 1, "action": "PRODUCT_UPDATE", "admin": { "full_name": "Admin" }, "created_at": "..." }]` |

---

## 🛍️ 5. Product Management
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **GET** | `/api/products` | Query: `category`, `minPrice`, `maxPrice`, `brand`, `status` | `[{ "id": 1, "name_en": "...", "price": 299, "average_rating": 4.5, "images": [...] }]` |
| **GET** | `/api/products/search` | Query: `q` (Required) | `[{ "id": 1, "name_en": "Matched Name", ... }]` |
| **GET** | `/api/products/{id}` | None required | `{ Detailed product, images, reviews, attributes, inventory }` |
| **POST** | `/api/admin/products` | `{ "name_en": "...", "price": 299, "sku": "...", "category_id": 1, ... }` | `{ "id": 1, "sku": "...", "status": "ACTIVE" }` |
| **PATCH** | `/api/admin/products/{id}` | `{ "price": 350, "status": "INACTIVE" }` (Opt) | `{ "id": 1, "price": 350 }` |
| **DELETE** | `/api/admin/products/{id}` | None required | `{ "id": 1, "is_deleted": true }` |
| **PATCH** | `/api/admin/products/{id}/status` | `{ "status": "DRAFT" }` | `{ "id": 1, "status": "DRAFT" }` |

---

## 🖼️ 15. Product Images
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **GET** | `/api/products/{id}/images` | None required | `[{ "url": "...", "is_primary": true, "display_order": 1 }]` |
| **POST** | `/api/admin/products/{id}/images`| `FormData: { image: FILE, alt_text: "...", is_primary: true }` | `{ "id": 50, "url": "..." }` |
| **PATCH** | `/api/admin/products/images/{id}` | `{ "alt_text": "New description", "display_order": 2 }` | `{ "id": 50, "alt_text": "Updated" }` |
| **DELETE** | `/api/admin/products/images/{id}` | None required | `{ "id": 50, "message": "Deleted" }` |
| **PATCH** | `/api/admin/products/images/{id}/primary`| None required | `{ "id": 50, "is_primary": true }` (Others set to false) |

---

## ⭐ 16. Reviews & Ratings
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **GET** | `/api/products/{id}/reviews` | None required | `[{ "rating": 5, "comment": "Great!", "user": { "full_name": "..." } }]` |
| **POST** | `/api/products/{id}/reviews` | `{ "rating": 5, "comment": "..." }` | `{ "id": 10, "status": "PENDING" }` |
| **GET** | `/api/reviews/my` | None required | `[{ "id": 10, "product": { "name_en": "..." }, "status": "PENDING" }]` |
| **PATCH** | `/api/reviews/{id}` | `{ "rating": 4, "comment": "Changed my mind" }` | `{ "id": 10, "rating": 4 }` |
| **DELETE** | `/api/reviews/{id}` | None required | `{ "id": 10, "message": "Deleted" }` |
| **GET** | `/api/admin/reviews` | Query: `status` (Opt) | `[{ "id": 10, "status": "PENDING", "user": {...}, "product": {...} }]` |
| **PATCH** | `/api/admin/reviews/{id}/moderate` | `{ "status": "APPROVED", "admin_note": "..." }` | `{ "id": 10, "status": "APPROVED" }` |
| **PATCH** | `/api/admin/reviews/{id}/approve` | None required | `{ "id": 10, "status": "APPROVED" }` |
| **PATCH** | `/api/admin/reviews/{id}/reject` | None required | `{ "id": 10, "status": "REJECTED" }` |
| **DELETE** | `/api/admin/reviews/{id}` | None required | `{ "id": 10, "message": "Permanently deleted" }` |

---

## 🚚 17. Shipping & Delivery
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **GET** | `/api/orders/{id}/shipment` | None required | `{ "carrier": "DHL", "tracking_number": "123", "status": "IN_TRANSIT" }` |
| **POST** | `/api/admin/orders/{id}/shipment` | `{ "carrier": "DHL", "tracking_number": "123" }` | `{ "id": 1, "carrier": "DHL", "status": "PENDING" }` |
| **PATCH** | `/api/admin/shipments/{id}` | `{ "status": "DELIVERED", "tracking_number": "456" }` (Opt) | `{ "id": 1, "status": "DELIVERED" }` |
| **GET** | `/api/admin/shipments` | None required | `[{ "id": 1, "order_id": 500, "carrier": "DHL", "status": "DELIVERED" }]` |

---

## 🎟️ 18. Coupons & Promotions
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **POST** | `/api/coupons/validate` | `{ "code": "SUMMER10", "order_total": 500 }` | `{ "valid": true, "discount_amount": 50, "final_amount": 450 }` |
| **GET** | `/api/admin/coupons` | None required | `[{ "id": 1, "code": "SUMMER10", "is_active": true }]` |
| **POST** | `/api/admin/coupons` | `{ "code": "...", "discount_type": "PERCENTAGE", "discount_value": 10, ... }` | `{ "id": 1, "code": "...", "is_active": true }` |
| **GET** | `/api/admin/coupons/{id}` | None required | `{ All coupon details, usage limits, dates }` |
| **PATCH** | `/api/admin/coupons/{id}` | `{ "is_active": false, "usage_limit": 200 }` (Opt) | `{ "id": 1, "is_active": false }` |
| **DELETE** | `/api/admin/coupons/{id}` | None required | `{ "id": 1, "message": "Deleted" }` |
| **GET** | `/api/admin/coupons/{id}/usage` | None required | `{ "total_uses": 50, "total_discount_given": 2500 }` |

---

## 🏷️ 19. Product Attributes
| Method | Path | Request Body | Response JSON |
|:---|:---|:---|:---|
| **GET** | `/api/products/{id}/attributes` | None required | `[{ "id": 1, "name": "Color", "value": "Blue" }]` |
| **GET** | `/api/attributes/names` | None required | `["Color", "Size", "Material"]` |
| **GET** | `/api/attributes/values` | Query: `name` (Required) | `["Blue", "Red", "Green"]` (for Color) |
| **POST** | `/api/admin/products/{id}/attributes`| `{ "name": "Color", "value": "Blue" }` | `{ "id": 1, "name": "Color", "value": "Blue" }` |
| **PATCH** | `/api/admin/products/attributes/{id}`| `{ "value": "Midnight Blue" }` (Opt) | `{ "id": 1, "value": "Midnight Blue" }` |
| **DELETE** | `/api/admin/products/attributes/{id}`| None required | `{ "id": 1, "message": "Deleted" }` |
