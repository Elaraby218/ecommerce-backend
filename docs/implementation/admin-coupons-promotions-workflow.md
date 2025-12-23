# � Admin Coupons & Promotions Workflow

This guide details how Administrators can manage marketing campaigns using Coupons and Promotions. It covers the strategic "why" (User Stories) and the technical "how" (API Endpoints).

---

## 🌟 1. Admin User Story: "The Campaign Manager"

**Scenario**: *Layla, the Marketing Manager, wants to run a Summer Sale campaign to boost sales for the new season.*

### A. Creating a "Flash Sale" Coupon
- **Goal**: Create a sense of urgency with a 24-hour code.
- **Action**: Layla goes to the **Coupons Dashboard**. She clicks **"Create Coupon"**.
- **The Details**:
    - **Code**: `SUMMERFLASH24`
    - **Type**: `PERCENTAGE` (20% Off)
    - **Limits**: She sets `usage_limit` to 100 to make it exclusive.
    - **Timing**: She sets the `start_date` to tomorrow morning and `end_date` to tomorrow midnight.
- **Outcome**: The system creates the coupon but keeps it "Inactive" until the start time.

### B. Targeting High-Value Customers
- **Goal**: Reward customers who spend a lot.
- **Action**: She creates a second coupon, `VIP50`.
- **The Details**:
    - **Type**: `FIXED_AMOUNT` ($50 Off)
    - **Condition**: She sets `min_order_value` to $200.
- **Outcome**: If a user tries to apply this to a $50 cart, the system automatically rejects it with a clear error: *"Minimum order value of $200 required"*.

### C. Monitoring Success (Analytics)
- **Goal**: See if the campaign worked.
- **Action**: After the sale, Layla opens the **Coupon Details** page for `SUMMERFLASH24`.
- **The Data**: She sees a "Usage Report" showing:
    - **Total Used**: 87 times (out of 100).
    - **Total Discount Given**: $1,450.
    - **Revenue Generated**: $7,200 from orders using this coupon.
- **Outcome**: She validates the ROI of the campaign instantly.

---

## 🛠️ 2. Capabilities & Logic Reference

| Feature | Description | Business Logic |
| :--- | :--- | :--- |
| **Discount Types** | Percentage vs. Fixed Amount. | `PERCENTAGE`: 20% off. `FIXED_AMOUNT`: $10 off. |
| **Usage Limits** | Cap the total number of uses. | Once `used_count` >= `usage_limit`, the coupon expires. |
| **Order Minimums** | Encourage larger cart sizes. | User must have `cart_total` >= `min_order_value`. |
| **Max Discount** | Protect margins on % coupons. | "20% off, up to $50" (prevents huge losses on expensive items). |
| **Scheduling** | Automate campaigns. | Coupons are invalid before `start_date` or after `end_date`. |

---

## 🔗 3. Technical Blueprint (API Endpoints)

### 👮 Admin Management Endpoints
These endpoints are protected and require the `ADMIN` role.

| Method | Endpoint | Description | Request Body Example |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/coupons` | **List All Coupons**. Show active/inactive codes. | N/A |
| `GET` | `/api/admin/coupons/:id` | **Get Details**. View logic settings and basic stats. | N/A |
| `POST` | `/api/admin/coupons` | **Create Coupon**. Launch a new promo code. | `{ "code": "SAVE20", "discount_type": "PERCENTAGE", "discount_value": 20, "start_date": "2024-01-01", "end_date": "2024-01-02" }` |
| `PATCH` | `/api/admin/coupons/:id` | **Update Coupon**. Change limits or extend dates. | `{ "usage_limit": 200, "is_active": false }` |
| `DELETE`| `/api/admin/coupons/:id` | **Delete Coupon**. Remove a code permanently. | N/A |
| `GET` | `/api/admin/coupons/:id/usage`| **Usage Report**. Get stats on how many times it was used and total revenue. | N/A |

### � User Endpoints (For Checkout)
This endpoint is used by the frontend during the checkout process.

| Method | Endpoint | Description | Request Body Example |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/coupons/validate` | **Apply Coupon**. Checks validity and calculates discount. | `{ "code": "SUMMERFLASH24", "order_total": 150.00 }` |

### 📦 Data Structures

#### Coupon Object
```json
{
  "id": 1,
  "code": "SAVE10",
  "discount_type": "PERCENTAGE",
  "discount_value": 10,
  "min_order_value": 50,
  "max_discount": 20,
  "usage_limit": 100,
  "used_count": 45,
  "start_date": "2023-01-01T00:00:00.000Z",
  "end_date": "2023-12-31T23:59:59.000Z",
  "is_active": true
}
```

#### Usage Report Object
```json
{
  "coupon": { "code": "SAVE10", "used_count": 45 },
  "total_discount_given": 450.00,
  "usage": [
    { "order_id": 1024, "user": "John Doe", "discount": 10.00 }
  ]
}
```
