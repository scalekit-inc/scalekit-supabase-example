import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';

const RETRY_DELAYS_MS = [300, 800, 1500];

function isTransientError(message: string | undefined): boolean {
  if (!message) return false;
  // Cloudflare/CDN error pages returned as HTML instead of JSON
  if (message.startsWith('<!DOCTYPE') || message.startsWith('<html')) return true;
  // Common transient network/SSL error fragments
  const transient = ['ssl', 'handshake', 'ECONNRESET', 'ENOTFOUND', 'ETIMEDOUT', 'fetch failed'];
  return transient.some((t) => message.toLowerCase().includes(t.toLowerCase()));
}

/**
 * Retries a Supabase query up to 3 times on transient SSL/network errors (e.g. Cloudflare 525).
 * Accepts any PromiseLike (covers Supabase's PostgrestBuilder) that resolves to a shape with `error`.
 */
export async function withRetry<R extends { error: { message: string } | null }>(
  fn: () => PromiseLike<R>,
): Promise<R> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let lastResult: R = { error: { message: 'Unknown error' } } as any;

  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    lastResult = await fn();
    if (!lastResult.error || !isTransientError(lastResult.error.message)) {
      return lastResult;
    }
    if (attempt < RETRY_DELAYS_MS.length) {
      await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
    }
  }

  return lastResult;
}

/**
 * Create a Supabase client that sends the custom JWT (signed with Supabase secret)
 * so RLS policies using auth.user_id() can identify the current user.
 */
export function getSupabaseClient(accessToken: string | null): SupabaseClient<Database> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !anonKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must be set');
  }

  const options: { global?: { headers: { Authorization: string } } } = {};
  if (accessToken) {
    options.global = { headers: { Authorization: `Bearer ${accessToken}` } };
  }

  return createClient<Database>(url, anonKey, options);
}
