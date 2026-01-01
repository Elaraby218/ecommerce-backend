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

## 🚀 Vercel Deployment

### Prerequisites
1. A Vercel account ([sign up here](https://vercel.com))
2. PostgreSQL database (recommended: [Neon](https://neon.tech), [Supabase](https://supabase.com), or [Railway](https://railway.app))
3. AWS S3 bucket or compatible storage (optional, for image uploads)

### Required Environment Variables
Configure these in your Vercel project settings:

```bash
# Database
DATABASE_URL="postgresql://user:password@host:5432/dbname?schema=public"

# JWT Authentication
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# S3 Storage (Optional - for image uploads)
S3_REGION="us-east-1"
S3_BUCKET="your-bucket-name"
S3_ACCESS_KEY_ID="your-access-key"
S3_SECRET_ACCESS_KEY="your-secret-key"
S3_ENDPOINT="" # Optional: for MinIO or other S3-compatible services

# Email (Optional - for verification emails)
SMTP_ENABLED="false"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="no-reply@yourdomain.com"

# Environment
NODE_ENV="production"
```

### Deployment Steps

1. **Install Vercel CLI** (optional, for CLI deployment):
```bash
npm i -g vercel
```

2. **Deploy via Vercel Dashboard** (recommended):
   - Push your code to GitHub/GitLab/Bitbucket
   - Import the repository in Vercel
   - Add environment variables in project settings
   - Deploy automatically on push

3. **Deploy via CLI**:
```bash
vercel --prod
```

4. **Run Database Migrations**:
After first deployment, run migrations from your local machine:
```bash
# Set DATABASE_URL to your production database
npx prisma db push
```

### Troubleshooting

**Build Fails with "Cannot find module '@prisma/client'"**
- Solution: The `postinstall` script should handle this automatically. If it persists, check that `prisma` is in `dependencies`, not `devDependencies`.

**Database Connection Timeout**
- Solution: Ensure your DATABASE_URL includes connection pooling parameters:
  ```
  DATABASE_URL="postgresql://user:pass@host/db?connection_limit=1&pool_timeout=10"
  ```

**Function Timeout (60s limit exceeded)**
- Solution: Optimize slow queries or upgrade to Vercel Pro for longer timeouts.

**S3 Operations Fail**
- Solution: Verify S3 credentials are set in Vercel environment variables. The app will start without S3, but image uploads will fail.

---

## 📄 Documentation Files
- [ERD.md](file:///z:/al7arifa%20Freelance/online%20Market%20-%20backend/ecommerce-backend/ERD.md) - Mermaid diagram of the database.
- [project_analysis.md](file:///C:/Users/Administrator/.gemini/antigravity/brain/09d48536-0ccf4210-a538-8fd8ac54723b/project_analysis.md) - Deep dive into architecture.
- [enhancements_walkthrough.md](file:///C:/Users/Administrator/.gemini/antigravity/brain/09d48536-0ccf4210-a538-8fd8ac54723b/enhancements_walkthrough.md) - Detailed guide to new features.

---

## 📝 License
MIT Licensed. Developed with ❤️ for Advanced Agentic Coding.
