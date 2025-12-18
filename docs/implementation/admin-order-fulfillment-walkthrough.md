# 🏁 Admin Order Fulfillment Walkthrough (End-to-End)

This guide provides a linear, step-by-step walkthrough for an Administrator to move a new order from a **"Customer Request"** to a **"Successful Delivery."**

---

## 🕒 Phase 1: Discovery & Validation
**Goal**: Identify new orders and ensure the money is in the bank.

1.  **Incoming Alert**: The Admin monitors the Dashboard (`GET /api/admin/reports/dashboard`) or the global order list (`GET /api/admin/orders?status=PENDING`).
2.  **Order Inspection**: Admin clicks the Order ID to view details (`GET /api/admin/orders/:id`).
3.  **Payment Check**: 
    - Admin scrolls to the "Payment" section.
    - If `payment_status` is `PAID`, proceed to Phase 2.
    - If `payment_status` is `PENDING`, the Admin waits or cross-checks the external Payment Gateway (Stripe/PayPal) using the transaction reference.

---

## 📦 Phase 2: Processing & Prep
**Goal**: Prepare the physical items for shipping.

1.  **Confirmation**: Admin manually updates the order status to signify it's being handled.
    - **Endpoint**: `PATCH /api/admin/orders/:id/status`
    - **Payload**: `{ "status": "CONFIRMED" }`
2.  **Packing**: The warehouse team receives the "Pick List" from the order details and packs the box.
3.  **Inventory Adjustment**: (Automatic) The system already deducted stock during checkout. The Admin simply verifies that the item is physically available in the bin.

---

## 🚚 Phase 3: Dispatch & Logistics
**Goal**: Handing over the package to the courier.

1.  **Shipment Creation**: Once the courier provides a tracking number.
    - **Endpoint**: `POST /api/admin/orders/:id/shipment`
    - **Payload**: 
        ```json
        {
          "carrier": "Aramex",
          "tracking_number": "ARX-123456789",
          "status": "SHIPPED"
        }
        ```
2.  **Going Live**: Admin updates the Order status so the Customer gets the "Your order has shipped!" email.
    - **Endpoint**: `PATCH /api/admin/orders/:id/status`
    - **Payload**: `{ "status": "SHIPPED" }`

---

## 📍 Phase 4: Journey Tracking
**Goal**: Monitoring the package until it reaches the user.

1.  **In-Transit**: If the courier hub updates, the Admin can (optionally) update the shipment status.
    - **Endpoint**: `PATCH /api/admin/shipments/:shipmentId`
    - **Payload**: `{ "status": "IN_TRANSIT" }`
2.  **Out for Delivery**: When the package is on the final van.
    - **Endpoint**: `PATCH /api/admin/shipments/:shipmentId`
    - **Payload**: `{ "status": "OUT_FOR_DELIVERY" }`

---

## ✅ Phase 5: Successful Completion
**Goal**: Closing the order loop.

1.  **Delivery Confirmation**: Once the courier marks the package as delivered.
2.  **Final Update**: Admin closes the shipment and the order.
    - **Step 1**: `PATCH /api/admin/shipments/:shipmentId` -> status `DELIVERED`.
    - **Step 2**: `PATCH /api/admin/orders/:id/status` -> status `DELIVERED`.
3.  **Revenue Realization**: The order now moves from "In-Progress" to "Completed" in the Sales Report (`GET /api/admin/reports/sales`).

---

## 📉 Admin Lifecycle Summary Table

| Stage | Order Status | Payment Status | Shipment Status | Admin Action |
|:---|:---|:---|:---|:---|
| **New** | `PENDING` | `PAID` | N/A | Review Details |
| **Packed** | `CONFIRMED` | `PAID` | `PENDING` | Create Shipment |
| **Sent** | `SHIPPED` | `PAID` | `SHIPPED` | Add Tracking # |
| **Arrived**| `DELIVERED` | `PAID` | `DELIVERED`| Close Order |

---
> [!TIP]
> **Pro Tip**: In the Admin Panel, many of these status updates can be automated. For example, moving a Shipment to `DELIVERED` could automatically move the Order to `DELIVERED` using a "Success Trigger."
