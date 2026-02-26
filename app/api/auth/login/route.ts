import { NextRequest, NextResponse } from 'next/server';
import { getScalekitClient, getDefaultScopes } from '@/lib/scalekit';
import { setOAuthState } from '@/lib/cookies';
import crypto from 'crypto';

export async function GET(request: NextRequest) {
  try {
    const client = getScalekitClient();
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? (request.nextUrl.origin);
    const redirectUri = process.env.SCALEKIT_REDIRECT_URI ?? `${baseUrl}/auth/callback`;

    const state = crypto.randomBytes(32).toString('base64url');
    await setOAuthState(state);

    const authUrl = client.getAuthorizationUrl(redirectUri, {
      state,
      scopes: getDefaultScopes(),
    });

    return NextResponse.json({ authUrl });
  } catch (error: unknown) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate login URL' },
      { status: 500 }
    );
  }
}
