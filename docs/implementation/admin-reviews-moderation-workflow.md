# ⭐ Admin Review Moderation Workflow

Review moderation is critical for protecting your brand's reputation and ensuring that product feedback is authentic and respectful.

---

## 🔍 1. Capabilities: What can the Admin do?

The Admin acts as the "Content Moderator" with the following powers:
1.  **Global Review Audit**: View a list of all reviews across all products.
2.  **State Management**: Move reviews through the moderation lifecycle (`PENDING` -> `APPROVED` or `REJECTED`).
3.  **Content Cleanup**: Permanently delete spam or offensive reviews.
4.  **Product Specific View**: Filter reviews for a single product to investigate specific quality issues.

---

## 🛠️ 2. The Process: Step-by-Step

### **Step A: The Moderation Queue**
1.  **Action**: Admin opens the "Review Moderation" dashboard.
2.  **Trigger**: `GET /api/admin/reviews?status=PENDING`.
3.  **UI Goal**: Display a list of new reviews that haven't been shown to customers yet.

### **Step B: Evaluation & Action**
For each review in the queue, the Admin reads the comment and checks the rating:

#### **Case 1: Positive/Valid Feedback**
1.  **Action**: Admin clicks "Approve."
2.  **Trigger**: `PATCH /api/admin/reviews/:reviewId/approve`.
3.  **Result**: The review status becomes `APPROVED`. It is now visible to all customers on the Product Detail page.

#### **Case 2: Offensive/Inappropriate Content**
1.  **Action**: Admin clicks "Reject."
2.  **Trigger**: `PATCH /api/admin/reviews/:reviewId/reject`.
3.  **Result**: The review status becomes `REJECTED`. It remains in the database for history but is **hidden** from customers.

#### **Case 3: Malicious Spam**
1.  **Action**: Admin clicks "Delete."
2.  **Trigger**: `DELETE /api/admin/reviews/:reviewId`.
3.  **Result**: The review is permanently purged from the system.

### **Step C: User Profile Context**
If a specific user is constantly posting spam:
1.  **Action**: Admin opens the user's profile from the review link.
2.  **Trigger**: `GET /api/admin/users/:userId`.
3.  **Action**: Use the **Customer Insights Workflow** to suspend the user if necessary.

---

## 📉 3. Review Status Reference Table

| Status | Meaning | Visibility |
|:---|:---|:---|
| `PENDING` | Newly submitted; waiting for Admin review. | **Hidden** |
| `APPROVED`| Verified by Admin as valid feedback. | **Public** |
| `REJECTED`| Flagged as inappropriate or biased. | **Hidden** |

---

## 🚀 4. Proactive Quality Control

In a high-end Admin Panel, the dashboard should show **"Average Product Rating"** trends.
- If a product's average rating drops below 3.0 stars, the Admin should receive an **Alert**.
- This indicates a potential quality issue with the supplier or the product description, allowing the Admin to either update the product info or remove it from the store.

---
> [!TIP]
> **Pro Tip**: When approving reviews, prioritize those with images (if implemented) or long, detailed comments. These "High-Quality" reviews build the most trust with future buyers.
