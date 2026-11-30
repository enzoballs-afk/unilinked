# Tapfolio Full-Stack Setup (Supabase + Vercel)

## 1. Create a Supabase Project
1. Go to https://supabase.com/dashboard and create a new PostgreSQL project.
2. Open **SQL Editor** and run [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql).
   - Creates `profiles`, `projects`, and `nfc_cards` tables with strict Row Level Security (RLS).
   - Adds the `on_auth_user_created` trigger to initialize each customer's profile automatically.
   - Adds secure `pair_nfc_card`, `unpair_nfc_card`, and `resolve_nfc_card` PostgreSQL RPCs.
   - Creates `avatars`, `project-images`, and `resumes` Storage buckets with user-scoped upload policies.

## 2. Configure Auth Redirect URLs
In **Supabase Dashboard → Authentication → URL Configuration**:
- Set **Site URL** to your local or Vercel URL (e.g. `http://localhost:5173` or `https://tapfolio.vercel.app`).
- Add **Redirect URLs**:
  - `http://localhost:5173/reset-password`
  - `http://localhost:5173/dashboard`
  - `https://your-domain.vercel.app/reset-password`
  - `https://your-domain.vercel.app/dashboard`

## 3. Environment Variables
Copy `.env.example` to `.env.local` in `tapfolio/` and fill in your Supabase keys:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_APP_URL=http://localhost:5173
```

For Vercel deployment, add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_APP_URL` (plus `SUPABASE_URL` / `SUPABASE_ANON_KEY` if you prefer unprefixed server env vars) in **Vercel Project Settings → Environment Variables**.

## 4. Run Locally
```bash
npm install
npm run dev
```

## 5. NFC Card Programming URL
When programming a physical NTAG213/215 NFC card for a customer, encode either:
- `https://your-domain.vercel.app/api/nfc/TF-1001` (server 302 redirect)
- `https://your-domain.vercel.app/tap/TF-1001` (client resolver)
