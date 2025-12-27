# Backend Data & Technology Overview

This document summarizes what data is stored and where, and details the backend technologies used in this repository.

## Data Stored (high level)
- **Users & auth**: `User` stores personal info, `password_hash`, `role`, `token_version`, timestamps. (See `prisma/schema.prisma`)
- **Addresses**: `Address` table holds shipping addresses linked to `User`.
- **Categories & Subcategories**: `Category` and `Subcategory` store names, descriptions, visibility, ordering, and relations to `Product`.
- **Products & variants**: `Product`, `ProductAttribute`, `Inventory` store product details, attributes, price, stock, SKU, soft-delete, and relations.
- **Media metadata vs files**: Metadata fields (`image_url`, `image_mime`, `image_filename`, `image_size`) exist on `Category`, `Subcategory`, `ProductImage`, etc. Binary files are stored as object storage (S3) or local `uploads/` in dev.
- **Cart / Wishlist / Orders**: `Cart`, `CartItem`, `Wishlist`, `WishlistItem`, `Order`, `OrderItem` store shopping and checkout data.
- **Payments & Shipping**: `Payment`, `Shipment`, `OrderStatusHistory` store payment attempts, shipment tracking and order history.
- **Images & reviews**: `ProductImage` stores image metadata; `ProductReview` stores user ratings, comments and moderation status.
- **Admin & auditing**: `AdminLog` stores admin actions.
- **Enums & lookups**: Status enums (`VisibilityStatus`, `ProductStatus`, `OrderStatus`, etc.) are defined in the Prisma schema and enforced at DB/ORM level.

## Where data lives
- **Relational data (rows, metadata):** PostgreSQL database defined as the Prisma datasource in `prisma/schema.prisma`. All models map to DB tables via Prisma migrations.
- **Files / binaries (images, docs):** Stored in S3-compatible object storage in production; local `uploads/` is used in development. The DB only stores object keys/URLs and metadata.

## Technology — Detailed Overview
### Runtime & Language
- **Node.js + TypeScript**: Type safety (TS), modern Node ecosystem, and improved DX for large codebases. TypeScript types flow from Prisma to the app.

### Framework & App Structure
- **NestJS**: Opinionated, modular server structure (modules/controllers/services), dependency injection, guards/interceptors. Project files like `nest-cli.json` and `src/app.module.ts` indicate NestJS.

### ORM / Database Client
- **Prisma** (`prisma/schema.prisma`): Type-safe client generation from schema, declarative models and enums, migration tooling, concise query API. Good fit for typical CRUD and transactional e‑commerce flows.

### Database Engine
- **PostgreSQL**: Chosen for relational integrity, transaction support, enums, decimal types (money), and mature operational tooling.

### File / Object Storage
- **S3-compatible storage (production)** + local `uploads/` (dev): Keeps binary blobs out of the DB, enabling CDN caching, lifecycle policies, and cheaper scalable storage. Scripts like `scripts/migrate-local-to-s3.js` indicate migration to S3.

### Authentication & Authorization
- **JWT-based tokens**: Helpers (`decode-token.js`, `verify-auth.js`) indicate JWT usage. `User.role` + `Role` enum and NestJS guards implement RBAC. `token_version` supports token revocation.

### Testing & Tooling
- **Jest** (unit/e2e) — `test/` and spec files present. ESLint and TypeScript configs provide code quality and build safety. Docker/`docker-compose.yml` supports reproducible local environments.

### Migrations & Seeding
- **Prisma migrations** with `seed.ts` for reproducible DB state and initial data.

## Why these choices (rationale)
- Relational DB + Prisma ensures data integrity and typed queries for critical transactional domains (orders, payments, inventory).
- TypeScript + NestJS provides scalable architecture and maintainability for medium-to-large backends.
- Object storage decouples large media assets from the DB to reduce storage cost and improve performance.
- Docker and Prisma help keep dev/test environments consistent and migration-safe.

## Trade-offs & Alternatives
- Prisma is excellent for most workloads but raw SQL may be needed for very complex analytics queries (Prisma supports raw queries as a fallback).
- PostgreSQL favors consistency; if the product needed massive schema-less scaling, a NoSQL alternative could be considered at the cost of transaction complexity.
- NestJS adds structure and a learning curve versus minimal frameworks like Express, but structure benefits larger teams and complex domains.

## Operational notes & recommendations
- Store `DATABASE_URL`, S3 credentials, and secrets in environment variables or a secrets manager.
- Regular Postgres backups and tested restore procedures are mandatory for production.
- Add observability: request tracing, metrics (Prometheus), and error tracking (Sentry).
- Serve images through a CDN fronting S3 for performance and caching. Keep DB for metadata only.
- For scale: run stateless NestJS instances behind a load balancer; use managed Postgres with read replicas for read-heavy loads.

## Next steps (optional)
- Map API endpoints to Prisma models (one-page mapping).
- List exact files referencing JWT, S3, Docker, and migrations.
- Create a diagram linking major models to endpoints.

---
Generated from the repository's Prisma schema and top-level project files.
