import { ScalekitClient } from '@scalekit-sdk/node';

let scalekitClient: ScalekitClient | null = null;

export function getScalekitClient(): ScalekitClient {
  if (!scalekitClient) {
    const envUrl = process.env.SCALEKIT_ENVIRONMENT_URL ?? process.env.SCALEKIT_ENV_URL;
    const clientId = process.env.SCALEKIT_CLIENT_ID;
    const clientSecret = process.env.SCALEKIT_CLIENT_SECRET;

    if (!envUrl || !clientId || !clientSecret) {
      throw new Error(
        'Missing Scalekit config. Set SCALEKIT_ENVIRONMENT_URL (or SCALEKIT_ENV_URL), SCALEKIT_CLIENT_ID, SCALEKIT_CLIENT_SECRET.'
      );
    }

    scalekitClient = new ScalekitClient(envUrl, clientId, clientSecret);
  }

  return scalekitClient;
}

export function getDefaultScopes(): string[] {
  const scopes = process.env.SCALEKIT_SCOPES;
  return scopes ? scopes.split(' ') : ['openid', 'profile', 'email', 'offline_access'];
}
