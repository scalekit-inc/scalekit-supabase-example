-- Run this in Supabase SQL Editor if your todo table already exists but todos don't show in the UI.
-- This creates auth.user_id() and RLS policies so the app's JWT (with userId claim) can pass RLS.

-- 1. Function to read current user id from the JWT (signed with Supabase JWT secret).
create or replace function auth.user_id()
returns text
language sql
stable
as $$
  select nullif(
    (current_setting('request.jwt.claims', true)::json->>'userId'),
    ''
  )::text;
$$;

-- 2. Drop existing policies if you're re-running (optional).
drop policy if exists "Users can select own todos" on public.todo;
drop policy if exists "Users can insert own todos" on public.todo;
drop policy if exists "Users can update own todos" on public.todo;
drop policy if exists "Users can delete own todos" on public.todo;

-- 3. RLS policies (table must have user_id column and RLS enabled).
create policy "Users can select own todos"
  on public.todo for select
  using (auth.user_id() = user_id);

create policy "Users can insert own todos"
  on public.todo for insert
  with check (auth.user_id() = user_id);

create policy "Users can update own todos"
  on public.todo for update
  using (auth.user_id() = user_id);

create policy "Users can delete own todos"
  on public.todo for delete
  using (auth.user_id() = user_id);
