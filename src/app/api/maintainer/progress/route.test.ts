import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const getTokenMock = vi.fn();
const fetchAggregatedContributionsMock = vi.fn();

vi.mock('next-auth/jwt', () => ({
  getToken: (...args: unknown[]) => getTokenMock(...args),
}));

vi.mock('@/lib/providers', () => ({
  fetchAggregatedContributions: (...args: unknown[]) => fetchAggregatedContributionsMock(...args),
}));

function progressRequest(username = 'octocat') {
  return new NextRequest('https://react.foundation/api/maintainer/progress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username }),
  });
}

describe('POST /api/maintainer/progress GitHub token', () => {
  beforeEach(() => {
    getTokenMock.mockReset();
    fetchAggregatedContributionsMock.mockReset();
    fetchAggregatedContributionsMock.mockResolvedValue({ score: 0 });
    vi.unstubAllEnvs();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("uses the signed-in user's token from the JWT, not from the session", async () => {
    vi.stubEnv('GITHUB_TOKEN', 'server-token');
    getTokenMock.mockResolvedValue({ accessToken: 'user-token', githubLogin: 'octocat' });
    const { POST } = await import('./route');
    const request = progressRequest();

    const response = await POST(request);

    expect(response.status).toBe(200);
    expect(getTokenMock).toHaveBeenCalledWith(expect.objectContaining({ req: request }));
    expect(fetchAggregatedContributionsMock).toHaveBeenCalledWith('octocat', expect.any(Array), 'user-token');
  });

  it('falls back to GITHUB_TOKEN when nobody is signed in', async () => {
    vi.stubEnv('GITHUB_TOKEN', 'server-token');
    getTokenMock.mockResolvedValue(null);
    const { POST } = await import('./route');

    const response = await POST(progressRequest());

    expect(response.status).toBe(200);
    expect(fetchAggregatedContributionsMock).toHaveBeenCalledWith('octocat', expect.any(Array), 'server-token');
  });

  it('returns 500 without calling GitHub when there is no user token and no GITHUB_TOKEN', async () => {
    vi.stubEnv('GITHUB_TOKEN', '');
    getTokenMock.mockResolvedValue(null);
    const { POST } = await import('./route');

    const response = await POST(progressRequest());

    expect(response.status).toBe(500);
    expect(fetchAggregatedContributionsMock).not.toHaveBeenCalled();
  });

  it('returns an error instead of zero contributions when GitHub rejects the token', async () => {
    vi.stubEnv('GITHUB_TOKEN', 'expired-server-token');
    getTokenMock.mockResolvedValue(null);
    fetchAggregatedContributionsMock.mockRejectedValue(
      new Error('[github] Failed to fetch GitHub contributions'),
    );
    const { POST } = await import('./route');

    const response = await POST(progressRequest());

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({ error: 'Failed to fetch contribution data.' });
  });
});
