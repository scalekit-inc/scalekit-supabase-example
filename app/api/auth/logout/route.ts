import { NextRequest, NextResponse } from 'next/server';
import { getScalekitClient } from '@/lib/scalekit';
import { getSession, clearSession } from '@/lib/cookies';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin;

    if (session?.tokens.id_token) {
      const client = getScalekitClient();
      const logoutUrl = client.getLogoutUrl({
        idTokenHint: session.tokens.id_token,
        postLogoutRedirectUri: baseUrl,
      });
      await clearSession();
      return NextResponse.json({ logoutUrl });
    }

    await clearSession();
    return NextResponse.json({ logoutUrl: baseUrl });
  } catch (err) {
    console.error('Logout error:', err);
    await clearSession();
    return NextResponse.json({ logoutUrl: process.env.NEXT_PUBLIC_APP_URL ?? '/' });
  }
}
