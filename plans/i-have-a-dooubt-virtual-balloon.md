# Plan: Continue Building MemoryOS — Routing + Auth + Dashboard

## Context

The current codebase is a polished marketing landing page with zero backend, zero auth, and no routing. React Router v7 is already installed but unused. The goal is to evolve MemoryOS from a static marketing page into a working SaaS prototype with:

- Multi-page routing (landing → login/signup → app dashboard)
- Authentication (sign up, sign in, sign out, protected routes)
- A fully interactive app dashboard where users can "save" and browse memories
- Supabase as the backend (database + auth)

---

## What Gets Built

### 1. Routing Structure (React Router v7)

Set up `src/app/router.tsx` with these routes:

| Route | Component | Access |
|---|---|---|
| `/` | Landing page (current App.tsx) | Public |
| `/login` | Login page | Public (redirect if authed) |
| `/signup` | Signup page | Public (redirect if authed) |
| `/app` | Main dashboard | Protected |
| `/app/memory/:id` | Single memory detail | Protected |

**Files to create/modify:**
- `src/main.tsx` — wrap app in `<RouterProvider>`
- `src/app/router.tsx` — define all routes
- `src/app/pages/LandingPage.tsx` — move current App.tsx content here
- `src/app/pages/LoginPage.tsx` — new
- `src/app/pages/SignupPage.tsx` — new
- `src/app/pages/DashboardPage.tsx` — new
- `src/app/App.tsx` — becomes the router shell

### 2. Supabase Integration

**Install:** `@supabase/supabase-js`

**Files to create:**
- `src/lib/supabase.ts` — Supabase client init using env vars
- `src/context/AuthContext.tsx` — React context providing `user`, `signIn`, `signUp`, `signOut`

**Database schema (Supabase SQL):**
```sql
-- Users are handled by Supabase Auth (auth.users)

-- Memories table
create table memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  title text not null,
  content text,
  url text,
  type text check (type in ('article','tweet','video','pdf','note')),
  source text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table memories enable row level security;
create policy "Users can only access their own memories"
  on memories for all using (auth.uid() = user_id);
```

### 3. Auth Pages

**LoginPage.tsx** — Premium, matches landing aesthetic:
- Email + password fields
- "Sign in" button
- Link to signup
- OAuth button ("Continue with Google") — placeholder
- Error state display

**SignupPage.tsx** — Same aesthetic:
- Name + email + password fields
- "Create account" CTA
- Link to login

Both pages use the same font/color tokens as the landing page.

### 4. Protected Route Wrapper

`src/app/components/ProtectedRoute.tsx` — checks `AuthContext`, redirects to `/login` if no user.

### 5. Dashboard Page

Full working app UI (matching the dark mockup shown in the hero's ProductPreview):

**Layout:**
- Left sidebar (220px): MemoryOS logo, nav items (All Memories, Saved Today, Articles, Videos, Tweets, PDFs, Notes), memory count badges
- Top bar: Search input, "Save a memory" button, user avatar/dropdown
- Main area: Grid/List toggle, memory cards

**Memory card:** type badge, title, source, date saved, click to expand

**Save Modal (Dialog):** URL input, type selector, optional note — on submit calls Supabase insert

**Real data:** Fetches `memories` table rows via Supabase for the logged-in user. Shows empty state if none.

---

## File Summary

### New files
- `src/app/router.tsx`
- `src/lib/supabase.ts`
- `src/context/AuthContext.tsx`
- `src/app/pages/LandingPage.tsx`
- `src/app/pages/LoginPage.tsx`
- `src/app/pages/SignupPage.tsx`
- `src/app/pages/DashboardPage.tsx`
- `src/app/components/ProtectedRoute.tsx`
- `src/app/components/SaveMemoryModal.tsx`
- `src/app/components/MemoryCard.tsx`
- `src/app/components/AppSidebar.tsx`

### Modified files
- `src/app/App.tsx` — becomes `<RouterProvider router={router} />`
- `src/main.tsx` (if exists) — unchanged if App.tsx is already the root

### Reused from existing codebase
- All `src/app/components/ui/*` shadcn components (Button, Input, Dialog, Badge, etc.)
- `src/styles/theme.css` tokens and `FONT` constant pattern
- All existing landing page section components (unchanged)

---

## Verification

1. Navigate to `/` → landing page loads, "Get Early Access" scrolls to footer form
2. Click "Sign In" → redirects to `/login`
3. Fill login form with wrong creds → error message shown
4. Sign up at `/signup` → Supabase creates user → redirects to `/app`
5. Dashboard loads with empty state ("No memories yet — save your first one")
6. Click "Save a memory" → modal opens → paste a URL → memory appears in grid
7. Log out → redirected to `/login` → `/app` now redirects back to `/login`

---

## Supabase Requirement

This plan requires the user to connect a Supabase project so we can get `SUPABASE_URL` and `SUPABASE_ANON_KEY`. The Supabase MCP tool will handle this connection step before writing any backend code.
