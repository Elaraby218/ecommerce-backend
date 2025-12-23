# 📊 Analytics & Reports Integration Guide

## 📋 Overview
The Analytics module is the "Brain" of the store. It transforms raw transaction data into actionable business intelligence. The frontend should present this data using charts, KPIs, and alerts to help the Admin make informed decisions about inventory, marketing, and growth.

### 📖 The Admin Story
*“Every morning, you open the Dashboard to see the 'Pulse' of your business. You check the **Revenue Over Time** chart to see if yesterday's promotion worked. You notice a **Low Stock Alert** for a popular item and immediately plan a restock. By looking at the **Top Selling Products**, you decide which items to feature on the homepage next week. You aren't just looking at numbers; you are looking at the story of your store's success and finding opportunities to grow even faster.”*

### 🔐 Admin Permissions
- **Access**: Only users with the `ADMIN` role can access these endpoints.
- **Capabilities**:
    - **Financial Audit**: Access to total revenue, net income, and discount impacts.
    - **Growth Tracking**: Monitor user registration trends and sales velocity.
    - **Inventory Intelligence**: Receive data-driven alerts for products that are running low.
    - **Product Performance**: Identify "Hero" products and "Underperformers" based on sales volume.

---

## 🏗️ 1. Required Pages & Features

### A. Executive Dashboard (Home)
- **Path**: `GET /api/admin/reports/dashboard`
- **Purpose**: A "bird's-eye view" of the entire system.
- **Key Features**:
  - **KPI Cards**: Total Revenue, Net Revenue, Total Orders, Paid vs. Pending.
  - **Urgent Actions**: List of **Low Stock Alerts** (Items with < 5 units).
  - **Quick Stats**: Total active users vs. suspended users.

### B. Sales Performance
- **Path**: `GET /api/admin/reports/revenue-over-time`
- **Purpose**: Visualize growth trends.
- **Key Features**:
  - **Trend Line**: A chart showing revenue for the last 30 days.
  - **Comparison**: Daily order volume vs. daily revenue.

### C. Inventory & Product Insights
- **Paths**: `GET /api/admin/reports/top-products`, `GET /api/admin/reports/products`
- **Purpose**: Optimize the product catalog.
- **Key Features**:
  - **Top 10 List**: Most sold products by quantity and order count.
  - **Health Check**: Total active products in the store.

---

## 🛠️ 2. API Endpoint Details

| Report Type | Method | Endpoint | Data Returned |
| :--- | :--- | :--- | :--- |
| **System Dashboard** | `GET` | `/api/admin/reports/dashboard` | KPI summary + Low stock alerts |
| **Revenue Trend** | `GET` | `/api/admin/reports/revenue-over-time` | Array of `{ date, revenue, orders }` |
| **Top Sellers** | `GET` | `/api/admin/reports/top-products` | Top 10 products with sales data |
| **Sales Summary** | `GET` | `/api/admin/reports/sales` | Total aggregate sales (PAID only) |
| **Orders Summary** | `GET` | `/api/admin/reports/orders` | Count of orders grouped by status |
| **Users Summary** | `GET` | `/api/admin/reports/users` | Count of users (Active vs Suspended) |

---

## 📊 3. Response Structure Examples

### Dashboard KPI JSON
```json
{
  "revenue": {
    "total": 5000.00,
    "total_discounts": 200.00,
    "net_revenue": 4800.00
  },
  "orders": {
    "total": 150,
    "pending": 10,
    "completed": 130
  },
  "low_stock_alerts": [
    { "product_name": "Leather Boots", "current_stock": 2, "min_threshold": 5 }
  ]
}
```

### Revenue Trend JSON
```json
[
  { "date": "2023-12-01", "revenue": 150.50, "orders": 5 },
  { "date": "2023-12-02", "revenue": 210.00, "orders": 8 }
]
```

---

## 💡 Implementation Tips

1.  **Visuals over Tables**: For Analytics, use **Recharts** or **Chart.js**. Numbers are harder to read than lines and bars.
2.  **Color Context**: 
    - **Green**: Growth, Profit, Success.
    - **Red**: Low Stock, Suspended Users, Failed Payments.
3.  **Real-Time Feel**: Add a "Refresh" button or a timestamp showing when the data was last fetched.
4.  **Zero States**: Ensure the UI looks good even if there are 0 sales or 0 alerts (e.g., "All products are well-stocked!").
