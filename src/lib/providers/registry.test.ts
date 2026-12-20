import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { fetchAggregatedContributions } from './registry';
import type { RepositoryIdentifier } from './base';

const repos: RepositoryIdentifier[] = [
  { provider: 'github', owner: 'facebook', name: 'react' },
  { provider: 'github', owner: 'pmndrs', name: 'zustand' },
];

const fetchMock = vi.fn();

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('fetchAggregatedContributions', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('rejects when GitHub refuses the token instead of reporting zero contributions', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: 'Bad credentials' }, 401));

    await expect(
      fetchAggregatedContributions('octocat', repos, 'revoked-token'),
    ).rejects.toThrow('[github] Failed to fetch GitHub contributions');
  });

  it('rejects when the GraphQL response carries errors', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        data: null,
        errors: [{ type: 'RATE_LIMITED', message: 'API rate limit exceeded' }],
      }),
    );

    await expect(
      fetchAggregatedContributions('octocat', repos, 'token'),
    ).rejects.toThrow('[github] Failed to fetch GitHub contributions');
  });

  it('reports zero contributions for a GitHub login that does not exist', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        data: { user: null },
        errors: [
          {
            type: 'NOT_FOUND',
            path: ['user'],
            message: "Could not resolve to a User with the login of 'no-such-user'.",
          },
        ],
      }),
    );

    const result = await fetchAggregatedContributions('no-such-user', repos, 'token');

    expect(result).toEqual({
      pullRequests: 0,
      issues: 0,
      commits: 0,
      score: 0,
      perRepository: [],
    });
  });

  it('counts contributions to tracked repositories only', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        data: {
          user: {
            contributionsCollection: {
              pullRequestContributionsByRepository: [
                { repository: { owner: { login: 'facebook' }, name: 'react' }, contributions: { totalCount: 2 } },
                { repository: { owner: { login: 'someone' }, name: 'untracked' }, contributions: { totalCount: 9 } },
              ],
              issueContributionsByRepository: [
                { repository: { owner: { login: 'pmndrs' }, name: 'zustand' }, contributions: { totalCount: 1 } },
              ],
              commitContributionsByRepository: [
                { repository: { owner: { login: 'facebook' }, name: 'react' }, contributions: { totalCount: 5 } },
              ],
            },
          },
        },
      }),
    );

    const result = await fetchAggregatedContributions('octocat', repos, 'token');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.github.com/graphql',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer token' }),
      }),
    );
    expect(result.pullRequests).toBe(2);
    expect(result.issues).toBe(1);
    expect(result.commits).toBe(5);
    expect(result.score).toBe(2 * 8 + 1 * 3 + 5);
  });
});
