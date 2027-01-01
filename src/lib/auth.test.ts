import type { NextAuthOptions } from 'next-auth';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type SessionCallback = NonNullable<NonNullable<NextAuthOptions['callbacks']>['session']>;

describe('authOptions GitHub provider', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv('GITHUB_CLIENT_ID', 'test-client-id');
    vi.stubEnv('GITHUB_CLIENT_SECRET', 'test-client-secret');
    vi.stubEnv('NEXTAUTH_SECRET', 'test-secret');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('declares the issuer that GitHub sends as `iss` in OAuth callbacks', async () => {
    const { authOptions } = await import('./auth');
    const github = authOptions.providers.find((provider) => provider.id === 'github');

    // GitHub adds iss=https://github.com/login/oauth to the callback (RFC 9207).
    // openid-client rejects a callback with `iss` when the provider has no issuer
    // ("issuer must be configured on the issuer"), and NextAuth then redirects to
    // /auth/signin?error=OAuthCallback. Check both provider options and provider
    // defaults (next-auth 4.24.14+ sets `issuer` on the provider directly).
    const issuer =
      (github?.options as { issuer?: string } | undefined)?.issuer ??
      (github as { issuer?: string } | undefined)?.issuer;
    expect(issuer).toBe('https://github.com/login/oauth');
  });
});

describe('authOptions session callback', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv('GITHUB_CLIENT_ID', 'test-client-id');
    vi.stubEnv('GITHUB_CLIENT_SECRET', 'test-client-secret');
    vi.stubEnv('NEXTAUTH_SECRET', 'test-secret');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('keeps the GitHub access token out of the session sent to the browser', async () => {
    const { authOptions } = await import('./auth');
    const sessionCallback = authOptions.callbacks?.session as SessionCallback;

    // The session object is what /api/auth/session and useSession() return to the
    // browser. The access token stays in the encrypted JWT cookie; server routes read
    // it with getToken() from next-auth/jwt.
    const session = await sessionCallback({
      session: { user: { name: 'Octo Cat' }, expires: '2030-01-01T00:00:00.000Z' },
      token: { accessToken: 'gho_test-token', githubLogin: 'octocat' },
    } as unknown as Parameters<SessionCallback>[0]);

    expect(session).not.toHaveProperty('accessToken');
    expect(JSON.stringify(session)).not.toContain('gho_test-token');
    expect(session).toMatchObject({ user: { githubLogin: 'octocat' } });
  });
});
