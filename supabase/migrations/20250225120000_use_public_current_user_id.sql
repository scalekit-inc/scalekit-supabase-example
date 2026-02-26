-- Use a public-scoped function for JWT userId so we don't conflict with Supabase's auth.user_id().
-- Our JWT has claim "userId" (Scalekit user id). request.jwt.claims is set correctly but RLS
-- may have been calling a different auth.user_id() (e.g. Supabase's). Use public.current_user_id() instead.

create or replace function public.current_user_id()
returns text
language sql
stable
as $$
  select nullif(
    (current_setting('request.jwt.claims', true)::json->>'userId'),
    ''
  )::text;
$$;

comment on function public.current_user_id() is 'Current user id from JWT claim userId (custom auth e.g. Scalekit).';

-- Recreate RLS policies to use public.current_user_id() instead of auth.user_id()
drop policy if exists "Users can select own todos" on public.todo;
drop policy if exists "Users can insert own todos" on public.todo;
drop policy if exists "Users can update own todos" on public.todo;
drop policy if exists "Users can delete own todos" on public.todo;

create policy "Users can select own todos"
  on public.todo for select
  using (public.current_user_id() = user_id);

create policy "Users can insert own todos"
  on public.todo for insert
  with check (public.current_user_id() = user_id);

create policy "Users can update own todos"
  on public.todo for update
  using (public.current_user_id() = user_id);

create policy "Users can delete own todos"
  on public.todo for delete
  using (public.current_user_id() = user_id);
