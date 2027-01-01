import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import GitHubProvider from "next-auth/providers/github";
import GitLabProvider from "next-auth/providers/gitlab";
import { getRequiredEnvVar, getOptionalEnvVar } from "./env";

export const authOptions: NextAuthOptions = {
  providers: [
    GitHubProvider({
      clientId: getRequiredEnvVar('GITHUB_CLIENT_ID'),
      clientSecret: getRequiredEnvVar('GITHUB_CLIENT_SECRET'),
      authorization: {
        params: {
          // read:user and user:email for profile info
          // Bot account handles write operations (issues/PRs)
          scope: "read:user user:email",
        },
      },
    }),
    GitLabProvider({
      clientId: getOptionalEnvVar('GITLAB_CLIENT_ID'),
      clientSecret: getOptionalEnvVar('GITLAB_CLIENT_SECRET'),
      authorization: {
        params: {
          scope: "read_user read_api",
        },
      },
    }),
  ],
  pages: {
    signIn: "/auth/signin",
    signOut: "/", // Redirect to home after signout (no confirmation page)
  },
  callbacks: {
    async jwt({ token, account, profile }) {
      // Store access token and GitHub login in JWT
      if (account?.access_token) {
        token.accessToken = account.access_token;
      }
      if (profile && typeof profile === "object" && "login" in profile) {
        token.githubLogin = String((profile as { login?: string }).login ?? "");
      }
      return token;
    },
    async session({ session, token }) {
      // The session is sent to the browser (useSession, /api/auth/session).
      // Keep the GitHub access token out of it: it stays in the encrypted JWT
      // cookie, and server routes read it with getToken() from next-auth/jwt.
      if (session.user) {
        session.user.githubLogin = token.githubLogin as string | undefined;
      }
      return session;
    },
  },
};

export function getServerAuthSession() {
  return getServerSession(authOptions);
}
