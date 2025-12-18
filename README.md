# 🛒 Online Market - Advanced E-commerce Backend

A powerful, scalable, and feature-rich e-commerce backend built with **NestJS**, **Prisma**, and **PostgreSQL**.

---

## 🌟 Key Features

### 🛍️ Product Catalog & Management
- **Advanced Filtering**: Search by category, brand, status, and price range.
- **Rich Media**: Multi-image support with primary image prioritization.
- **Attributes**: Dynamic product attributes for flexible specification.
- **Reviews & Ratings**: Comprehensive review system with moderation and automatic average rating calculation.
- **Categories & Subcategories**: Well-organized hierarchical catalog.

### 📦 Order & Checkout System
- **Coupon Integration**: Full validation logic (usage limits, dates, minimum order values) with automatic discount calculation.
- **Cart & Wishlist**: Persistent shopping cart and user wishlist.
- **Shipping Tracker**: Shipment creation and status tracking (DHL, FedEx, etc.).
- **Order History**: Complete status history tracking for every change.

### 📊 Admin Dashboard & Reports
- **Real-time Stats**: Instant overview of revenue, orders, active users, and product health.
- **Revenue Analytics**: Daily revenue trends for the last 30 days.
- **Top Sellers**: Automated tracking of best-selling products.
- **Low Stock Alerts**: Proactive notifications for items below threshold.
- **Admin Logs**: Comprehensive audit trail for all sensitive admin actions.

### 🔒 Security & Auth
- **JWT Authentication**: Secure user and admin sessions.
- **Role-Based Access Control**: Strict segregation between User and Admin permissions.
- **Token Invalidation**: Force logout capability for security sensitive events.

---

## 🛠️ Technology Stack
- **Framework**: [NestJS](https://nestjs.com/) (TypeScript)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Database**: PostgreSQL (Docker ready)
- **Documentation**: Swagger / OpenAPI 3.0
- **Testing**: Built-in comprehensive API Test Suite

---

## 🚀 Quick Start

### 1. Database Setup
Ensure you have Docker running, or update your `.env` with your PostgreSQL credentials.

```bash
# Sync database schema
npx prisma db push
```

### 2. Installation & Run
```bash
# Install dependencies
npm install

# Start in development mode
npm run start:dev
```

### 3. API Documentation
The API is fully documented and can be explored at:
- **Swagger UI**: `http://localhost:3000/api`
- **Interactive Tester**: Open `comprehensive-api-tester.html` locally
- **ERD Visualizer**: Open `erd-visualizer.html` locally

---

## 🧪 Testing
We provide a standalone comprehensive test suite to verify all 19 API groups:

```bash
# Run the test suite
node test-suite.js
```

---

## 📄 Documentation Files
- [ERD.md](file:///z:/al7arifa%20Freelance/online%20Market%20-%20backend/ecommerce-backend/ERD.md) - Mermaid diagram of the database.
- [project_analysis.md](file:///C:/Users/Administrator/.gemini/antigravity/brain/09d48536-0ccf4210-a538-8fd8ac54723b/project_analysis.md) - Deep dive into architecture.
- [enhancements_walkthrough.md](file:///C:/Users/Administrator/.gemini/antigravity/brain/09d48536-0ccf4210-a538-8fd8ac54723b/enhancements_walkthrough.md) - Detailed guide to new features.

---

## 📝 License
MIT Licensed. Developed with ❤️ for Advanced Agentic Coding.
