import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

import {
  determineTier,
  getNextTier,
  ecosystemLibraries,
} from "@/lib/maintainer-tiers";
import { fetchAggregatedContributions, type RepositoryIdentifier } from "@/lib/providers";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const username = body?.username?.trim();

  if (!username) {
    return NextResponse.json({ error: "Username is required." }, { status: 400 });
  }

  // The GitHub token is kept out of the browser session; read it from the JWT.
  const jwt = await getToken({ req: request });
  const userGithubToken = jwt?.accessToken;
  const token = userGithubToken || process.env.GITHUB_TOKEN;

  if (!token) {
    return NextResponse.json(
      { error: "GitHub authentication is required. Sign in with GitHub or configure GITHUB_TOKEN." },
      { status: 500 },
    );
  }

  try {
    // Convert ecosystem libraries to RepositoryIdentifier format
    const repos: RepositoryIdentifier[] = ecosystemLibraries.map((lib) => ({
      provider: lib.provider || 'github',
      owner: lib.owner,
      name: lib.name,
    }));

    // Fetch contributions across all providers
    const aggregated = await fetchAggregatedContributions(
      username,
      repos,
      token
    );

    console.log("Maintainer progress for", username, JSON.stringify(aggregated, null, 2));

    const tier = determineTier(aggregated.score);
    const nextTier = getNextTier(aggregated.score);

    return NextResponse.json({
      username,
      stats: aggregated,
      tier,
      nextTier,
      maintainersTracked: ecosystemLibraries,
    });
  } catch (error) {
    console.error("Error fetching contributions:", error);
    return NextResponse.json(
      { error: "Failed to fetch contribution data." },
      { status: 500 },
    );
  }
}
