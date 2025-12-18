# 📦 Admin Product Creation Workflow Guide

This guide details the sequential steps an Administrator must follow to successfully add and publish a new product to the marketplace.

---

## 🛠️ Step 1: Basic Information (The Foundation)
The first step is creating the core product record.

1.  **Selection**: Choose a **Category** and **Subcategory** ID (Obtained from `GET /api/categories`).
2.  **Creation**: Use `POST /api/admin/products`.
    - **Payload Requirements**:
        ```json
        {
          "name_en": "iPhone 15 Pro",
          "name_ar": "آيفون 15 برو",
          "description_en": "Titanium design...",
          "description_ar": "تصميم تيتانيوم...",
          "price": 999.99,
          "sku": "IPH-15-PRO-BLU",
          "category_id": 1,
          "subcategory_id": 5,
          "status": "DRAFT", // Recommended to start as DRAFT
          "initial_stock": 50,
          "min_stock_threshold": 5
        }
        ```
3.  **Result**: The system returns the `productId`.

---

## 🖼️ Step 2: Media Management (Visual Appeal)
A product without images cannot be published.

1.  **Upload Primary Image**:
    - `POST /api/admin/products/:productId/images`
    - **Body**: `FormData` with `image` file and `is_primary: true`.
2.  **Upload Gallery Images**:
    - Repeat the above for additional views with `is_primary: false` and specific `display_order` values (1, 2, 3...).
3.  **Validation**: Verify images appear correctly via `GET /api/products/:productId/images`.

---

## 🏷️ Step 3: Attributes & Specifications (Detailing)
Add technical specs or variants (Size, Color, Material).

1.  **Add Attributes**: Use `POST /api/admin/products/:productId/attributes`.
    - **Payload**: `{ "name": "Storage", "value": "256GB" }`.
2.  **Repeat**: Add all relevant specs like "RAM", "Color", "Battery Life", etc.

---

## 📦 Step 4: Inventory & Alerts (Operational)
Confirm the warehouse settings.

1.  **Check Status**: `GET /api/admin/inventory/:productId`.
2.  **Adjust (If needed)**: If stock was not set during Step 1, use `PATCH /api/admin/inventory/:productId/increase`.
3.  **Threshold**: Ensure `min_stock_threshold` is set so the Admin receives low-stock alerts in the Dashboard.

---

## 🚀 Step 5: Publishing (The Go-Live)
Once data, images, and inventory are ready, make the product visible to customers.

1.  **Update Status**: `PATCH /api/admin/products/:productId/status`.
    - **Payload**: `{ "status": "ACTIVE" }`.
2.  **Verification**: Confirm the product now appears in the public list: `GET /api/products`.

---

## 📉 Summary of Admin Workflow Actions

| Action | Endpoint | Purpose |
|:---|:---|:---|
| **Create Base** | `POST /api/admin/products` | Set names, price, and initial stock. |
| **Add Images** | `POST /api/admin/products/:id/images` | Upload primary and gallery photos. |
| **Set Specs** | `POST /api/admin/products/:id/attributes` | Define technical specifications. |
| **Set Threshold**| `PATCH /api/admin/inventory/:id/threshold` | Configure low-stock dashboard alerts. |
| **Go Live** | `PATCH /api/admin/products/:id/status` | Change from `DRAFT` to `ACTIVE`. |

---
> [!TIP]
> **Pro Tip**: In a professional frontend, these steps can be implemented as a **Stepped Wizard** or a **Multi-Tab Dashboard** to prevent data loss and ensure a smooth Admin experience.
