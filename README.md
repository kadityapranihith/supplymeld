# SupplyMeld — Local Distributor & Retailer Ordering App

Simple, mobile-first web app (PWA) for local small and medium distributors and retailers built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **Supabase (Auth + PostgreSQL + RLS)**.

## Core Workflow

1. **Retailer** opens a **Distributor** and sends an order in a simple message box (one item per line, e.g. `Paneer 2 pack` / `Milk 1L`).
2. **Distributor** reviews the order, assigns the total amount (with optional note/breakdown), and confirms it.
3. **Delivery** and **Payment** are tracked **independently** — payment can be marked paid before or after delivery. *(No online payment gateway yet.)*

## Local Setup

1. Install dependencies:
   ```powershell
   npm.cmd install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
   - `NEXT_PUBLIC_SUPABASE_URL` (project root URL, e.g. `https://<ref>.supabase.co` — **without** `/rest/v1/`)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable/anon key)
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only secret key)
3. Run the database schema in **Supabase Dashboard → SQL Editor → New Query**:
   - Fresh database: run `supabase/schema.sql`.
   - If upgrading from an older run: run `supabase/migration_email_auth.sql` and `supabase/migration_fix_profiles_rls.sql`.
4. Start the app:
   ```powershell
   npm.cmd run dev
   ```
   Open http://localhost:3000.

## Verification Commands

```powershell
npm.cmd test          # Vitest unit tests
npx.cmd tsc --noEmit  # TypeScript check
npm.cmd run lint      # ESLint
npm.cmd run build     # Production build
```

## Production Deployment Checklist (Vercel)

1. Rotate `SUPABASE_SERVICE_ROLE_KEY` in Supabase Dashboard if it was ever shared outside `.env.local`.
2. Push the repo to GitHub (`.env.local` is gitignored).
3. Import into Vercel and add the environment variables from `.env.example`.
4. Deploy — retailers and distributors can open the link on mobile and tap **Add to Home Screen** (PWA manifest + icons included).
