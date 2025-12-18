# 🌐 API Endpoints Master Reference

This document provides a comprehensive list of all endpoints available in the system. The global prefix for all endpoints is `/api`.

---

## 🔐 1. Authentication
Endpoints for user registration and session management.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| POST | `/api/auth/register` | None | Create a new user account |
| POST | `/api/auth/login` | None | User login (returns JWT) |
| POST | `/api/admin/auth/login` | None | Admin login (returns JWT) |
| POST | `/api/admin/auth/logout` | Admin | Invalidate admin session |

---

## 👤 2. User Profiles
Manage personal information.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| GET | `/api/users/profile` | User | Get logged-in user details |
| PATCH | `/api/users/profile` | User | Update profile information |

---

## 👥 3. Admin User Management
Control accounts and view customer data.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| GET | `/api/admin/users` | Admin | List users with filters (search, status, role, dates) |
| GET | `/api/admin/users/:userId` | Admin | Get full user profile |
| PATCH | `/api/admin/users/:userId/suspend` | Admin | Suspend user account |
| PATCH | `/api/admin/users/:userId/activate` | Admin | Restore suspended account |
| POST | `/api/admin/users/:userId/force-logout`| Admin | Invalidate all tokens for user |
| GET | `/api/admin/users/:userId/orders` | Admin | View user's order history |
| GET | `/api/admin/users/:userId/cart` | Admin | View user's current shopping cart |
| GET | `/api/admin/users/:userId/wishlist`| Admin | View user's current wishlist |

---

## 📂 4. Categories & Catalog
Manage the hierarchical structure of the store.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| GET | `/api/categories` | None | List categories with subcategories |
| POST | `/api/admin/categories` | Admin | Create a new category |
| PATCH | `/api/admin/categories/:id` | Admin | Update category details |
| DELETE | `/api/admin/categories/:id` | Admin | Soft-delete a category |
| POST | `/api/admin/categories/:id/image`| Admin | Upload category icon/image |
| POST | `/api/admin/subcategories` | Admin | Add subcategory to category |
| DELETE | `/api/admin/subcategories/:id`| Admin | Delete a subcategory |

---

## 🛍️ 5. Products
Core product management and public catalog.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| GET | `/api/products` | None | List product cards (filters: category, price, brand) |
| GET | `/api/products/:id` | None | Get full product detail (incl. images/reviews/attribs) |
| GET | `/api/products/search`| None | Search products by term |
| POST | `/api/admin/products` | Admin | Create a new product |
| PATCH | `/api/admin/products/:id` | Admin | Update product information |
| PATCH | `/api/admin/products/:id/status`| Admin | Update status (DRAFT, ACTIVE, INACTIVE) |
| DELETE| `/api/admin/products/:id` | Admin | Soft-delete a product |

---

## 🖼️ 6. Product Images
Multimedia management.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| GET | `/api/products/:productId/images` | None | List public images for product |
| POST | `/api/admin/products/:productId/images`| Admin | Upload image (supports ordering and primary) |
| PATCH | `/api/admin/products/images/:id` | Admin | Update image metadata (alt-text, order) |
| PATCH | `/api/admin/products/images/:id/primary`| Admin | Set specific image as the primary view |
| DELETE| `/api/admin/products/images/:id` | Admin | Delete an image file and record |

---

## 🏷️ 7. Product Attributes
Variant management (Size, Color, etc.).

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| GET | `/api/products/:productId/attributes` | None | List all attributes for a product |
| GET | `/api/attributes/names` | None | List all unique attribute names (for filters) |
| GET | `/api/attributes/values` | None | List unique values for a specific name |
| POST | `/api/admin/products/:productId/attributes`| Admin | Add a new attribute to a product |
| PATCH | `/api/admin/products/attributes/:id` | Admin | Update attribute name or value |
| DELETE| `/api/admin/products/attributes/:id` | Admin | Remove an attribute |

---

## 📦 8. Inventory Control
Stock and threshold management.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| GET | `/api/admin/inventory` | Admin | Master inventory list with low-stock flags |
| GET | `/api/admin/inventory/:id` | Admin | Detailed stock history for a product |
| PATCH | `/api/admin/inventory/:id/increase` | Admin | Manually add stock |
| PATCH | `/api/admin/inventory/:id/decrease` | Admin | Manually subtract stock |
| PATCH | `/api/admin/inventory/:id/threshold` | Admin | Set low-stock alert level |

---

## 🛒 9. Shopping Cart
User cart persistence.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| GET | `/api/cart` | User | View current items and total |
| POST | `/api/cart/items` | User | Add product to cart |
| PATCH | `/api/cart/items/:id` | User | Update quantity |
| DELETE | `/api/cart/items/:id` | User | Remove item from cart |
| DELETE | `/api/cart/clear` | User | Clear entire cart |

---

