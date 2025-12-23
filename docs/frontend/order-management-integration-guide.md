# 🚚 Order Management Integration Guide

## 📋 Overview
This module empowers Administrators to oversee the entire sales lifecycle. The frontend provides a control center for processing payments, managing inventory availability, and coordinating with logistics partners.

### 📖 The Admin Journey (Story)
*“Your day starts by scanning the dashboard for new **Pending** orders. When a customer makes a purchase, you dive into the details to verify their payment. Once confirmed, you move the order to **Processing** and coordinate with logistics. As you hand the package to a carrier like DHL, you record the tracking number so the customer can track their excitement in real-time. Your mission is to move that order across the finish line to **Delivered**, turning a simple request into a successful sale.”*

### 🔐 Admin Permissions
- **Access**: Only users with the `ADMIN` role can access these endpoints.
- **Capabilities**:
    - **Read-All**: Full visibility into every customer's purchase history.
    - **Status Control**: Authority to move orders from `PENDING` to `DELIVERED` or `CANCELLED`.
    - **Financial**: Permission to trigger refunds and adjust payment statuses.
    - **Logistics**: Ability to generate tracking numbers and assign carriers.

---

## 🏗️ 1. Required Pages & Features

### A. Admin Dashboard
- **Path**: `GET /api/admin/reports/dashboard`
- **Purpose**: Displays high-level statistics (Revenue, Order counts, User counts).
- **Key Features**:
  - Revenue summary (Total, Net, Discounts).
  - Quick order status counts (Pending vs. Delivered).
  - **Low Stock Alerts**: Displays products that need restocking.

### B. Orders Listing
- **Path**: `GET /api/admin/orders`
- **Purpose**: A searchable, filterable list of all customer orders.
- **Filters**:
  - `status`: Filter by `OrderStatus` (e.g., `PENDING`, `SHIPPED`).
  - `paymentStatus`: Filter by `PaymentStatus` (e.g., `PAID`, `REFUNDED`).
  - `userId`: Filter orders for a specific customer.
  - `startDate` / `endDate`: Useful for date range reports.

### C. Order Details Modal/Page
- **Path**: `GET /api/admin/orders/:orderId`
- **Purpose**: Full view of a single order.
- **Features**:
  - **Status Management**: Dropdown to change `order_status`.
  - **Shipment Tracking**: Form to create or update shipment details (Carrier, Tracking #).
  - **Internal Notes**: History timeline showing status changes and admin notes.
  - **Financial Actions**: Button to trigger a Refund (which also cancels the order).

---

## 🛠️ 2. API Endpoint Details

### Order Actions

| Action | Method | Endpoint | Request Body |
| :--- | :--- | :--- | :--- |
| **List Orders** | `GET` | `/api/admin/orders` | Query Params: `status`, `paymentStatus`, `userId`, `startDate`, `endDate` |
| **Order Details** | `GET` | `/api/admin/orders/:id` | None |
| **Order History** | `GET` | `/api/admin/orders/:id/history` | None (Returns timeline) |
| **Update Status** | `PATCH` | `/api/admin/orders/:id/status` | `{ "status": "CONFIRMED" }` (See Enums below) |
| **Add Note** | `POST` | `/api/admin/orders/:id/note` | `{ "note": "Customer called to change color..." }` |
| **Process Refund** | `POST` | `/api/admin/orders/:id/refund` | None |

### Shipping Actions

| Action | Method | Endpoint | Request Body |
| :--- | :--- | :--- | :--- |
| **Create Shipment** | `POST` | `/api/admin/orders/:orderId/shipment` | `{ "carrier": "DHL", "tracking_number": "TRK123", "status": "SHIPPED" }` |
| **Update Shipment** | `PATCH` | `/api/admin/shipments/:shipmentId` | `{ "status": "DELIVERED", "carrier": "...", "tracking_number": "..." }` |
| **Shipment List** | `GET` | `/api/admin/shipments` | None |

### Advanced Reports

| Action | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Dashboard Stats** | `GET` | `/api/admin/reports/dashboard` | Main metrics for the home screen. |
| **Top Products** | `GET` | `/api/admin/reports/top-products` | List of best-selling items. |
| **Revenue/Time** | `GET` | `/api/admin/reports/revenue-over-time`| 30-day revenue chart data. |

---

## 📊 3. Request Body Details (DTOs)

### Update Order Status
```json
{
  "status": "SHIPPED",
  "note": "Optional internal note about this status change"
}
```

### Create/Update Shipment
```json
{
  "carrier": "Aramex", 
  "tracking_number": "ARX-987654321",
  "status": "IN_TRANSIT" 
}
```

---

## 🔢 4. Enum Definitions

Use these exact strings in your dropdowns and status badges:

### OrderStatus
- `PENDING`: Initial state.
- `CONFIRMED`: Admin acknowledged the order.
- `SHIPPED`: Items handed to carrier.
- `DELIVERED`: Customer received items.
- `CANCELLED`: Order stopped.
- `RETURNED`: Items returned by customer.

### ShipmentStatus
- `PENDING`
- `PICKED_UP`
- `IN_TRANSIT`
- `OUT_FOR_DELIVERY`
- `DELIVERED`
- `FAILED`

### PaymentStatus
- `PENDING`
- `PAID`
- `FAILED`
- `REFUNDED`

---

## 💡 Implementation Tips

1.  **Color Coding**: Use different colors for status badges:
    - **Green**: `DELIVERED`, `PAID`.
    - **Yellow/Orange**: `PENDING`, `SHIPPED`, `IN_TRANSIT`.
    - **Red**: `CANCELLED`, `FAILED`, `REFUNDED`.
2.  **Order Timeline**: Use the `status_history` array returned in Order Details to build a vertical timeline of actions.
3.  **Automatic Deductions**: Note that the backend automatically handles inventory deductions when an order is created.
4.  **Formatting**: Prices are returned as `Decimal` (strings in JSON). Use `parseFloat()` or a currency formatter on the frontend.
