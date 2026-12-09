# Todo app — Next.js + Scalekit + Supabase

A small todo app that uses **Scalekit** for authentication and **Supabase** for the database.

## What’s in place

- **Next.js 14** (App Router), TypeScript, Tailwind CSS
- **Scalekit**: hosted login, code exchange, session in HTTP-only cookies, logout
- **Supabase**: `todo` table with RLS; current user is identified by a **custom JWT** signed with your Supabase JWT secret (so RLS can use `auth.user_id()`)
- **Todos**: list, add, toggle complete, delete

## Setup

### 1. Scalekit

1. Create a [Scalekit](https://scalekit.com) account and an environment.
2. In **Authentication → Redirect URLs**, add:
   - **Allowed callback URL**: `http://localhost:3000/auth/callback` (or your production callback URL)
   - **Initiate-login URL** (optional): same as your app’s login entry (e.g. `http://localhost:3000`)
3. Copy **Environment URL**, **Client ID**, and **Client Secret** into `.env` (see `.env.example`).

### 2. Supabase

1. Create a [Supabase](https://supabase.com) project.
2. In **Settings → API** (or **API Keys**) copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Publishable key** (`sb_publishable_...`) → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - For the JWT **signing secret**: use **Settings → API** (or **Settings → JWT Keys** → **Legacy JWT Secret**). Set either **SUPABASE_JWT_SECRET** or **SUPABASE_SIGNING_SECRET** to that value 
3. Run the migration so the `todo` table and RLS exist:
   - Either link the project: `npx supabase link --project-ref <ref>` then `npx supabase db push`

### 3. Environment

Copy `.env.example` to `.env` and fill in all values. Ensure:

- `NEXT_PUBLIC_APP_URL` is the base URL of your app (e.g. `http://localhost:3000` for local dev).
- The callback URL you configured in Scalekit matches `{NEXT_PUBLIC_APP_URL}/auth/callback`.

### 4. Install and run

```bash
git clone https://github.com/scalekit-inc/scalekit-supabase-example.git
cd scalekit-supabase-example
npm install
npm run dev
```

Open `http://localhost:3000`, sign in with Scalekit, then use the todo list.

## How auth works with Supabase

Supabase RLS doesn’t use Scalekit’s JWTs directly. This app:

1. After Scalekit login, takes the Scalekit user id (e.g. `usr_xxx`).
2. Builds a short-lived JWT signed with **Supabase’s JWT secret** and a claim `userId` set to that id.
3. Sends that JWT as the `Authorization: Bearer <token>` on every Supabase request.

The migration adds a function `public.current_user_id()` that reads `userId` from the request JWT. RLS policies on `todo` use `public.current_user_id() = user_id` so each user only sees and edits their own rows.



## References

- [Scalekit FSA Quickstart](https://docs.scalekit.com/authenticate/fsa/quickstart/)
- [Supabase Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
