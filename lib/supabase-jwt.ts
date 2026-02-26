import jwt from 'jsonwebtoken';

const ONE_HOUR_SEC = 60 * 60;

/**
 * We accept either env name for flexibility — set whichever you prefer in your .env.
 */
const JWT_SECRET_ENV_KEYS = ['SUPABASE_JWT_SECRET', 'SUPABASE_SIGNING_SECRET'] as const;

/**
 * Create a JWT signed with Supabase's Legacy JWT secret so Supabase RLS can
 * identify the user via auth.user_id(). Payload: { userId, exp }, signed with the raw secret string.
 */
export function signSupabaseJwt(userId: string): string {
  let secret = JWT_SECRET_ENV_KEYS.map((k) => process.env[k]).find(Boolean) ?? null;
  if (!secret) {
    throw new Error('Set SUPABASE_JWT_SECRET or SUPABASE_SIGNING_SECRET (Supabase Settings → JWT Keys → Legacy JWT Secret)');
  }
  // Avoid copy-paste issues: trim whitespace, newlines, and optional surrounding quotes
  secret = secret.trim().replace(/\r?\n/g, '');
  if (secret.startsWith('"') && secret.endsWith('"')) secret = secret.slice(1, -1);
  else if (secret.startsWith("'") && secret.endsWith("'")) secret = secret.slice(1, -1);

  const payload = {
    userId,
    exp: Math.floor(Date.now() / 1000) + ONE_HOUR_SEC,
  };

  const options: jwt.SignOptions = { algorithm: 'HS256' };
  const keyId = process.env.SUPABASE_JWT_KEY_ID?.trim();
  if (keyId) {
    options.keyid = keyId;
  }

  return jwt.sign(payload, secret, options);
}
