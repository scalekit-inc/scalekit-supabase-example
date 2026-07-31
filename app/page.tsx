import { getSession } from '@/lib/cookies';
import { getSupabaseClient, withRetry } from '@/lib/supabase';
import { TodoList } from '@/components/TodoList';
import { LoginButton } from '@/components/LoginButton';
import { LogoutButton } from '@/components/LogoutButton';
import type { Database } from '@/lib/database.types';

type TodoRow = Database['public']['Tables']['todo']['Row'];

export default async function HomePage() {
  const session = await getSession();

  if (!session) {
    return (
      <div className="mx-auto max-w-sm px-4 py-16 text-center">
        <h1 className="mb-2 text-2xl font-semibold">Todo</h1>
        <p className="mb-6 text-stone-600">Sign in to manage your todos.</p>
        <LoginButton />
        <p className="mt-6 text-sm text-stone-500">
          Uses Scalekit for auth and Supabase for data.
        </p>
      </div>
    );
  }

  // Supabase client uses the custom JWT we signed with Scalekit user id (session.user.sub)
  const supabase = getSupabaseClient(session.supabase_access_token);
  const { data: todos, error: todosError } = await withRetry(() =>
    supabase.from('todo').select('*').order('id', { ascending: true }),
  );

  if (todosError) {
    console.error('[Todo fetch] Supabase error:', todosError.message, todosError.code);
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <header className="mb-8 flex items-center justify-between border-b border-stone-300 pb-4">
        <div>
          <h1 className="text-xl font-semibold">Todo</h1>
          <p className="text-sm text-stone-600">
            Hello, {session.user.name ?? session.user.email ?? 'User'}
          </p>
          <p className="text-xs text-stone-400 font-mono mt-0.5" title="Must match user_id in Supabase todo rows for RLS">
            User ID: {session.user.sub}
          </p>
        </div>
        <LogoutButton />
      </header>
      {todosError && (
        <p className="mb-4 rounded bg-amber-100 px-3 py-2 text-sm text-amber-900">
          Supabase error: {todosError.message}. See the README section “Troubleshooting: No suitable key or wrong key type” for fixes.
        </p>
      )}
      <TodoList initialTodos={(todos ?? []) as TodoRow[]} />
      {!todosError && (todos ?? []).length === 0 && (
        <p className="mt-2 text-xs text-stone-500">
          RLS shows only rows where <code className="bg-stone-200 px-1 rounded">user_id</code> = your User ID above. Add a todo here or in Supabase with that <code className="bg-stone-200 px-1 rounded">user_id</code>.
        </p>
      )}
    </div>
  );
}
