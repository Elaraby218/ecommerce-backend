# 👥 User Management Integration Guide

## 📋 Overview
This module is the "Customer Command Center." The frontend allows Administrators to monitor user registration, analyze shopping behavior (Wishlists/Carts), and take disciplinary or security actions when necessary.

### 📖 The Admin Story
*“As an Admin, you are the guardian of the store's community. You browse the directory to ensure every user has a smooth experience. If you detect a security threat or a problematic user, you hold the keys to instantly **Force Logout** their sessions and **Suspend** their access to protect the platform. Conversely, you act as a high-level support agent—peeking into a user's **Cart** or **Wishlist** to understand their needs and help them resolve issues with their previous orders.”*

### 🔐 Admin Permissions
- **Access**: Only users with the `ADMIN` role can access these endpoints.
- **Capabilities**:
    - **User Audit**: View full profile details, account creation dates, and last login timestamps.
    - **Behavioral Insights**: Access private cart and wishlist data to understand customer interests.
    - **Account Moderation**: Ability to "Suspend" (ban) or "Activate" any user account instantly.
    - **Security Override**: Authority to "Force Logout" a user, instantly invalidating all their active login sessions.

---

## 🏗️ 1. Required Pages & Features

### A. Customer Directory (List View)
- **Path**: `GET /api/admin/users`
- **Purpose**: A central hub to browse, search, and manage all registered users.
- **Filters**:
  - `search`: Searches by `full_name` or `email` (case-insensitive).
  - `status`: Filter by `AccountStatus` (`ACTIVE`, `SUSPENDED`).
  - `role`: Filter by `Role` (`USER`, `ADMIN`).
  - `startDate` / `endDate`: Filter by registration date.

### B. User Profile Details
- **Path**: `GET /api/admin/users/:userId`
- **Purpose**: Detailed view of a specific user.
- **Key Features**:
  - **Account Controls**: Buttons to "Suspend" or "Activate" the account.
  - **Security**: "Force Logout" button to disconnect the user from all devices (invalidates tokens).
  - **Activity Tabs**:
    - **Orders**: View order history for this specific user.
    - **Cart**: See what the user currently has in their shopping cart.
    - **Wishlist**: View items the user has saved for later.

---

## 🛠️ 2. API Endpoint Details

### User Actions

| Action | Method | Endpoint | Request Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| **List Users** | `GET` | `/api/admin/users` | Query Params | Returns array of users with filters. |
| **User Details** | `GET` | `/api/admin/users/:userId` | None | Basic profile info. |
| **Suspend User** | `PATCH` | `/api/admin/users/:userId/suspend` | None | Bans the user from logging in. |
| **Activate User** | `PATCH` | `/api/admin/users/:userId/activate` | None | Restores access for a suspended user. |
| **Force Logout** | `POST` | `/api/admin/users/:userId/force-logout` | None | Invalidates all active sessions/JWTs. |

### User-Specific Data

| Action | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **User Orders** | `GET` | `/api/admin/users/:userId/orders` | Full order history for this user. |
| **User Wishlist** | `GET` | `/api/admin/users/:userId/wishlist` | Current items in their wishlist. |
| **User Cart** | `GET` | `/api/admin/users/:userId/cart` | Current items in their active cart. |

---

## 📊 3. Data Structures

### User Object Example
```json
{
  "id": 1,
  "full_name": "John Doe",
  "email": "john@example.com",
  "role": "USER",
  "account_status": "ACTIVE",
  "created_at": "2023-01-01T10:00:00Z",
  "last_login_at": "2023-12-20T15:30:00Z"
}
```

### Force Logout Response
```json
{
  "message": "User logged out from all devices."
}
```

---

## 🔢 4. Enum Definitions

### AccountStatus
- `ACTIVE`: User has full access.
- `SUSPENDED`: User is blocked from authenticating.

### Role
- `USER`: Regular customer.
- `ADMIN`: Staff member with access to the admin panel.

---

## 💡 Implementation Tips

1.  **Safety First**: Always show a confirmation modal before "Suspending" or "Force Logging Out" a user.
2.  **Status Visuals**: 
    - Use a **Red Badge** or "Banned" icon for `SUSPENDED` users.
    - Use a **Green Badge** for `ACTIVE` users.
3.  **Search Experience**: Implement a "Debounce" (e.g., 300ms) on the search input to avoid hitting the API on every single keystroke.
4.  **Deep Linking**: Allow clicking on an Order ID within the "User Orders" tab to navigate directly to the Order Details page.
