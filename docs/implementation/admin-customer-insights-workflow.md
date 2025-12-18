# 👤 Admin Customer Insights & Management Workflow

When an Admin manages a user profile, they have 360-degree visibility into that customer's interactions with the store. This is used for support, security, and sales strategy.

---

## 🔍 1. Capabilities: What can the Admin see?

Your system provides dedicated admin-only endpoints to peek into a user's current state:

### **A. Real-Time Shopping Cart**
- **Endpoint**: `GET /api/admin/users/:userId/cart`
- **Purpose**: See items currently in the user's cart. Helpful for assisting customers who can't checkout or for identifying purchase intent.

### **B. Personal Wishlist (Favorites)**
- **Endpoint**: `GET /api/admin/users/:userId/wishlist`
- **Purpose**: See which products the user is "tracking" but hasn't committed to yet. Excellent for sending targeted discounts on those specific products.

### **C. Transactional Order History**
- **Endpoint**: `GET /api/admin/users/:userId/orders`
- **Purpose**: View every order the user has ever placed, their total spend, and their preferred shipping addresses.

---

## 🛠️ 2. The Process: Admin Operation Flow

### **Step 1: The User Directory**
1.  Admin opens the **User List** (`GET /api/admin/users`).
2.  Filters by `search` (name/email), `role`, or `status` (Active/Suspended).

### **Step 2: Deep Dive into the Profile**
1.  Admin clicks a user to see the **Full Detail** (`GET /api/admin/users/:userId`).
2.  The Frontend should display a multi-tab view:
    - **Tab 1: General Info**: Registration date, account status, security logs.
    - **Tab 2: Orders**: List of past purchases and their status.
    - **Tab 3: Shopping Cart**: Real-time items pending.
    - **Tab 4: Wishlist**: Products the user loves/wants.

### **Step 3: Taking Control (Security Actions)**
If a user is being suspicious or requests account closure:
1.  **Suspend**: `PATCH /api/admin/users/:userId/suspend` (Blocks login immediately).
2.  **Activate**: `PATCH /api/admin/users/:userId/activate` (Restores access).
3.  **Force Logout**: `POST /api/admin/users/:userId/force-logout` (Invalidates all active sessions/JWTs—often used if a user's account is compromised).

---

## 📉 3. CRM & Marketing Scenarios

| Scenario | Admin Insight | Admin Action |
|:---|:---|:---|
| **Support Request** | "I can't see the item I added!" | Admin checks `Cart` endpoint to verify the item is recorded in DB. |
| **Sales Lead** | "User has a $2000 watch in their Wishlist for 10 days." | Admin generates a 5% discount for that specific user. |
| **Suspected Fraud** | "User has 5 high-value carts from 5 different IPs." | Admin triggers `Force Logout` and `Suspend`. |

---
> [!IMPORTANT]
> **Privacy Note**: These insights are **Read-Only**. Admins can see what a user has in their cart/wishlist, but they should not add or remove items on behalf of the user to prevent confusion and maintain security integrity.
