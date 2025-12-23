# 💳 Admin Payment Management Workflow

This guide details how Administrators oversee financial transactions, verify payments, and handle disputes. It bridges the gap between the "Order" and the "Money."

---

## 🌟 1. Admin User Story: "The Finance Controller"

**Scenario**: *Omar, the Finance Officer, needs to reconcile daily sales and handle a customer dispute.*

### A. Verifying Transaction Status
- **Goal**: Confirm that a high-value order was actually paid before shipping.
- **Action**: Omar opens the **Payment Dashboard**. He filters by `PENDING` status.
- **The Check**: He sees Order #1024 has a `transaction_reference` but the status is stuck.
- **The Resolution**: He checks his Stripe dashboard, sees the funds cleared, and manually updates the status (if the features existed) or notes it for the developers. *Note: Currently payments are automated, but visibility is key.*

### B. Handling a "Where is my Refund?" Ticket
- **Goal**: A customer returned an item last week and claims they weren't refunded.
- **Action**: Omar searches for `Payment ID` or `Order #505`.
- **The Data**: He sees the status is `PAID` and no refund record exists.
- **The Resolution**: He knows the refund wasn't processed yet. He can now initiate the refund protocol (feature roadmap).

---

## 🛠️ 2. Payment Status & Logic

The system tracks the flow of money using the `PaymentStatus` enum.

| Status | Meaning | Admin Action Required? |
| :--- | :--- | :--- |
| `PENDING` | Payment initiated but not confirmed. | Monitor. If stuck > 24h, investigate. |
| `PAID` | Funds secured. Order is safe to ship. | **None**. System automates this. |
| `FAILED` | Transaction declined (Bank/Card issue). | **None**. User must retry. |
| `REFUNDED`| Money returned to customer. | Verify customer received it. |

---

## 🔗 3. Technical Blueprint (Admin Endpoints)

### 👮 Admin Management Endpoints
These endpoints are protected and require the `ADMIN` role.

| Method | Endpoint | Description | Request Body Example |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/payments` | **List All Payments**. View audit trail of all transactions. | N/A |
| `GET` | `/api/admin/payments/:id` | **Get Payment Details**. View specific transaction metadata. | N/A |

### 📦 Data Structures

#### Payment Object (Response)
```json
{
  "id": 1,
  "order_id": 1024,
  "transaction_reference": "TXN-1703358000000",
  "payment_method": "CREDIT_CARD",
  "amount": 150.00,
  "status": "PAID",
  "created_at": "2023-12-23T10:00:00Z",
  "order": {
    "id": 1024,
    "user_id": 55,
    "total_price": 150.00
  }
}
```

---

## 🚀 4. Missing Features (Roadmap)
*These features are supported by the database (`REFUNDED` status) but lack direct Admin API endpoints.*

| Feature | Description | Priority |
| :--- | :--- | :--- |
| **Manual Refund** | `POST /api/admin/payments/:id/refund` | Allow admin to trigger a refund via gateway. |
| **Force Status** | `PATCH /api/admin/payments/:id` | Allow admin to mark `PENDING` as `PAID` (Wire Transfer). |
