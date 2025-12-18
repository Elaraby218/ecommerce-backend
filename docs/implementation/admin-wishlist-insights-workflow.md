# ❤️ Admin Wishlist Insights Workflow

Wishlists are a high-intent data source that allows administrators to understand what customers **want** but haven't bought yet.

---

## 🔍 1. Capabilities: What can the Admin do?

The Admin uses Wishlist data for targeting and demand forecasting:
1.  **Intent Tracking**: Identifying which products are currently "Trending" in users' saved lists.
2.  **Conversion Targeting**: Sending "Stock Arrival" or "Price Drop" notifications to users with specific items on their wishlist.
3.  **Gift Support**: Assisting in high-touch support cases (e.g., a parent wanting to buy items from their child's wishlist).
4.  **Demand Forecasting**: If 500 users have a "Gaming Mouse" on their wishlist, but stock is 0, the Admin knows to prioritize a large restock.

---

## 🛠️ 2. The Process: Step-by-Step

### **Step A: Individual Customer Analysis**
1.  **Retrieve User**: Admin finds the user in the folder via `GET /api/admin/users?search=...`.
2.  **View Intent**: Admin uses `GET /api/admin/users/:userId/wishlist`.
3.  **Insights**: Admin sees the products, prices, and the date added.

### **Step B: Marketing Intervention**
Once the Admin identifies a user with a high-value wishlist who hasn't purchased:
1.  **Analyze**: Look at the wishlist in comparison to the user's order history.
2.  **Incentivize**: Generate a specific coupon code (`POST /api/admin/coupons`) and send it to the user.

---

## 📈 3. Strategic "Popularity" Dashboard

In a professional Admin UI, wishlists should be aggregated into a "Popularity" report:

| Metric | Business Action | Target Endpoint |
|:---|:---|:---|
| **Top Wishlisted Products** | Prioritize stock and front-page placement. | `GET /api/admin/reports/products` |
| **High Value/Empty Orders** | Target those users with "Free Shipping" codes. | `POST /api/admin/coupons` |
| **Wishlisted & Out of Stock**| Urgently contact suppliers for replenishment. | `GET /api/admin/inventory` |

---

## 🚀 4. Technical Integration Note

**Admin Endpoint**:
- **Path**: `GET /api/admin/users/:userId/wishlist`
- **Response**: Returns the full list of wishlist items for that specific user.

---
> [!TIP]
> **Pro Tip**: Use wishlist data to personalize your homepage. If an Admin sees that many users have a specific brand in their wishlists, they should create a Homepage Section (`POST /api/admin/content/sections`) dedicated to that brand.
