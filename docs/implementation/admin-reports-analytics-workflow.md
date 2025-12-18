# 📊 Admin Reports & Analytics Workflow

The Reports & Analytics module is the "Brain" of the Admin Panel. It transforms raw database records (orders, users, products) into actionable business intelligence.

---

## 🔍 1. Capabilities: What can the Admin see?

Your system provides 7 key reporting "Lenses":

1.  **Dashboard Snapshot**: A high-level overview of the last 30 days (Revenue, Orders, New Users).
2.  **Sales Trends**: Visualizing revenue growth over time (Daily/Monthly).
3.  **Product Performance**: Identifying "Winners" (Top Sellers) and "Underperformers."
4.  **Order Breakdown**: Understanding status distribution (e.g., how many orders are still "Pending").
5.  **User Activity**: Tracking growth of the customer base.
6.  **Revenue Analytics**: Deep dive into profit, discounts, and net income.
7.  **Inventory Alerts**: Immediate identification of products that need re-stocking.

---

## 🛠️ 2. The Process: Step-by-Step

### **Step A: The Morning Check (Dashboard)**
1.  **Action**: Admin opens the Admin Panel home page.
2.  **Trigger**: `GET /api/admin/reports/dashboard`.
3.  **UI Goal**: Display "Big Number" cards (Total Sales, Total Orders) and a "Low Stock" notification area.

### **Step B: Growth Analysis (Sales Reports)**
1.  **Action**: Admin navigates to the "Finance" or "Sales" tab.
2.  **Trigger**: `GET /api/admin/reports/sales?startDate=...&endDate=...`.
3.  **UI Goal**: Render a **Line Chart** or **Bar Chart** showing daily peaks and valleys in revenue.

### **Step C: Inventory & Product Strategy**
1.  **Action**: Admin investigates which products to promote.
2.  **Trigger**: `GET /api/admin/reports/top-selling?limit=10`.
3.  **UI Goal**: Display a "Top 10" leaderboard with images and total units sold.
4.  **Action**: Admin checks for dead stock.
5.  **Trigger**: `GET /api/admin/reports/products`.

### **Step D: User Retention & Growth**
1.  **Action**: Admin evaluates marketing success.
2.  **Trigger**: `GET /api/admin/reports/users`.
3.  **UI Goal**: Show a graph of "New Signups per Day."

---

## 📉 3. Key Metrics Reference Table

| Metric | API Source | Best UI Component |
|:---|:---|:---|
| **Total Revenue** | `/admin/reports/dashboard` | Large Stat Card |
| **Sales over Time** | `/admin/reports/sales-trend`| Area Chart / Line Chart |
| **Stock Health** | `/admin/reports/dashboard` | Data Table with Filter |
| **Top Products** | `/admin/reports/top-selling`| Horizontal Bar Chart |
| **Order Mix** | `/admin/reports/orders` | Pie Chart (Status Distribution) |

---

## 🚀 4. Proactive Strategy with Data

The Admin shouldn't just *look* at reports; they should **act** on them:

-   **High Sales + Low Stock**: If a "Top Seller" is also in the "Low Stock" list, the Admin should immediately use the **Inventory Workflow** to order more.
-   **High Returns/Cancellations**: If the Order Report shows too many `CANCELLED` orders, the Admin investigates the **Payment Workflow** to check for gateway errors.
-   **Stagnant User Growth**: If User reports are flat, the Admin uses the **Coupon Workflow** to create a "New User" promotion.

---
> [!TIP]
> **Pro Tip**: In the Admin Panel, allow the user to **Export to PDF/CSV** from any report view. This allows the business owner to share reports with accounting or stakeholders outside the system.
