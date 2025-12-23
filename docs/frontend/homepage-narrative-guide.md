# 🎭 Homepage Narrative: Stories & Workflows

This document explains the "Life Cycle" of the storefront content. It helps developers understand **why** these features exist and how they work together to create a premium shopping experience.

---

## 🌟 1. The Customer Story: "The First Impression"

**Scenario**: *Sarah is looking for a new winter jacket.*

1.  **The Arrival**: Sarah opens the app. The first thing she sees is a thin bar at the very top (the **Announcement Bar**) saying *"Free Shipping on all orders over $100!"*. She immediately feels more inclined to buy.
2.  **The Hook**: Below the header, she sees a massive, beautiful image of a snowy mountain with the title *"Winter Collection 2024"* (a **Homepage Section**). 
3.  **The Action**: She clicks the image. Because the Admin set a **Destination Link**, the app instantly takes her to the "Winter Jackets" category page.
4.  **The Personalized Experience**: Since Sarah's phone is set to Arabic, she sees *"مجموعة الشتاء ٢٠٢٤"* and the layout is perfectly mirrored. She feels the store is made specifically for her.
5.  **The Discovery**: Scrolling down, Sarah sees other sections—"Best Sellers," "New Electronics," and "Flash Sales." Each one was placed there by the Admin to guide her journey.

---

## 🛠️ 2. The Admin Story: "The Storefront Guardian"

**Scenario**: *Ali is the Store Manager. He needs to launch a "Blue Friday" sale.*

### A. Controlling the Visual Flow
Ali doesn't just "upload images." He builds a journey.
- **Detailed Action**: Ali goes to the **Homepage Builder**. He creates a new Section. 
- **The "Why"**: He uploads a "Blue Friday" banner. He sets the `display_order` to `1` because he wants this to be the very first thing people see. 
- **The Result**: The "New Arrivals" section automatically moves down to `2`.

### B. Managing Scarcity & Urgency (Announcements)
- **Detailed Action**: Ali creates an Announcement: *"Sale ends in 2 hours!"*.
- **The "Why"**: He sets `is_active` to `true`. 
- **The Result**: Every customer currently on the site seeing the old "Welcome" message suddenly sees the "Urgent" message upon their next refresh.

### C. Driving Traffic (Destination Links)
- **Detailed Action**: Ali doesn't want users to just look at the banner; he wants them to shop. He goes to the banner settings and pastes the link: `/categories/blue-friday`.
- **The "Why"**: Instead of users getting lost in the menu, the banner acts as a "Fast Track" to the products.

### D. Multi-Market Control
- **Detailed Action**: Ali writes the message in English, then clicks the Arabic tab and writes the translation.
- **The "Why"**: He manages one store, but serves two languages. The system ensures the right content reaches the right user.

---

## 🔍 3. Detailed Admin Capabilities (What can you actually do?)

| Capability | Admin Action | Business Value |
| :--- | :--- | :--- |
| **Instant Updates** | Change text/images and click "Save". | No need to wait for a developer to push code. |
| **Draft Mode** | Set `is_visible` to `false`. | Prepare a Sale banner on Monday, but hide it until Friday morning. |
| **Sequencing** | Adjust `display_order` numbers. | Prioritize high-profit items at the top of the page. |
| **Traffic Routing**| Update the `link` field anytime. | Change where a banner goes if a specific category sells out. |
| **Cleanup** | `Delete` old sections or announcements. | Keep the store looking fresh and uncluttered. |

---

## 🔗 4. The Technical Blueprint (Endpoints)

### For the Customer (Public App)
- `GET /api/homepage`: Fetches everything needed to render the stories above.

### For the Admin (Management Panel)
**Announcements (Top Bar Notifications):**
- `POST /api/admin/content/announcements`: Create a new alert.
- `PATCH /api/admin/content/announcements/:id`: Edit text or toggle ON/OFF.
- `DELETE /api/admin/content/announcements/:id`: Permenantly remove.

**Homepage Sections (Banners & Blocks):**
- `POST /api/admin/content/sections`: Create a new visual block.
- `PATCH /api/admin/content/sections/:id`: Update title, link, or order.
- `POST /api/admin/content/sections/:id/image`: Get presigned S3 upload URL.
- `POST /api/admin/content/sections/:id/image/complete`: Finalize image upload.
- `DELETE /api/admin/content/sections/:id`: Remove a section from the home page.
