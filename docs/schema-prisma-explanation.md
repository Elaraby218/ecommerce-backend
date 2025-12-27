# Prisma Schema Explained — ecommerce-backend

This document explains the `prisma/schema.prisma` used in the project in detail. It covers the generator/datasource, enums, models, relations, constraints, and operational considerations.

---

## Generator & Datasource

- `generator client { provider = "prisma-client-js" }` — generates the Prisma Client (TypeScript/JS) used by the application.
- `datasource db { provider = "postgresql" url = env("DATABASE_URL") }` — uses PostgreSQL as the relational database. `DATABASE_URL` should be provided via environment variables.

Operational notes:
- Use Prisma Migrate for schema evolution. Keep `schema.prisma` as the canonical source-of-truth.
- Use `prisma generate` after changes to regenerate the client types.

---

## Enums

Enums unify allowed values and map to database-level enums (Postgres):
- `Role` — `USER`, `ADMIN` for RBAC
- `AccountStatus` — `ACTIVE`, `SUSPENDED`
- `VisibilityStatus` — `VISIBLE`, `HIDDEN` for categories/subcategories
- `ProductStatus` — `ACTIVE`, `INACTIVE`
- `PaymentStatus` — `PENDING`, `PAID`, `FAILED`, `REFUNDED`
- `OrderStatus` — `PENDING`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`, `RETURNED`
- `ChangedBy` — `ADMIN`, `SYSTEM` for order status history
- `PaymentTransactionStatus` — `SUCCESS`, `FAILED`, `PENDING`
- `ReviewStatus` — `PENDING`, `APPROVED`, `REJECTED`
- `ShipmentStatus` — `PENDING`, `PICKED_UP`, `IN_TRANSIT`, `OUT_FOR_DELIVERY`, `DELIVERED`, `FAILED`
- `DiscountType` — `PERCENTAGE`, `FIXED_AMOUNT`

Rationale:
- Enums centralize business rules and prevent invalid values being written.
- They surface as TypeScript types in the generated Prisma client.

---

## Models — detailed

The schema defines conventional e‑commerce models. Below each model is explained with important fields and relation behavior.

### `User`
- Primary key: `id` (autoincrement Int)
- Important fields: `full_name`, `email` (`@unique`), `password_hash`, `role`, `token_version` (used to revoke JWTs), `email_verified`, `account_status`.
- Timestamps: `created_at`, `updated_at` (`@updatedAt`), `last_login_at` optional.
- Relations: `addresses`, `cart`, `wishlist`, `orders`, `admin_logs`, `reviews`.

Notes:
- `token_version` pattern: increment to invalidate existing tokens.
- `password_hash` must be stored using a secure hashing algorithm (bcrypt/argon2).

### `Address`
- Stores shipping addresses linked to `User` via `user_id` relation.
- `is_default` flag for preferred address.
- Relation to `Order` allows historical address snapshot via `orders.address_id`.

### `Category` & `Subcategory`
- `Category` stores localized names (`name_en`, `name_ar`), optional descriptions, `image_url` metadata fields, `display_order`, `status`.
- `Subcategory` belongs to `Category` (`category_id` foreign key) and mirrors metadata fields.
- Both include `image_mime`, `image_filename`, `image_size` so DB stores metadata but not the binary itself.

Storage:
- `image_url` is intended to store an object-storage key or public URL (S3/CloudFront).

### `Product`
- Core product catalog: localized names/descriptions, `price`, `discount_price` (Decimal with precision via `@db.Decimal(10, 2)`), `sku` unique, `brand` optional.
- `category_id` and `subcategory_id` link to the taxonomy models.
- `status` and `is_deleted` support visibility and soft-delete.
- Relations: `inventory`, `cart_items`, `wishlist_items`, `order_items`, `images`, `reviews`, `attributes`.

Notes:
- Keep `price` and `discount_price` as Decimal to avoid floating-point rounding.
- `is_deleted` indicates soft-delete. Queries should filter `is_deleted = false` when returning active products.

### `Inventory`
- One-to-one with `Product` via `product_id` (marked `@unique`).
- Fields: `stock_quantity`, `min_stock_threshold` for low-stock alerts.
- `updated_at` with `@updatedAt` indicates last stock update.

Recommendation:
- Use DB transactions when decrementing stock during order placement to avoid race conditions.

### `Cart` & `CartItem`
- `Cart` belongs to a `User` (`user_id` unique) and contains `CartItem[]`.
- `CartItem` keeps a `price_snapshot` (Decimal) to record price at selection time.

Notes:
- When product price changes, `CartItem.price_snapshot` preserves user-visible price.

### `Wishlist` & `WishlistItem`
- Similar to carts but simpler; useful for UI features and analytics.

### `Order` & `OrderItem`
- `Order` captures `user_id`, `address_id`, `total_price`, `discount_amount`, `payment_status`, `order_status`, optional `coupon_id`.
- `OrderItem` keeps `price_at_purchase` to record the purchase-time price.
- Relations: `items`, `status_history`, `payments`, `shipment`.

Transactions:
- Order creation should wrap multiple steps in a DB transaction: validate inventory, decrement stock, create `Order` and `OrderItem`s, create payment attempt record, and set initial `OrderStatus`.

### `OrderStatusHistory`
- Audits changes to an order's status with `changed_by` and `note` fields. Useful for resolving disputes and tracing automated vs. manual updates.

### `Payment`
- Captures payment method, `amount`, currency, `status`, and optional `transaction_reference`.
- `status` uses `PaymentTransactionStatus` enum.

Integration:
- Payment provider responses should be recorded with `transaction_reference` and status updates should create `OrderStatusHistory` entries.

### `HomepageAnnouncement` & `HomepageSection`
- Simple CMS-like tables for site content.
- `HomepageSection` includes `image_url` for banners that should point to object storage.

### `AdminLog`
- Auditing admin actions with `admin_id`, `action`, `target_table`, `target_id`, and timestamp.
- `target_id` stored as `String` to allow flexibility (numeric IDs or UUIDs from external systems).

### `ProductImage`
- Stores `url` (object key or public URL), `alt_text`, `is_primary`, `display_order`, and metadata fields.
- `product` relation uses `onDelete: Cascade` to remove images when the product is deleted.

### `ProductReview`
- Stores `rating` (Int), `comment`, `status` for moderation, and timestamps.
- `onDelete: Cascade` is used for `product` relation to cleanup reviews when a product is removed.

### `Shipment`
- Shipping state tracking with `tracking_number`, `carrier`, `status`, timestamps for shipped/delivered.
- `order_id` is `@unique` indicating one shipment per order record in this schema.

### `Coupon`
- Coupon model supports percentage/fixed discounts, min/max values, usage limits, `used_count`, and active date window.

### `ProductAttribute`
- Stores arbitrary attribute name/value pairs for products (variants/specs).

---

## Relations & Referential Integrity

- Relations are declared with `@relation(fields: [...], references: [...])` and rely on foreign keys in Postgres.
- Prisma maps relations to JOINs in queries and supports nested writes.
- Use `onDelete` cascade in some relations (explicitly set in some models like `ProductImage` and `ProductReview`) to keep DB consistent.

Best practices:
- Add explicit unique and index constraints where needed (e.g., unique SKU, unique cart per user, unique wishlist per user).
- Consider additional indexes on frequently queried fields: `product.sku`, `order.user_id`, `inventory.stock_quantity` (if used in queries), `product.is_deleted`.

---

## Decimal & Money handling

- Fields using `Decimal` are declared with `@db.Decimal(10, 2)` to store monetary values precisely.
- Avoid using floating point for money. Use the Decimal type consistently across pricing, discounts, and totals.

---

## Migrations

- Use `prisma migrate dev` for local development migrations and `prisma migrate deploy` in CI/CD for production.
- Keep migration history under version control. Test migrations against a staging DB before production rollout.

---

## Sample Prisma queries (TypeScript)

Create a product with attributes and images (transactional):

```ts
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

