# 🔄 End-to-End Ordering Workflow Guide

This guide details the lifecycle of a purchase, from the initial click by a Customer to the final delivery confirmation by the Admin.

---

## 🛒 1. The Customer's Journey (Frontend)

### **Step A: Discovery & Carting**
1.  **Search**: User finds products via `GET /api/products/search?q=...`.
2.  **Selection**: User views detail `GET /api/products/:id` (Reviewing images, specs, and price).
3.  **Add to Cart**: `POST /api/cart/items` with `productId` and `quantity`.

### **Step B: Checkout Preparation**
1.  **Review Cart**: `GET /api/cart` shows items and calculated subtotal.
2.  **Applied Discounts**: (Optional) User applies a code via `POST /api/coupons/validate`.
3.  **Finalize Decision**: User picks a shipping address (Address ID).

### **Step C: Order Creation (The Contract)**
1.  **Place Order**: `POST /api/orders` (Request: `addressId`, `couponCode`).
    - **Backend Action**: Stock is checked, items are moved from Cart to OrderItems, Coupon is marked as used, and an Order is created in `PENDING` status.
2.  **Response**: The system returns the `Order ID`.

### **Step D: Payment Processing**
1.  **Pay**: User triggers `POST /api/payments/initiate` with `orderId`.
2.  **Handoff**: System returns a payment provider URL (e.g., Stripe Checkout).
3.  **Verification**: After payment, the user is redirected back, and the Frontend polls `GET /api/payments/status/{orderId}` to confirm success.

### **Step E: Post-Purchase**
1.  **Tracking**: User monitors progress via `GET /api/orders/{id}/status`.
2.  **Feedback**: Once delivered, User submits a Review: `POST /api/products/{id}/reviews`.

---

## 🛠️ 2. The Admin's Journey (Admin Panel)

### **Step A: Awareness & Audit**
1.  **Alert**: New order appears in the **Dashboard** (`GET /api/reports/dashboard`) under "Recent Orders".
2.  **Scrutiny**: Admin opens **Order Details** (`GET /api/admin/orders/:id`).
    - **Inventory Check**: Admin verifies stock availability via the "Product Details" link on the items.
    - **Payment Audit**: Admin confirms `payment_status` is `PAID` via the Payments module.

### **Step B: Order Fulfillment**
1.  **Confirmation**: Admin updates status to `CONFIRMED` or `PROCESSING` via `PATCH /api/admin/orders/:id/status`.
2.  **Preparation**: Staff picks and packs items.
3.  **Add Admin Note**: (Optional) `POST /api/admin/orders/:id/note` (e.g., "Wrapped in fragile packaging").

### **Step C: Logistics & Shipping**
1.  **Ship**: Admin creates a shipment: `POST /api/admin/orders/:id/shipment` (Inputting Carrier name like DHL).
2.  **Track**: Admin attaches the tracking number via `PATCH /api/admin/shipments/:id`.
3.  **Handoff**: Admin changes order status to `SHIPPED`. The system automatically updates the customer's view.

### **Step D: Delivery & Closing**
1.  **Deliver**: Once courier confirms delivery, Admin sets status to `DELIVERED`.
2.  **Revenue Recognition**: The transaction now fully contributes to the "Net Revenue" charts in `Reports`.

### **Step E: Exception Handling**
- **Cancellation**: If user requests cancel, Admin uses `POST /api/admin/orders/:id/refund` (Triggers status change and payment reversal if integrated).

---

## 📊 Summary of Status Transitions

| Status | Who Triggers it? | Meaning |
|:---|:---|:---|
| `PENDING` | System (Auto) | Order created, awaiting payment. |
| `CONFIRMED` | Admin | Payment verified, items being prepared. |
| `SHIPPED` | Admin | Items with carrier, tracking number assigned. |
| `DELIVERED` | Admin/Courier | Items received by customer. |
| `CANCELLED` | Admin/User | Order voided, refund processed. |
