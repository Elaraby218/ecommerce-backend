# 🏷️ Product Attributes - Frontend Integration Guide

This guide explains how to implement the **Product Attributes** feature in the Admin panel. Product attributes allow admins to add custom specifications (like Size, Color, Material, etc.) to any product.

---

## 🚀 Best Place to Add the UI
The best place to add the product attributes management is in the **Product Edit Page** or a **Product Details Modal**, specifically in a dedicated tab or section called **"Specifications"** or **"Technical Details"**.

---

## 🛠️ API Endpoints for Admin

### 1. Add an Attribute
- **Endpoint**: `POST /api/admin/products/:productId/attributes`
- **Auth**: `Bearer Token` (Admin Required)
- **Request Body**:
  ```json
  {
    "name": "Size",
    "value": "XL"
  }
  ```

### 2. Update an Attribute
- **Endpoint**: `PATCH /api/admin/products/attributes/:attributeId`
- **Auth**: `Bearer Token` (Admin Required)
- **Request Body**: (Same as Create)
  ```json
  {
    "name": "Size",
    "value": "XXL"
  }
  ```

### 3. Delete an Attribute
- **Endpoint**: `DELETE /api/admin/products/attributes/:attributeId`
- **Auth**: `Bearer Token` (Admin Required)

---

## 🎨 Recommended UI Design

### 1. The "List & Add" UI
Create a simple table or list where each row has two inputs and a delete button.

- **[ Input: Name ]** : **[ Input: Value ]** [ 🗑️ Delete ]
- **[ Input: Processor ]** : **[ Input: Intel i7 ]** [ 🗑️ Delete ]
- **[ + Add New Attribute ]** (Clicking this adds an empty row)

### 2. Auto-Suggestions (Bonus)
To make it easier for the Admin, you can fetch existing attribute names that are already in the system:
- **Get all names**: `GET /api/attributes/names`
- **Use case**: When the user clicks on the "Name" input, show a dropdown with existing names like "Brand", "Color", "Material" so they don't have to type it every time.

---

## 💡 Workflow for the Developer
1.  **Fetch Existing**: When the Product Edit page loads, fetch existing attributes for that product using `GET /api/products/:productId/attributes`.
2.  **Immediate Save**: When the user clicks "Add New", you can either:
    -   Option A: Save immediately to the server via `POST`.
    -   Option B (Better UX): Keep a local state of attributes and only send the `POST`/`PATCH` requests when the user clicks a "Save Changes" button for the whole section.
3.  **Dynamic Rows**: Use a `map()` function in React/Vue to render a list of `AttributeRow` components.

---

> [!TIP]
> Always show a "No attributes added yet" placeholder if the list is empty to guide the user.
