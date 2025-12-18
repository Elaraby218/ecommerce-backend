# 🎟️ Admin Coupon & Promotion Management Workflow

The Coupons module allows Administrators to create incentives that drive sales, clear inventory, or reward loyal customers.

---

## 🔍 1. Capabilities: What can the Admin do?

The Admin acts as the "Marketing Manager" with the following powers:
1.  **Coupon Creation**: Generate unique codes with specific discount types (`PERCENTAGE` or `FIXED_AMOUNT`).
2.  **Constraint Enforcement**: Setting minimum order values, maximum discount caps, and usage limits.
3.  **Validity Control**: Scheduling start and end dates for seasonal promotions.
4.  **Usage Tracking**: Monitoring exactly how many times a coupon has been used and by whom (indirectly via orders).
5.  **Lifecycle Toggling**: Activating or deactivating codes in real-time.

---

## 🛠️ 2. The Process: Step-by-Step

### **Step A: Planning the Campaign**
1.  **Objective**: Decide on the discount (e.g., 10% off for "Black Friday").
2.  **Code Choice**: Create a catchy code (e.g., `FRIDAY10`).

### **Step B: Creation & Configuration**
1.  **Action**: Admin submits the new coupon.
2.  **Endpoint**: `POST /api/admin/coupons`.
3.  **Payload**:
    ```json
    {
      "code": "WELCOME2025",
      "discount_type": "PERCENTAGE",
      "discount_value": 15,
      "min_order_value": 100,
      "max_discount": 50,
      "usage_limit": 500,
      "start_date": "2025-01-01T00:00:00Z",
      "end_date": "2025-12-31T23:59:59Z",
      "is_active": true
    }
    ```

### **Step C: Performance Monitoring**
1.  **Action**: Admin checks the success of the campaign.
2.  **Trigger**: `GET /api/admin/reports/dashboard` (for general revenue) or specifically `GET /api/admin/coupons/:id` for specific stats.
3.  **Insights**: Check `used_count` to see if the target audience is engaging with the promo.

### **Step D: Campaign Retirement**
1.  **Action**: Admin wants to end a sale early.
2.  **Trigger**: `PATCH /api/admin/coupons/:id`.
3.  **Payload**: `{ "is_active": false }`.
4.  **Result**: Customers can no longer apply this code at checkout.

---

## 📉 3. Discount Logic Reference Table

| Type | How it Works | Example |
|:---|:---|:---|
| `PERCENTAGE` | Subtracts a % of the subtotal. | 10% off a $200 order = $20 discount. |
| `FIXED_AMOUNT`| Subtracts a static dollar amount. | $10 off any order over $50. |

### **Constraint Safeguards:**
- **Min Order Value**: Prevents huge discounts on tiny orders (e.g., "Must spend $100 to use this").
- **Max Discount**: Limits the total dollar amount saved (e.g., "50% off, but max $20 total discount").

---

## 🚀 4. Technical Integration Note

**Automatic Validation**: When a customer tries to use a code via `POST /api/coupons/validate`, the system automatically checks:
1.  Is it active?
2.  Is it between the start/end dates?
3.  Has the usage limit been reached?
4.  Does the cart meet the minimum order value?

---
> [!TIP]
> **Pro Tip**: In the Admin Panel, show a "Progress Bar" for `used_count` vs `usage_limit`. This helps the Admin know when a high-performing coupon is about to expire so they can decide whether to increase the limit.
