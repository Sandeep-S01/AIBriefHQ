export const SITE_NAME = "AIBriefHQ";
export const SITE_DESCRIPTION =
  "Daily AI intelligence for builders: trends, prompt ideas, tool guidance, keyword context, and source-backed recommendations.";

export type SiteEnv = Record<string, string | undefined> &
  Partial<{
  AIBRIEFHQ_BASE_URL: string;
  AI_LABS_BASE_URL: string;
  VERCEL_URL: string;
}>;

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

export function getSiteUrl(env: SiteEnv = process.env) {
  if (env.AIBRIEFHQ_BASE_URL?.trim()) {
    return trimTrailingSlash(env.AIBRIEFHQ_BASE_URL.trim());
  }

  if (env.AI_LABS_BASE_URL?.trim()) {
    return trimTrailingSlash(env.AI_LABS_BASE_URL.trim());
  }

  if (env.VERCEL_URL?.trim()) {
    return `https://${trimTrailingSlash(env.VERCEL_URL.trim())}`;
  }

  return "http://localhost:3000";
}
