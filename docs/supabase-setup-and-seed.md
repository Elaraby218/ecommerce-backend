# Supabase → Prisma → Seed: Setup & Run Guide

This guide explains how to connect a Supabase PostgreSQL database to this project and run the Prisma seed script that creates categories, subcategories, products and inventory.

Prerequisites
- Node.js and npm installed
- `psql` / DB client (optional)
- Access to a Supabase account (https://supabase.com)
- This repository checked out locally

Overview
1. Create a Supabase project (managed Postgres)
2. Copy the Supabase DB connection string into your `.env` as `DATABASE_URL`
3. Install dependencies and generate Prisma client
4. Run Prisma migrations (or push) to create DB schema
5. Run Prisma seed to populate sample data

1) Create Supabase project
- Sign in to https://app.supabase.com and create a new project.
- Choose a name and a secure password. Choose the organization and region.
- Wait for the project provisioning (a few minutes).

2) Get the connection string and set `.env`
- In Supabase, go to: Project → Settings → Database → Connection string.
- Copy the `Connection string (URI)` value. It looks like:

  postgresql://DB_USER:DB_PASS@DB_HOST:DB_PORT/postgres

- Open the project `.env` (create if missing) and set:

  DATABASE_URL="postgresql://DB_USER:DB_PASS@DB_HOST:DB_PORT/postgres"

- Notes:
  - Prisma will use this `DATABASE_URL` to connect.
  - If you have a different database name replace `postgres` with that database name.
  - If you encounter TLS issues on local environments, try appending `?sslmode=require` to the URL or set `PGSSLMODE=require` in the environment. Avoid disabling TLS in production.

3) Install dependencies & generate Prisma client
Run from the project root:

```bash
npm install
npx prisma generate
```

4) Apply schema to the database (migrations)
- Option A — Development (recommended): create a migration and apply it

```bash
npx prisma migrate dev --name init
```

- Option B — Quick push (no migrations table, fast for prototyping)

```bash
npx prisma db push
```

Choose Option A for a migration history (recommended). If you use `migrate dev`, Prisma will also update the `prisma/migrations` folder.

5) Run seed script (populate categories/subcategories/products)
- This repo's `package.json` already sets the Prisma `seed` command to `ts-node prisma/seed.ts`.
- Run the seed with:

```bash
npx prisma db seed
```

- Or run the TypeScript seed directly:

```bash
npx ts-node prisma/seed.ts
```

What the seed does (this repo)
- Ensures an admin user exists (`admin@example.com`).
- Creates 4 categories with Arabic and English names + descriptions.
- Adds 4 subcategories per category (with Arabic names).
- Adds 4 products per subcategory (with `sku`, `brand`, `price`, `discount_price` on some).
- Creates an `Inventory` row per product (stock: 50) and default `ProductAttribute` rows (Size, Color, Material, Warranty).
- Image fields are left empty for manual upload later.

Verify & inspect data
- Use Prisma Studio to browse the DB:

```bash
npx prisma studio
```

Troubleshooting
- Connection errors:
  - Confirm the `DATABASE_URL` is correct and the project is running in Supabase.
  - If you see TLS/SSL errors, append `?sslmode=require` to the URL or set `PGSSLMODE=require`.
  - Check Supabase Project → Settings → Database → Connection info.
- Prisma type errors when running seed:
  - Ensure `npx prisma generate` has been run after editing `schema.prisma`.
  - If TypeScript reports nullable vs non-nullable mismatches, the seed script has guards to provide empty strings for optional fields; confirm your local TypeScript version aligns with repo settings.
- Seed partially run / duplicate data:
  - The seed uses `upsert` and `createMany` with checks to be idempotent; re-running the seed should be safe for the data it creates.

Optional: Local Supabase (dev)
- If you prefer to run Supabase locally for development, install the Supabase CLI and start a local stack:

```bash
npm install -g supabase
supabase login
supabase init
supabase start
```

The local Supabase will provide a local PostgreSQL and other services. Use its connection string as `DATABASE_URL` when developing offline.

Extra: Realtime & Auth integration
- If you plan to use Supabase Realtime or Auth alongside this backend, add `SUPABASE_URL` and `SUPABASE_ANON_KEY` to your `.env` (found under Supabase → Settings → API).

Wrap-up
- After `DATABASE_URL` is set and Prisma client generated, running `npx prisma migrate dev --name init` (or `db push`) and `npx prisma db seed` will populate the initial catalog. Use `npx prisma studio` to confirm.

If you'd like, I can also:
- add a `docs/.env.example` with recommended env vars,
- create an npm script `npm run seed` to run `prisma db seed`, or
- add a small script to bulk-upload product images from a CSV after you prepare them.
