# 💳 Admin Payment Integration Guide

## 📋 Overview
The Payment Management module is the financial control center. It allows the Admin to view every dollar flowing through the system, link payments to orders, and trace transaction histories.

## 🌟 1. User Stories & Admin Workflow

### Story A: The "Daily Reconciliation" (Audit)
**Actor**: Finance Manager
**Scenario**: At the end of the day, the manager wants to ensure all "Shipped" orders have a captured payment.
1.  **Action**: Opens the **Transactions Table**.
2.  **View**: Scans the list for `status: PENDING` or `FAILED`.
3.  **Investigate**: clicks on a FAILED transaction to see the `order_id`.
4.  **Resolution**: Contacts the customer to retry payment before the warehouse wastes time packing the box.

### Story B: The "Dispute Resolution" (Support)
**Actor**: Customer Support Agent
**Scenario**: A customer claims they were charged twice.
1.  **Action**: Agent searches the payment history by `order_id`.
2.  **View**: Sees two records: one `FAILED` and one `PAID`.
3.  **Resolution**: The agent screenshot this evidence to show the customer only one charge went through, resolving the dispute instantly without needing to access the Stripe dashboard.

---

## 🧩 2. Financial States (Enums)

The frontend must handle these specific status colors/badges:

| Status | badge Color | Meaning |
| :--- | :--- | :--- |
| `PENDING` | 🟡 Yellow | Default state. Transaction initiated but not verified. |
| `PAID` | 🟢 Green | Success. Money is in the bank. |
| `FAILED` | 🔴 Red | Card declined or error. Do not ship. |
| `REFUNDED`| 🟣 Purple | Transaction reversed (Full or Partial). |

---

## 🛠️ 3. API Integration (Endpoints & Contracts)

### A. List All Payments (Audit Log)
**Endpoint**: `GET /api/admin/payments`
**Purpose**: The main table view for the Payments page.

**Response Structure (Array):**
```json
[
  {
    "id": 101,
    "order_id": 5055,
    "amount": 299.99,
    "payment_method": "stripe",
    "status": "PAID",
    "transaction_reference": "pi_3M9...",
    "created_at": "2024-12-20T10:00:00Z",
    "order": {
      "id": 5055,
      "user_id": 42,
      "order_status": "CONFIRMED"
    }
  }
]
```

### B. Get Payment Details (Deep Dive)
**Endpoint**: `GET /api/admin/payments/:id`
**Purpose**: A modal or detailed view showing full metadata.

**Response Structure (Object):**
```json
{
  "id": 101,
  "order_id": 5055,
  "amount": 299.99,
  "payment_method": "stripe",
  "status": "PAID",
  "transaction_reference": "pi_3M9...",
  "created_at": "2024-12-20T10:00:00Z",
  "updated_at": "2024-12-20T10:00:05Z"
}
```

---

## 🚀 4. Future Integration (Roadmap)

*These endpoints are planned for the next sprint to allow direct management actions.*

### C. Process Refund (Planned)
**Endpoint**: `POST /api/admin/payments/:id/refund`
**Request Body**:
```json
{
  "amount": 50.00, 
  "reason": "Customer returned item"
}
```

### D. Manual Verification (Planned)
**Endpoint**: `PATCH /api/admin/payments/:id`
**Request Body**:
```json
{
  "status": "PAID",
  "note": "Manually verified wire transfer"
}
```
