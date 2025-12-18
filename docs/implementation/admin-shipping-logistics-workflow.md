# 🚚 Admin Shipping & Logistics Workflow

The Shipping module handles the transition from a "Paid Order" to a "Delivered Package." It is the bridge between your digital store and physical world logistics.

---

## 🔍 1. Capabilities: What can the Admin do?

The Admin acts as the "Logistics Manager" with these specific powers:
1.  **Shipment Initiation**: Creating a shipment record once an order is confirmed and packed.
2.  **Tracking Management**: Adding carrier names (e.g., DHL, Aramex) and tracking numbers so customers can follow their packages.
3.  **Status Propagation**: Moving a shipment through its lifecycle (`IN_TRANSIT` -> `OUT_FOR_DELIVERY` -> `DELIVERED`).
4.  **Global Logistics Audit**: Viewing a master list of all active shipments to monitor for delays.

---

## 🛠️ 2. The Process: Step-by-Step

### **Step A: Fulfillment Preparation**
1.  **Action**: Admin identifies "Confirmed" orders that haven't been shipped yet.
2.  **Trigger**: `GET /api/admin/orders?status=CONFIRMED`.
3.  **Process**: The warehouse team packs the items.

### **Step B: Dispatching (Creating the Shipment)**
Once the package is ready for the courier:
1.  **Action**: Admin creates the shipping record.
2.  **Trigger**: `POST /api/admin/shipments`.
    - **Payload**:
        ```json
        {
          "order_id": 105,
          "carrier": "Aramex",
          "tracking_number": "ARX-998877",
          "status": "SHIPPED"
        }
        ```
3.  **Result**: The system creates the shipment and links it to the order.

### **Step C: Journey Updates**
As the package moves:
1.  **Action**: Admin updates the status based on courier feedback.
2.  **Trigger**: `PATCH /api/admin/shipments/:shipmentId`.
    - **Payload**: `{ "status": "OUT_FOR_DELIVERY" }`
2.  **Update Order**: The Admin should also update the parent order status to `SHIPPED` via `PATCH /api/admin/orders/:orderId/status` to trigger customer notifications.

### **Step D: Final Delivery**
When the courier confirms delivery:
1.  **Update Shipment**: `PATCH /api/admin/shipments/:shipmentId` with status `DELIVERED`.
2.  **Complete Order**: `PATCH /api/admin/orders/:orderId/status` with status `DELIVERED`.
    - **Result**: The order lifecycle is now complete. The customer can no longer cancel, but they can now post a Review.

---

## 📉 3. Shipment Status Reference Table

| Status | Meaning | Customer Visibility |
|:---|:---|:---|
| `PENDING` | Label created but courier hasn't picked up yet. | "Preparing for shipping" |
| `SHIPPED` | Package is with the courier. | "Order Shipped" |
| `IN_TRANSIT` | Moving between shipping hubs. | "In Transit" |
| `DELIVERED` | Package successfully handed to user. | "Delivered" |
| `FAILED` | Courier couldn't find address or user was absent. | "Delivery Attempt Failed" |

---

## 🚀 4. Proactive Logistics Management

In a high-end Admin Panel, the dashboard should show **"Logistics Bottlenecks"**:
- **Delayed Shipments**: Show all shipments that have been in `IN_TRANSIT` for more than 5 days.
- **Fail Rate**: Track the percentage of `FAILED` deliveries to evaluate if a specific courier is underperforming.

---
> [!TIP]
> **Pro Tip**: In the Admin UI, make the "Tracking Number" a clickable link. If the courier is Aramex, the link should lead directly to Aramex's tracking page with that number pre-filled.
