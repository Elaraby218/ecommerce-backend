# 📦 Admin Product Management Lifecycle Workflow

This guide covers the full lifecycle of a product from its initial entry into the system to its ongoing maintenance and eventual retirement (soft-deletion).

---

## 🔍 1. Discovery & Auditing
Before editing, an Admin must be able to find and evaluate the current product catalog.

### **Step A: The Catalog View**
1.  **Action**: Admin opens the Product Management table.
2.  **Trigger**: 
    - `GET /api/admin/products` **(Admin Only)**: Fetches all products including inactive and soft-deleted ones.
    - `GET /api/products` (Public/Filtered): Standard view excluding deleted items.
3.  **Advanced Filtering**: Admins use query params to slice the data:
    - `category_id`: View all items in a specific department.
    - `status=INACTIVE`: Find "hidden" products that need updating.
    - `search=...`: Find products by name or SKU.

### **Step B: Detailed Inspection**
1.  **Action**: Admin clicks a product to see its "Source of Truth."
2.  **Trigger**: `GET /api/products/:id`.
3.  **Verification**: Confirm price, discount history, and linked attributes.

---

## 🏗️ 2. The Creation Flow (Brief Recap)
*Detailed guide: [Product Creation Workflow](file:///z:/al7arifa%20Freelance/online%20Market%20-%20backend/ecommerce-backend/docs/implementation/product-creation-workflow.md)*

1.  **Draft Base**: `POST /api/admin/products`
2.  **Media**: `POST /api/admin/products/:id/images`
3.  **Attributes**: `POST /api/admin/products/:id/attributes`
4.  **Initial Inventory**: `PATCH /api/admin/inventory/:id/increase`

---

## 🛠️ 3. Ongoing Maintenance & Updates
Products change frequently (price drops, seasonal descriptions, etc.).

### **Step A: Content & Pricing Updates**
1.  **Action**: Admin changes the price or name.
2.  **Trigger**: `PATCH /api/admin/products/:id`.
3.  **Payload**: 
    ```json
    {
      "price": 899.99,
      "discount_price": 799.99,
      "description_en": "Sale now on!"
    }
    ```

### **Step B: Media Refresh**
1.  **Update Metadata**: `PATCH /api/admin/products/images/:imageId` (change alt text).
2.  **Change Primary Image**: `PATCH /api/admin/products/images/:imageId/primary`.
3.  **Delete Old Media**: `DELETE /api/admin/products/images/:imageId`.

---

## 🚦 4. Visibility Control (The Toggle)
Admins often need to hide products without deleting them (e.g., seasonal items).

1.  **Deactivate**: `PATCH /api/admin/products/:id/status` with `{ "status": "INACTIVE" }`.
    - **Result**: Product is removed from public search and category lists but remains in the Admin Panel for future use.
2.  **Activate**: Toggle back to `ACTIVE` when ready to sell again.

---

## 🗑️ 5. Retirement (Soft Deletion)
We **never** hard-delete products in e-commerce because they are linked to old Orders (historical data).

1.  **Action**: Admin "Deletes" the product.
2.  **Trigger**: `DELETE /api/admin/products/:id`.
3.  **Result**: The product is marked `is_deleted: true`. 
    - It is invisible to all customers.
    - It is hidden from standard Admin lists.
    - Historical orders still link to it correctly without errors.

---

## 📉 Summary of Management Actions

| Action | Endpoint | Frequency | Impact |
|:---|:---|:---|:---|
| **Bulk List** | `GET /api/products` | Daily | Operational awareness. |
| **Update Info**| `PATCH /api/admin/products/:id` | Frequent | Dynamic pricing/marketing. |
| **Toggle Status**| `PATCH /api/admin/products/:id/status` | Occasional | Seasonal inventory. |
| **Media Edit** | `PATCH /api/admin/products/images/:id` | Rare | Branding updates. |
| **Soft Delete**| `DELETE /api/admin/products/:id` | Rare | Forever retiring a product. |

---
> [!IMPORTANT]
> **Audit Trail**: Every edit made to a product (Price change, Status toggle) is automatically recorded in the `AdminLog` to track which employee made the change.
