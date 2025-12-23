# 🏷️ Admin Promotions Integration Guide

## 📋 Overview
This module enables the Admin to create, manage, and track marketing campaigns. Unlike simple "discounts," this system allows for complex rules to drive specific customer behaviors (e.g., spending more, buying fast).

## 🧩 1. Types of Promotions (Logic Breakdown)

The backend supports 4 main strategies using the `discount_type` and various limit fields:

1.  **Percentage Off (e.g., "Season End Sale")**
    - *Logic*: "Get 30% off your entire order."
    - *Risk*: A customer buys a $1,000 item and you lose $300.
    - *Solution*: Use `max_discount` to cap it (e.g., "30% off up to $50").

2.  **Fixed Amount Off (e.g., "Welcome Gift")**
    - *Logic*: "Get $10 off your purchase."
    - *Best For*: Low-margin items where you can't afford a percentage cut.

3.  **Minimum Order Value (e.g., "Spend More, Save More")**
    - *Logic*: "Get $20 off if you spend $100."
    - *Field*: Use `min_order_value`. If cart is $99, the coupon fails.

4.  **Scarcity / Flash Sale (e.g., "First 50 People Only")**
    - *Logic*: "Only 50 coupons available!"
    - *Field*: Use `usage_limit`. The 51st person gets an error: "Usage limit reached."

---

## 🌟 2. User User Story: "The Black Friday Setup"

*Ahmed is the Store Admin preparing for Black Friday.*

**Step 1: The "Site-Wide" Blast (Percentage)**
Ahmed wants everyone to get a discount, but he needs to protect his profits on electronics.
- He creates a coupon `BF2024`.
- He chooses **Percentage** (`20%`).
- He adds a **Max Cap** of `$100` so nobody gets a $500 discount on a TV.
- He sets the **Limit** to `null` (Unlimited uses).

**Step 2: The "High Roller" Reward (Fixed + Min Spend)**
He wants to reward people buying furniture.
- He creates `BIGSPENDER`.
- He chooses **Fixed Amount** (`$150`).
- He sets a **Minimum Order** of `$1,000`.

**Step 3: The "Early Bird" (Usage Limit)**
He wants people to wake up early.
- He creates `MORNING50` for $50 off.
- He sets the **Usage Limit** to just `10`.
- Result: This creates a "race" for customers to checkout first.

---

## 🛠️ 3. API Integrations (Endpoints & Payloads)

### A. Create Coupon (Launch Campaign)
**Endpoint**: `POST /api/admin/coupons`

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `code` | String | **Yes** | The code user types (e.g., "SAVE10"). Must be unique. |
| `discount_type` | Enum | **Yes** | `PERCENTAGE` or `FIXED_AMOUNT`. |
| `discount_value` | Number | **Yes** | The math value (e.g., `20` for 20% or `10` for $10). |
| `min_order_value` | Number | No | Minimum cart total required to apply. |
| `max_discount` | Number | No | Cap for percentage discounts (e.g., max $50 off). |
| `usage_limit` | Number | No | Total global uses allowed (e.g., 100). |
| `start_date` | Date | **Yes** | ISO Format (e.g., `2024-12-01T00:00:00Z`). |
| `end_date` | Date | **Yes** | ISO Format (e.g., `2024-12-31T23:59:59Z`). |

**Request Body (Example):**
```json
{
  "code": "BF2024",
  "discount_type": "PERCENTAGE",
  "discount_value": 20,
  "min_order_value": 50,
  "max_discount": 100,
  "usage_limit": 500,
  "start_date": "2024-11-29T00:00:00Z",
  "end_date": "2024-11-30T23:59:59Z",
  "is_active": true
}
```

---

### B. List Coupons (Dashboard)
**Endpoint**: `GET /api/admin/coupons`

**Response (Array):**
```json
[
  {
    "id": 1,
    "code": "BF2024",
    "discount_type": "PERCENTAGE",
    "usage_limit": 500,
    "used_count": 120,
    "is_active": true
  }
]
```

---

### C. Update Coupon (Modify Campaign)
**Endpoint**: `PATCH /api/admin/coupons/:id`

**Use Case**: Extending a sale or increasing the limit. All fields are optional.

**Request Body:**
```json
{
  "end_date": "2024-12-01T23:59:59Z",
  "usage_limit": 1000,
  "is_active": false
}
```

---

### D. Delete Coupon (Remove)
**Endpoint**: `DELETE /api/admin/coupons/:id`
- **Effect**: Permanently removes the code. Consider deactivating (`is_active: false`) instead to keep history.

---

### E. Get Usage Stats (ROI)
**Endpoint**: `GET /api/admin/coupons/:id/usage`

**Response:**
```json
{
  "coupon": { "code": "BF2024", "used_count": 120 },
  "total_discount_given": 2400.00,
  "usage": [
    {
      "order_id": 55,
      "user": { "full_name": "Sarah Smith" },
      "discount_amount": 20.00,
      "total_price": 100.00
    }
  ]
}
```
