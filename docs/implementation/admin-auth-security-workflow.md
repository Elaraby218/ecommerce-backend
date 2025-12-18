# 🔐 Admin Authentication & Security Workflow

The Admin Panel is protected by a multi-layered security system that ensures only authorized personnel can access sensitive store data and financial reports.

---

## 🏗️ 1. The Security Architecture
Your system uses **JWT (JSON Web Tokens)** and **RBAC (Role-Based Access Control)**.

1.  **JWT**: A secure "Passport" given to the Admin after login. It must be included in every subsequent API request.
2.  **RBAC**: Even with a valid token, the system checks if the user has the `ADMIN` role before allowing access to sensitive endpoints like `/api/admin/*`.

---

## 🛠️ 2. The Process: Step-by-Step

### **Step A: Secure Login**
1.  **Action**: Admin enters credentials into the Admin Portal.
2.  **Trigger**: `POST /api/admin/auth/login`.
3.  **Validation**: 
    - The backend checks the email/password.
    - **CRITICAL**: The backend verifies the user has the `Role.ADMIN`. If they are a standard `USER`, the login is rejected even with the correct password.
4.  **Result**: The Admin receives an `access_token` and their profile details.

### **Step B: Session Management (Frontend)**
1.  **Storage**: The Frontend stores the JWT in a secure `HttpOnly` Cookie or a localized state (Zustand/Redux).
2.  **Authorization**: Every API call to an admin endpoint MUST include the header:
    `Authorization: Bearer <YOUR_JWT_TOKEN>`

### **Step C: Security Auditing**
Every action an admin takes (e.g., changing a price, deleting a review) is logged.
1.  **Action**: System records the `admin_id`, `action`, and `target_id`.
2.  **Verification**: Admins can view these logs via `GET /api/admin/logs`.

### **Step D: Graceful Logout**
1.  **Action**: Admin clicks "Logout."
2.  **Trigger**: `POST /api/admin/auth/logout`.
3.  **Result**: The token is invalidated on the client side, and the session is closed.

---

## 🛡️ 3. Advanced Security: Force Logout
What if an Admin's laptop is stolen or their account is compromised?

1.  **Admin Action**: A Super-Admin opens the compromised user's profile.
2.  **Trigger**: `POST /api/admin/users/:userId/force-logout`.
3.  **How it Works**: 
    - The backend increments the user's `token_version` in the database.
    - All existing JWTs for that user immediately become **invalid** because the versions no longer match.
    - The user is kicked out of all devices globally.

---

## 📉 Admin Security Summary

| Feature | Method | Purpose |
|:---|:---|:---|
| **Login** | `/admin/auth/login` | Secure entry for authorized roles. |
| **RBAC** | `@Roles(Role.ADMIN)` | Permission gatekeeping for endpoints. |
| **Activity Log**| `/admin/logs` | Accountability for all admin actions. |
| **Force Logout**| `/admin/users/:id/force-logout` | Immediate emergency session termination. |

---
> [!IMPORTANT]
> **Warning**: Never share JWT tokens in logs or plain text. In the frontend, always clear the token from memory immediately upon logout or session expiration.
