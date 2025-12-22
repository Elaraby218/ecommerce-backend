# 📊 ERD Gap Analysis: Completing the System

To move from a functional backend to a **professional-grade e-commerce platform**, the database schema (ERD) needs to handle complex business logic. Here is what is currently missing:

---

## 1. 👕 Product Variants (Advanced Stock)
**Current State**: Attributes are just simple text descriptions.
**The Gap**: If you sell a shirt in **Red** and **Blue**, or **Small** and **Large**, the current system cannot track that you have 10 "Red-Small" and 0 "Blue-Large."
**Missing Entity**:
- `ProductVariant`: Links a specific combination of attributes to its own `sku`, `price`, and `inventory_id`.

---

## 2. 🔄 Returns & Refunds (Post-Purchase)
**Current State**: Orders can be marked as `RETURNED`, but there is no "process."
**The Gap**: Users need a way to request a return, upload photos of a damaged item, and Admins need to approve/reject the request.
**Missing Entities**:
- `ReturnRequest`: `order_id`, `reason`, `status` (PENDING, APPROVED, REJECTED), `admin_note`.
- `RefundTransaction`: Linked to the return, tracking the money sent back to the customer.

---

## 3. 🎫 Support & Communication
**Current State**: No way for a user to talk to an Admin.
**The Gap**: A "Contact Us" or "Support Ticket" system is vital for trust.
**Missing Entities**:
- `SupportTicket`: `user_id`, `subject`, `priority`, `status` (OPEN, CLOSED).
- `TicketMessage`: The actual chat history between the user and the admin.

---

## 4. 🔔 Notifications System
**Current State**: The system "does things" but doesn't "tell anyone."
**The Gap**: Users should be notified when their order is shipped. Admins should be notified when stock is low.
**Missing Entity**:
- `Notification`: `user_id`, `title`, `message`, `is_read`, `type` (ORDER_UPDATE, PROMO, STOCK_ALERT).

---

## 5. 📧 User Security & Audit
**Current State**: Only basic profile info.
**The Gap**: Security tracking for password changes, email verification tokens, and login attempts.
**Missing Entities**:
- `SecurityLog`: `user_id`, `action` (PASSWORD_RESET, EMAIL_CHANGE), `ip_address`.
- `VerificationToken`: To handle secure email confirmations or password resets (expiry, used_status).

---

## 6. ⚙️ Global Site Settings
**Current State**: Everything is hardcoded in the app.
**The Gap**: Admins should be able to change site-wide rules without a developer.
**Missing Entity**:
- `SiteSettings`: `tax_rate`, `default_currency`, `contact_email`, `social_links`, `maintenance_mode`.

---

## 7. 🏷️ Marketing & SEO Beyond Categories
**Current State**: Basic descriptions.
**The Gap**: Specialized tracking for SEO and grouping.
**Missing Entities**:
- `ProductTag`: Simple labels (e.g., "BestSeller", "NewArrival", "Summer") for filter grouping.
- `SEOData`: `meta_title`, `meta_description`, `canonical_url` for every product and category.

---

### **Summary Recommendations**
1.  **High Priority**: `ProductVariant` (If you sell sizes/colors).
2.  **Medium Priority**: `ReturnRequest` and `Notification`.
3.  **Low Priority**: `SiteSettings` and `SupportTicket`.

Would you like me to generate the Prisma code for any of these new models?
