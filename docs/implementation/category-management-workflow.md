# 📂 Category & Subcategory Management Workflow Guide

This guide details the administrative process for managing the store's taxonomy, ensuring a structured and searchable product catalog.

---

## 🏛️ 1. Managing Top-Level Categories
Categories are the primary organizational units (e.g., Electronics, Fashion).

### **Step A: Creation**
1.  **Preparation**: Prepare localized names (EN/AR) and an optional icon/image URL.
2.  **Creation**: Use `POST /api/admin/categories`.
    - **Payload**:
        ```json
        {
          "name_en": "Electronics",
          "name_ar": "إلكترونيات",
          "image_url": "https://api.example.com/icons/electronics.png"
        }
        ```
3.  **Result**: The system returns the `categoryId`.

### **Step B: Image Management**
1.  **Preparation**: Prepare an icon or representative image.
2.  **Upload**: Use `POST /api/admin/categories/:id/image`.
    - **Body**: `FormData` with `image` file.
3.  **Result**: The `image_url` is updated on the category.

### **Step C: Maintenance**
1.  **Update**: Use `PATCH /api/admin/categories/:id` to modify names or icons.
2.  **Removal**: Use `DELETE /api/admin/categories/:id`.
    - > [!CAUTION]
    - **Warning**: Deleting a category will also soft-delete all linked subcategories and potentially hide products linked to them in the public UI.

---

## 🌿 2. Managing Subcategories
Subcategories provide granular organization (e.g., Phones under Electronics).

### **Step A: Creation**
1.  **Linkage**: Identify the parent `categoryId`.
2.  **Creation**: Use `POST /api/admin/subcategories`.
    - **Payload**:
        ```json
        {
          "name_en": "Smartphones",
          "name_ar": "هواتف ذكية",
          "category_id": 1
        }
        ```

### **Step B: Maintenance**
1.  **Update**: Use `PATCH /api/admin/subcategories/:id` to rename.
2.  **Removal**: Use `DELETE /api/admin/subcategories/:id`.

---

## 📋 3. Global Taxonomy Audit
How to verify the structure.

1.  **Full View**: Use `GET /api/categories` to see the complete tree (Categories with nested Subcategories). This is the endpoint used to build the main navigation menu.
2.  **Filtered View**: Use `GET /api/categories/:categoryId/subcategories` to get only children for a specific high-level section.

---

## 📉 Summary of Admin Taxonomy Actions

| Action | Endpoint | Scope |
|:---|:---|:---|
| **Add Category** | `POST /api/admin/categories` | Top-level section. |
| **Edit Category** | `PATCH /api/admin/categories/:id` | Branding & naming. |
| **Add Subcat** | `POST /api/admin/subcategories` | Nested group under Category. |
| **Edit Subcat** | `PATCH /api/admin/subcategories/:id` | Renaming nested groups. |
| **Purge** | `DELETE /api/admin/...` | Removal (Permanent/Soft). |

---
> [!TIP]
> **Pro Tip**: In the Admin Panel, implementation should allow **In-Place Editing** of names directly in the tree view to speed up catalog organization.
