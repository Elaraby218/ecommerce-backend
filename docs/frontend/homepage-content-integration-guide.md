# 🖼️ Homepage & Content Integration Guide

## 📋 Overview
The Homepage Management module is the "Storefront Window." It allows Administrators to dynamically update the first thing customers see without requiring any code changes. This includes promotional banners, scrolling announcements, and featured section blocks.

### 📖 The Admin Story
*“Your store is alive, and you want the homepage to reflect that. Today, there's a flash sale, so you quickly add a new **Announcement Bar** that says 'Flash Sale: 50% Off!'. You then create a new **Homepage Section** with a stunning banner image that links directly to the 'Summer Collection'. You drag the sections around to ensure the most important deals are at the top. With a few clicks, you've transformed the storefront to match your latest marketing campaign.”*

### 🔐 Admin Permissions
- **Access**: Only users with the `ADMIN` role can access the `/admin/content` endpoints.
- **Capabilities**:
    - **Announcement Control**: Create, edit, or delete the scrolling alerts at the top of the site.
    - **Visual Builder**: Manage homepage sections with images, titles, and custom links.
    - **Display Strategy**: Toggle visibility of sections and announcements instantly.
    - **Ordering**: Define the exact sequence in which sections appear using the `display_order` field.

---

## 🏗️ 1. Required Pages & Features

### A. Homepage Builder (Admin View)
- **Path**: `GET /api/homepage` (to see current state) + Admin CRUD endpoints.
- **Purpose**: A workspace to manage the storefront's layout.
- **Key Features**:
  - **Announcement List**: Toggle active/inactive status for multiple alerts.
  - **Banner/Section Manager**: Create blocks with titles (EN/AR), an image, and a destination link.
  - **Sortable List**: A way to adjust the `display_order` of sections.

### B. User Side Homepage
- **Path**: `GET /api/homepage`
- **Purpose**: Fetches all active content in one go.
- **Data Structure**: Returns an object containing an `announcements` array and a `sections` array (sorted by `display_order`).

---

## 🛠️ 2. API Endpoint Details

### Homepage Content (Public)
| Action | Method | Endpoint | Data Returned |
| :--- | :--- | :--- | :--- |
| **Get Homepage** | `GET` | `/api/homepage` | Combined object of active announcements and sections |

### Announcement Management (Admin)
| Action | Method | Endpoint | Request Body |
| :--- | :--- | :--- | :--- |
| **Add Announcement**| `POST` | `/api/admin/content/announcements` | `{ "message_en": "...", "message_ar": "...", "is_active": true }` |
| **Update Ann.** | `PATCH` | `/api/admin/content/announcements/:id` | `{ "message_en": "...", "is_active": false }` |
| **Delete Ann.** | `DELETE`| `/api/admin/content/announcements/:id` | None |

### Section Management (Admin)
| Action | Method | Endpoint | Request Body |
| :--- | :--- | :--- | :--- |
| **Add Section** | `POST` | `/api/admin/content/sections` | `{ "title_en": "...", "title_ar": "...", "display_order": 1 }` |
| **Update Section** | `PATCH` | `/api/admin/content/sections/:id` | Same as above (all fields optional) |
| **Get Upload URL** | `POST` | `/api/admin/content/sections/:id/image` | `{ "filename": "banner.jpg", "mime": "image/jpeg" }` |
| **Complete Upload**| `POST` | `/api/admin/content/sections/:id/image/complete` | `{ "key": "...", "filename": "...", "mime": "...", "size": 1234 }` |
| **Delete Section** | `DELETE`| `/api/admin/content/sections/:id` | None |

> [!NOTE]
> **Image Upload Flow**: Just like categories, homepage sections use the 3-step flow:
> 1. Call `/image` to get a presigned URL.
> 2. `PUT` the file to S3 using that URL.
> 3. Call `/image/complete` to save the key to the database.

---

## 📊 3. Request Bodies & Responses

### [ADMIN] Create/Update Announcement
```json
{
  "message_en": "Winter Sale is Live!",
  "message_ar": "تخفيضات الشتاء بدأت!",
  "is_active": true
}
```
- **Fields**:
    - `message_en`: Required, String.
    - `message_ar`: Required, String.
    - `is_active`: Optional, Boolean.

### [ADMIN] Create/Update Homepage Section
```json
{
  "title_en": "New Arrivals",
  "title_ar": "وصل حديثاً",
  "image_url": "homepage/banner_01.jpg",
  "link": "/category/electronics",
  "display_order": 1,
  "is_visible": true
}
```
- **Fields**:
    - `title_en`: Required, String.
    - `title_ar`: Required, String.
    - `image_url`: Optional (S3 Key).
    - `link`: Optional (Internal path or URL).
    - `display_order`: Optional (Number).
    - `is_visible`: Optional (Boolean).

### [PUBLIC] GET /api/homepage Response
```json
{
  "announcements": [
    { "id": 1, "message_en": "Free shipping over $50", "is_active": true }
  ],
  "sections": [
    { 
      "id": 10, 
      "title_en": "Winter Collection", 
      "image_url": "homepage/winter.jpg", 
      "link": "/category/winter-2024",
      "display_order": 1
    }
  ]
}
```

---

## 💡 Implementation Tips

1.  **Image Handling**: For the `image_url` in sections, use the standard storage upload flow.
2.  **Multilingual Support**: Always provide fields for both English (`en`) and Arabic (`ar`).
3.  **Link Destinations**: Links can be internal paths (e.g., `/products/123`) or full external URLs.
4.  **Drag & Drop**: On the admin side, use a library like `react-beautiful-dnd` to manage the `display_order` intuitively.
