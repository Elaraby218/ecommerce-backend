# 💳 Admin Payment Management & Auditing Workflow

In a production e-commerce environment, the Admin's role in payment management is focused on **Financial Auditing**, **Transaction Verification**, and **Exception Handling** (like refunds).

---

## 🔍 1. Capabilities: What can the Admin do?

The Admin acts as the "Financial Controller" of the store with the following capabilities:
1.  **Global Transaction Log**: View a master list of all payment attempts across the entire store.
2.  **Order Matching**: Verify that an Order's `PAID` status matches a successful transaction in the payment gateway.
3.  **Troubleshooting**: Investigate `FAILED` payments to provide customer support (e.g., explaining a bank decline).
4.  **Refund Processing**: Reversing transactions when an order is cancelled or items are returned.

---

## 🛠️ 2. The Process: Step-by-Step

### **Step A: Daily Financial Audit**
1.  **Overview**: Admin monitors the master log via `GET /api/admin/payments`.
2.  **Filtering**: Sorting by `FAILED` status to identify stuck orders, or by date to reconcile daily revenue.
3.  **Revenue Verification**: Matching the "Net Revenue" in the **Dashboard** (`GET /api/admin/reports/dashboard`) with the sum of successful payments.

### **Step B: Investigating a Specific Payment**
If a customer claims they were charged but the order is still "Pending":
1.  **Retrieve Details**: Admin uses `GET /api/admin/payments/:paymentId`.
2.  **Check Reference**: Admin looks at the `transaction_reference` (e.g., Stripe's `ch_...` or PayPal's `id`).
3.  **Cross-Check**: Admin logs into the Payment Provider portal (Stripe/PayPal dashboard) using this reference to see the "Raw Log" from the bank.

### **Step C: Processing Exception (Refunds)**
When an order needs to be returned or cancelled:
1.  **Initiate**: Admin opens the Order Details.
2.  **Trigger Refund**: Use `POST /api/admin/orders/:orderId/refund`.
    - **Backend Action**: 
        - The Order status changes to `CANCELLED`.
        - The Payment status changes to `REFUNDED`.
        - A record is added to the Transaction History.
3.  **Communication**: System (or Admin manually) notifies the user that the funds will return to their card in 5-10 business days.

---

## 🧾 3. Payment Status Reference Table

| Status | Meaning | Admin Action Required? |
|:---|:---|:---|
| `SUCCESS` | Money is captured and cleared. | **No** - Order can proceed to fulfillment. |
| `PENDING` | User initiated but hasn't finished (e.g., left Stripe page). | **No** - Wait for user or system timeout. |
| `FAILED` | Bank/Provider rejected the transaction. | **Yes** - Monitor for support requests. |
| `REFUNDED`| Money returned to the customer. | **Audit** - Ensure items were returned to inventory. |

---

## 🛡️ 4. Security & Best Practices

1.  **PII Protection**: The system should store **Transaction IDs**, not raw credit card numbers. 
2.  **Audit Trail**: Every refund or manual payment status change is recorded in the **Admin Logs** (`GET /api/admin/logs`) to prevent internal fraud.
3.  **Separation of Duties**: In larger teams, the person who "Ships" the order should be different from the person who "Refunds" the payment.

---
> [!IMPORTANT]
> **Warning**: Never manually set an order to "Paid" without verifying the transaction reference in the payment gateway. This is the #1 way scammers try to get free products.
