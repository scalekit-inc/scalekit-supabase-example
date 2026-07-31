import { NextRequest, NextResponse } from 'next/server';
import { getScalekitClient } from '@/lib/scalekit';
import { getOAuthState, clearOAuthState, setSession } from '@/lib/cookies';
import { signSupabaseJwt } from '@/lib/supabase-jwt';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin;

  if (error) {
    return NextResponse.redirect(
      new URL(`/error?error=${encodeURIComponent(errorDescription || error)}`, baseUrl)
    );
  }

  const storedState = await getOAuthState();
  if (!state || state !== storedState) {
    return NextResponse.redirect(
      new URL('/error?error=' + encodeURIComponent('Invalid state. Please try again.'), baseUrl)
    );
  }

  await clearOAuthState();

  if (!code) {
    return NextResponse.redirect(
      new URL('/error?error=' + encodeURIComponent('No authorization code received.'), baseUrl)
    );
  }

  try {
    const client = getScalekitClient();
    const redirectUri = process.env.SCALEKIT_REDIRECT_URI ?? `${baseUrl}/auth/callback`;

    const authResponse = await client.authenticateWithCode(code, redirectUri);

    const userId = authResponse.user.id ?? (authResponse.user as { sub?: string }).sub ?? '';
    if (!userId) {
      throw new Error('No user id in auth response');
    }

    const expiresIn = authResponse.expiresIn ?? 3600;
    const expiresAt = new Date(Date.now() + expiresIn * 1000);

    const name =
      authResponse.user.name ||
      [authResponse.user.givenName, authResponse.user.familyName].filter(Boolean).join(' ') ||
      authResponse.user.email ||
      'User';

    const supabaseAccessToken = signSupabaseJwt(userId);

    await setSession({
      user: {
        sub: userId,
        email: authResponse.user.email,
        name: name || undefined,
      },
      tokens: {
        access_token: authResponse.accessToken,
        refresh_token: authResponse.refreshToken,
        id_token: authResponse.idToken,
        expires_at: expiresAt.toISOString(),
        expires_in: expiresIn,
      },
      supabase_access_token: supabaseAccessToken,
    });

    return NextResponse.redirect(new URL('/', baseUrl));
  } catch (err) {
    console.error('Callback error:', err);
    return NextResponse.redirect(
      new URL(
        `/error?error=${encodeURIComponent(err instanceof Error ? err.message : 'Authentication failed')}`,
        baseUrl
      )
    );
  }
}