await prisma.$transaction(async (tx) => {
  const p = await tx.product.create({
    data: {
      name_en: 'Sample',
      name_ar: 'عينة',
      description_en: 'Sample',
      description_ar: 'عينة',
      price: new Prisma.Decimal('29.99'),
      sku: 'SAMPLE-001',
      category: { connect: { id: 1 } },
      subcategory: { connect: { id: 1 } },
      attributes: { create: [{ name: 'Color', value: 'Red' }] },
      images: { create: [{ url: 'products/sample.jpg', is_primary: true }] }
    }
  })
})
```

Safe inventory decrement on order placement:

```ts
await prisma.$transaction(async (tx) => {
  const inv = await tx.inventory.findUnique({ where: { product_id: productId } })
  if (!inv || inv.stock_quantity < qty) throw new Error('Insufficient stock')
  await tx.inventory.update({ where: { product_id: productId }, data: { stock_quantity: inv.stock_quantity - qty } })
  // create order/order items etc.
})
```

---

## Operational Considerations

- Backups & restores: schedule regular Postgres backups and test restores.
- Secrets: keep `DATABASE_URL` and object-storage credentials out of repo and managed by environment secrets.
- Observability: log DB slow queries, enable application metrics, and trace critical flows (checkout/payment).
- Referential cleanup: verify cascade deletes where appropriate and prefer soft-delete when you need historical records (products use `is_deleted`).

---

## Appendices: Recommended Indexes & Constraints

- `products(sku)` unique index (already defined as `@unique`).
- `carts(user_id)` unique (already enforced).
- Index on `orders(user_id)` for fast user order lookups.
- Partial index on `products` for active non-deleted rows: e.g., `WHERE is_deleted = false AND status = 'ACTIVE'` (Postgres partial index via migration/raw SQL).

---

(End of schema explanation)
