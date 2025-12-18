# 📦 Admin Inventory Management Workflow

Effective inventory management ensures the marketplace never misses a sale due to "Out of Stock" items while preventing overstocking.

---

## 🔍 1. Capabilities: What can the Admin do?

The Admin manages the "Physical Reality" of the store via these core actions:
1.  **Global Stock Monitoring**: A master view of all products and their current quantities.
2.  **Stock Replenishment**: Increasing counts when new stock arrives from suppliers.
3.  **Wastage/Adjustment**: Decreasing counts due to damage, items used for marketing/reviews, or returns.
4.  **Proactive Alerting**: Setting thresholds that trigger automated warnings in the Admin Dashboard.

---

## 🛠️ 2. The Process: Step-by-Step

### **Step A: Daily Stock Audit & Awareness**
1.  **Check Dashboard**: Admin views the **Dashboard Statistics** (`GET /api/admin/reports/dashboard`).
2.  **Review Low Stock**: Admin checks the `low_stock_alerts` array in the dashboard response.
3.  **Inspect Full List**: Admin opens the **Master Inventory List** (`GET /api/admin/inventory`) to see a sortable table of all SKU quantities.

### **Step B: Replenishment (New Stock Arrival)**
When a shipment from a supplier arrives:
1.  **Identify Product**: Admin finds the product by SKU or ID.
2.  **Update Count**: Use `PATCH /api/admin/inventory/:productId/increase`.
    - **Payload**: `{ "amount": 100 }`
3.  **Result**: The `stock_quantity` is incremented.

### **Step C: Threshold Safeguarding**
To ensure the system warns the admin *before* a product hits zero:
1.  **Access Settings**: Use `GET /api/admin/inventory/:productId`.
2.  **Set Alert Level**: Use `PATCH /api/admin/inventory/:productId/threshold`.
    - **Payload**: `{ "threshold": 10 }`
3.  **Business Logic**: Now, as soon as orders bring the stock to 10 or fewer, this product will appear in the "Priority 1" alerts on the Main Dashboard.

### **Step D: Handling Returns or Damage**
If a product is returned and can be sold again:
-   **Increase**: `PATCH /api/admin/inventory/:productId/increase` with `{ "amount": 1 }`.
If a product is damaged in the warehouse:
-   **Decrease**: `PATCH /api/admin/inventory/:productId/decrease` with `{ "amount": 1 }`.

---

## 📈 3. Inventory Status & Indicators

In the Admin Panel UI, you should use visual cues based on the data:

| Metric | UI Representation | Business Action |
|:---|:---|:---|
| `stock_quantity > threshold` | **Green Pill** (Healthy) | Normal Operations. |
| `stock_quantity <= threshold`| **Orange Pill** (Warning) | Re-order soon from supplier. |
| `stock_quantity == 0` | **Red Pill** (Out of Stock)| High Priority - Immediate action. |

---

## 🚀 4. Technical Integration Note

**Automatic Deduction**: Your backend is already configured to **automatically subtract** stock from inventory when a user completes a checkout (`POST /api/orders`). The Admin only needs to manage *manual* adjustments and replenishments.

---
> [!TIP]
> **Pro Tip**: In the Admin Panel, implement a "Quick Search" by SKU on the inventory page. Warehouse managers often use handheld scanners to scan barcodes, which essentially "types" the SKU into the search bar.
