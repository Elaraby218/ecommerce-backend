# 🗺️ Admin Management Roadmap - Missing Features

This document outlines the specialized administrative pillars currently available in the backend but not yet implemented in the frontend. This serves as a roadmap for complete e-commerce operations.

---

## 1. 📦 Order Management
The heart of the store. This allows admins to process sales and track customer fulfillment.

### Core Features:
- **Orders Dashboard**: A listing of all orders with filtering by status (Pending, Paid, Shipped, etc.).
- **Status Control**: Manually move orders through the lifecycle (e.g., `CONFIRMED` -> `SHIPPED` -> `DELIVERED`).
- **Order Details**: View customer contact info, shipping address, and the specific items purchased.
- **Invoicing**: Simple print-ready view for packing slips or customer receipts.

---

## 2. 👥 User & Customer Directory
Manage the database of registered users and control account access.

### Core Features:
- **Customer List**: Browse all registered users.
- **Order History**: Click a user to see everything they have ever bought.
- **Access Control**:
  - **Account Status**: Toggle between `ACTIVE` and `SUSPENDED` (Banning).
  - **Role Management**: Promote users to `ADMIN` or demote to `USER`.

---

## 3. 🎫 Coupons & Marketing
Advanced discount rules to drive sales through promotional codes.

### Core Features:
- **Coupon Manager**: Create codes like `WELCOME20` or `SUMMER_SALE`.
- **Rules Engine**:
  - **Discount Type**: Set Fixed Amount (e.g., $10 off) or Percentage (e.g., 15% off).
  - **Restrictions**: Set minimum order totals, usage limits (e.g., first 100 users), and expiry dates.
- **Usage Tracking**: Monitor how many times each code has been successfully used.

---

## 4. 🖼️ Homepage & Content Builder
A "No-Code" way for admins to update the look and feel of the storefront.

### Core Features:
- **Announcement Bar**: Edit the scrolling alert text at the top of the site.
- **Hero Banners**: Upload and link the large images at the top of the homepage.
- **Section Ordering**: Change which categories or promotional blocks appear first on the landing page.

---

## 5. 🚛 Shipping & Logistics
Track the physical movement of products to the customer.

### Core Features:
- **Carrier Management**: Assign tracking numbers from carriers like DHL, Aramex, or local delivery teams.
- **Logistics Status**: Update the flow from `PICKED_UP` to `IN_TRANSIT` to `DELIVERED`.
- **Address Validation**: View precise delivery coordinates or instructions provided by the user.

---

> [!NOTE]
> All backend modules for these features are already active and secure. Implementation involves connecting the existing specialized endpoints to new UI pages.
