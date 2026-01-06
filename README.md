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

## � Environment Setup Guide

### Step-by-Step API Keys Configuration

Create a `.env` file in the root directory and follow these detailed steps for each service:

---

#### 1️⃣ **Database Configuration (PostgreSQL)**

**Option A: Local PostgreSQL**
1. Download and install PostgreSQL from [postgresql.org/download](https://www.postgresql.org/download/)
2. During installation, set a password for the postgres user
3. Open pgAdmin or use terminal to create a new database:
   ```sql
   CREATE DATABASE ecommerce_db;
   ```
4. Copy your connection string to `.env`:
   ```env
   DATABASE_URL="postgresql://postgres:your_password@localhost:5432/ecommerce_db?schema=public"
   ```

**Option B: Cloud Database (Neon - Recommended for Production)**
1. Visit [neon.tech](https://neon.tech)
2. Sign up for a free account
3. Click **"Create Project"**
4. Choose your region (closest to your users)
5. Copy the connection string shown (starts with `postgresql://`)
6. Paste in `.env`:
   ```env
   DATABASE_URL="postgresql://user:pass@ep-cool-sound-123456.us-east-2.aws.neon.tech/neondb?sslmode=require"
   ```

**Option C: Supabase**
1. Visit [supabase.com](https://supabase.com)
2. Sign in and create a new project
3. Wait for database provisioning (~2 minutes)
4. Go to **Settings** → **Database**
5. Copy the **Connection String** (URI format)
6. Replace `[YOUR-PASSWORD]` with your actual database password
7. Paste in `.env`:
   ```env
   DATABASE_URL="postgresql://postgres.xxx:password@aws-0-us-east-1.pooler.supabase.com:5432/postgres"
   ```

---

#### 2️⃣ **JWT Secret (Authentication)**

**Simple Generation:**
1. Open your terminal
2. Run one of these commands:
   ```bash
   # Node.js
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   
   # Or use an online generator
   # Visit: https://generate-secret.vercel.app/64
   ```
3. Copy the generated string
4. Paste in `.env`:
   ```env
   JWT_SECRET="your_generated_64_character_random_string_here"
   ```

**⚠️ Security Note**: Never use simple words or commit this secret to Git!

---

#### 3️⃣ **AWS S3 Storage (For Image Uploads)**

**Step 1: Create AWS Account**
1. Visit [aws.amazon.com](https://aws.amazon.com)
2. Click **"Create an AWS Account"**
3. Complete registration (requires credit card, but free tier available)

**Step 2: Create S3 Bucket**
1. Log into AWS Console
2. Search for **"S3"** in the services search
3. Click **"Create bucket"**
4. Enter a unique bucket name (e.g., `my-ecommerce-images`)
5. Choose region (e.g., `us-east-1`)
6. **Uncheck** "Block all public access" (for image serving)
7. Acknowledge the warning
8. Click **"Create bucket"**

**Step 3: Set Bucket CORS**
1. Click on your newly created bucket
2. Go to **Permissions** tab
3. Scroll to **Cross-origin resource sharing (CORS)**
4. Click **Edit** and paste:
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
       "AllowedOrigins": ["*"],
       "ExposeHeaders": ["ETag"]
     }
   ]
   ```
5. Click **Save changes**

**Step 4: Create IAM User**
1. Search for **"IAM"** in AWS services
2. Click **"Users"** → **"Add users"**
3. Enter username: `ecommerce-s3-user`
4. Select **"Access key - Programmatic access"**
5. Click **Next: Permissions**
6. Click **"Attach existing policies directly"**
7. Search and select **"AmazonS3FullAccess"**
8. Click **Next** → **Next** → **Create user**
9. **⚠️ IMPORTANT**: Copy the **Access key ID** and **Secret access key** (shown only once!)

**Step 5: Add to .env**
```env
S3_REGION="us-east-1"
S3_BUCKET="my-ecommerce-images"
S3_ACCESS_KEY_ID="AKIAIOSFODNN7EXAMPLE"
S3_SECRET_ACCESS_KEY="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
S3_ENDPOINT=""  # Leave empty for AWS S3
```

**Alternative: MinIO (Self-hosted S3)**
1. Visit [min.io](https://min.io)
2. Download MinIO server
3. Run: `minio server /data`
4. Access console at `http://localhost:9001`
5. Create a bucket and access keys
6. Add to `.env`:
   ```env
   S3_REGION="us-east-1"
   S3_BUCKET="ecommerce"
   S3_ACCESS_KEY_ID="minioadmin"
   S3_SECRET_ACCESS_KEY="minioadmin"
   S3_ENDPOINT="http://localhost:9000"
   ```

---

#### 4️⃣ **Email Service (SMTP) - Optional**

**Option A: Gmail (Free)**
1. Visit [myaccount.google.com](https://myaccount.google.com)
2. Go to **Security**
3. Enable **2-Step Verification** (required for app passwords)
4. Search for **"App passwords"**
5. Click **"App passwords"**
6. Select **App**: "Mail", **Device**: "Other (Custom name)"
7. Enter "Ecommerce Backend"
8. Click **Generate**
9. Copy the 16-character password (shown once)
10. Add to `.env`:
    ```env
    SMTP_ENABLED="true"
    SMTP_HOST="smtp.gmail.com"
    SMTP_PORT="587"
    SMTP_SECURE="false"
    SMTP_USER="your-email@gmail.com"
    SMTP_PASS="abcd efgh ijkl mnop"  # The 16-char app password
    SMTP_FROM="no-reply@yourdomain.com"
    ```

**Option B: SendGrid (Recommended for Production)**
1. Visit [sendgrid.com](https://sendgrid.com)
2. Sign up for free account (100 emails/day free)
3. Go to **Settings** → **API Keys**
4. Click **"Create API Key"**
5. Name it "Ecommerce Backend"
6. Choose **"Full Access"**
7. Click **Create & View**
8. Copy the API key (starts with `SG.`)
9. Add to `.env`:
    ```env
    SMTP_ENABLED="true"
    SMTP_HOST="smtp.sendgrid.net"
    SMTP_PORT="587"
    SMTP_SECURE="false"
    SMTP_USER="apikey"
    SMTP_PASS="SG.your_actual_api_key_here"
    SMTP_FROM="noreply@yourdomain.com"
    ```

**Option C: Disable Email (Development)**
```env
SMTP_ENABLED="false"
```

---

#### 5️⃣ **Final .env File Example**

```env
# Database (Required)
DATABASE_URL="postgresql://user:pass@host:5432/dbname?schema=public"

# JWT Authentication (Required)
JWT_SECRET="generate_a_secure_random_string_here_64_characters_minimum"

# AWS S3 Storage (Required for image uploads)
S3_REGION="us-east-1"
S3_BUCKET="your-bucket-name"
S3_ACCESS_KEY_ID="AKIAIOSFODNN7EXAMPLE"
S3_SECRET_ACCESS_KEY="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
S3_ENDPOINT=""  # Leave empty for AWS, or specify MinIO endpoint

# Email Service (Optional)
SMTP_ENABLED="false"  # Set to "true" to enable
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="no-reply@yourdomain.com"

# Environment
NODE_ENV="development"  # or "production"
```

---

### ✅ Verification Checklist

After setting up your `.env` file:
- [ ] Database connection works (run `npx prisma db push`)
- [ ] JWT secret is at least 32 characters
- [ ] S3 bucket exists and credentials are correct
- [ ] SMTP credentials work (send test email) or disabled
- [ ] No spaces in environment variable names
- [ ] No quotes around values unless they contain spaces

---

## �🚀 Quick Start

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