## ❤️ 10. Wishlist
Customer favorites.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| GET | `/api/wishlist` | User | List saved products |
| POST | `/api/wishlist/items` | User | Add product to wishlist |
| DELETE | `/api/wishlist/items/:id`| User | Remove from wishlist |

---

## 🧾 11. Orders & Fulfillment
Transactional operations and management.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| POST | `/api/orders` | User | **Create Order (Checkout)** - Accepts couponCode |
| GET | `/api/orders` | User | View my order history |
| GET | `/api/orders/:id` | User | Get order details |
| GET | `/api/orders/:id/status`| User | Public tracking status |
| GET | `/api/admin/orders` | Admin | Master order list (filtered by user/status/dates) |
| GET | `/api/admin/orders/:id` | Admin | Full order command center details |
| PATCH | `/api/admin/orders/:id/status`| Admin | Update fulfillment status (SHIPPED, DELIVERED) |
| POST | `/api/admin/orders/:id/note` | Admin | Add internal admin note to order |
| POST | `/api/admin/orders/:id/refund`| Admin | Process refund for order |
| GET | `/api/admin/orders/:id/history`| Admin | View full status audit timeline |

---

## 💳 12. Payments
Payment processing.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| POST | `/api/payments/initiate` | User | Get session for provider (Stripe/PayPal) |
| GET | `/api/payments/status/:id` | User | Check status of a specific payment |
| GET | `/api/admin/payments` | Admin | View all payment transactions |

---

## 🚚 13. Shipments
Logistic tracking.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| GET | `/api/orders/:id/shipment` | User | Get shipment details for my order |
| POST | `/api/admin/orders/:id/shipment` | Admin | Create shipment (assign carrier) |
| PATCH | `/api/admin/shipments/:id` | Admin | Update tracking # or status |
| GET | `/api/admin/shipments` | Admin | Master logs of all shipments |

---

## 🎟️ 14. Coupons & Promotions
Marketing management.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| POST | `/api/coupons/validate` | User | Check if coupon code applies to cart total |
| GET | `/api/admin/coupons` | Admin | List all created coupons |
| GET | `/api/admin/coupons/:id` | Admin | View coupon details |
| POST | `/api/admin/coupons` | Admin | Create a new promotion |
| PATCH | `/api/admin/coupons/:id` | Admin | Edit coupon limits or dates |
| DELETE | `/api/admin/coupons/:id` | Admin | Delete a coupon |
| GET | `/api/admin/coupons/:id/usage`| Admin | Detailed usage report for a code |

---

## ⭐ 15. Reviews & Ratings
Customer feedback and moderation.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| GET | `/api/products/:productId/reviews` | None | List approved reviews for a product |
| POST | `/api/products/:productId/reviews` | User | Submit a new review (pending) |
| GET | `/api/reviews/my` | User | View all my submitted feedback |
| PATCH | `/api/reviews/:id` | User | Update my review content |
| DELETE | `/api/reviews/:id` | User | Delete my review |
| GET | `/api/admin/reviews` | Admin | Moderation queue (filters by status) |
| PATCH | `/api/admin/reviews/:id/moderate` | Admin | Set status manually |
| PATCH | `/api/admin/reviews/:id/approve` | Admin | Fast-approve review |
| PATCH | `/api/admin/reviews/:id/reject` | Admin | Fast-reject review |
| DELETE | `/api/admin/reviews/:id` | Admin | Force delete any review |

---

## 📊 16. Reports & Dashboards
Advanced business intelligence.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| GET | `/api/admin/reports/dashboard` | Admin | Executive summary (Revenue, Orders, Products) |
| GET | `/api/admin/reports/sales` | Admin | Detailed sales volume report |
| GET | `/api/admin/reports/orders` | Admin | Order conversion metrics |
| GET | `/api/admin/reports/products` | Admin | Catalog performance stats |
| GET | `/api/admin/reports/top-products` | Admin | Best sellers (Last 30 days) |
| GET | `/api/admin/reports/revenue-over-time`| Admin | Daily revenue trend data |

---

## 🏠 17. Storefront Content (CMS)
Dynamic management of the live site.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| GET | `/api/homepage` | None | Get banners and featured sections |
| POST | `/api/admin/content/announcements`| Admin | Manage site-wide alert banners |
| POST | `/api/admin/content/sections` | Admin | CRUD homepage sections (Featured/New/Sale) |

---

## 🛡️ 18. Admin Audit Logs
Tracking all sensitive administrative actions.

| Method | Path | Auth | Description |
|:---|:---|:---|:---|
| GET | `/api/admin/logs` | Admin | View who changed what in the admin panel |

---

## 🚀 Legend
- **Method**: REST HTTP Verb.
- **Path**: Complete URL path (prefix `/api` included).
- **Auth**:
  - `None`: No authorization required.
  - `User`: Requires valid User JWT token.
  - `Admin`: Requires valid Admin JWT token.
