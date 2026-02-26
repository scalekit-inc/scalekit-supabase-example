import { redirect } from 'next/navigation';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function CallbackPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = new URLSearchParams();
  const code = params.code;
  const state = params.state;
  const error = params.error;
  const errorDescription = params.error_description;
  if (typeof code === 'string') query.set('code', code);
  if (typeof state === 'string') query.set('state', state);
  if (typeof error === 'string') query.set('error', error);
  if (typeof errorDescription === 'string') query.set('error_description', errorDescription);
  const qs = query.toString();
  redirect(qs ? `/api/auth/callback?${qs}` : '/api/auth/callback');
}
