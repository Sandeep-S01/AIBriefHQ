import type { DailyDigest } from "../ai-intelligence/types.ts";
import type { ReviewDecision } from "../ai-intelligence/review-store.ts";
import type { LandingAnalysis } from "../landing-analyzer/analyzer.ts";
import { assertSupabaseStorageConfig, type StorageEnv } from "./config.ts";

type FetchLike = typeof fetch;

function baseUrl(env: StorageEnv) {
  assertSupabaseStorageConfig(env);
  return env.SUPABASE_URL!.replace(/\/+$/, "");
}

function serviceKey(env: StorageEnv) {
  assertSupabaseStorageConfig(env);
  return env.SUPABASE_SERVICE_ROLE_KEY!;
}

async function supabaseRequest<T>(
  path: string,
  init: RequestInit = {},
  env: StorageEnv = process.env,
  fetchImpl: FetchLike = fetch
): Promise<T> {
  const response = await fetchImpl(`${baseUrl(env)}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: serviceKey(env),
      Authorization: `Bearer ${serviceKey(env)}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Supabase storage ${response.status}: ${text}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function readSupabaseDailyDigest(date: string) {
  const rows = await supabaseRequest<Array<{ digest: DailyDigest }>>(
    `daily_digests?date=eq.${encodeURIComponent(date)}&select=digest&limit=1`
  );
  return rows[0]?.digest || null;
}

export async function writeSupabaseDailyDigest(digest: DailyDigest) {
  await supabaseRequest("daily_digests", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({
      date: digest.date,
      generated_at: digest.generatedAt,
      digest,
    }),
  });
}

export async function listSupabaseDigestDates() {
  const rows = await supabaseRequest<Array<{ date: string }>>("daily_digests?select=date&order=date.desc");
  return rows.map((row) => row.date);
}

export async function readSupabaseReviewDecisions() {
  const rows = await supabaseRequest<Array<{ id: string; decision: ReviewDecision }>>("review_decisions?select=id,decision");
  return rows.reduce<Record<string, ReviewDecision>>((store, row) => {
    store[row.id] = row.decision;
    return store;
  }, {});
}

export async function writeSupabaseReviewDecision(decision: ReviewDecision) {
  await supabaseRequest("review_decisions", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({
      id: decision.id,
      item_type: decision.type,
      status: decision.status,
      reviewed_at: decision.reviewedAt,
      decision,
    }),
  });
}

export async function saveSupabaseLandingAnalysis(analysis: LandingAnalysis) {
  await supabaseRequest("landing_analyses", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({
      id: analysis.id,
      created_at: analysis.createdAt,
      analysis,
    }),
  });
  return analysis;
}

export async function readSupabaseLandingAnalysis(id: string) {
  const rows = await supabaseRequest<Array<{ analysis: LandingAnalysis }>>(
    `landing_analyses?id=eq.${encodeURIComponent(id)}&select=analysis&limit=1`
  );
  return rows[0]?.analysis || null;
}

export async function deleteSupabaseLandingAnalysis(id: string) {
  await supabaseRequest(`landing_analyses?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
  return { deleted: true };
}

export async function listSupabaseLandingAnalyses(limit?: number) {
  const limitQuery = typeof limit === "number" ? `&limit=${limit}` : "";
  const rows = await supabaseRequest<Array<{ analysis: LandingAnalysis }>>(
    `landing_analyses?select=analysis&order=created_at.desc${limitQuery}`
  );
  return rows.map((row) => row.analysis);
}
