'use server';

import { getSession } from '@/lib/cookies';
import { getSupabaseClient, withRetry } from '@/lib/supabase';
import type { Database } from '@/lib/database.types';
import { revalidatePath } from 'next/cache';

type TodoRow = Database['public']['Tables']['todo']['Row'];
type TodoInsert = Database['public']['Tables']['todo']['Insert'];

export async function addTodo(title: string) {
  const session = await getSession();
  if (!session) return { error: 'Not authenticated', todo: null };
  const supabase = getSupabaseClient(session.supabase_access_token);
  const row: TodoInsert = { title: title.trim(), user_id: session.user.sub };
  const { data, error } = await withRetry(() => supabase.from('todo').insert(row).select().single());
  if (error) return { error: error.message, todo: null };
  revalidatePath('/');
  return { error: null, todo: data as TodoRow };
}

export async function toggleTodo(id: number, isComplete: boolean) {
  const session = await getSession();
  if (!session) return { error: 'Not authenticated', isComplete: undefined };
  const supabase = getSupabaseClient(session.supabase_access_token);
  const { data, error } = await withRetry(() =>
    supabase.from('todo').update({ is_complete: isComplete }).eq('id', id).select('is_complete').single(),
  );
  if (error) return { error: error.message, isComplete: undefined };
  revalidatePath('/');
  return { error: null, isComplete: data?.is_complete };
}

export async function deleteTodo(id: number) {
  const session = await getSession();
  if (!session) return { error: 'Not authenticated' };
  const supabase = getSupabaseClient(session.supabase_access_token);
  const { error } = await withRetry(() => supabase.from('todo').delete().eq('id', id));
  if (error) return { error: error.message };
  revalidatePath('/');
  return { error: null };
}
