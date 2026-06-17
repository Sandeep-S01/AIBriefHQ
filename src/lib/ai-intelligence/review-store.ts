import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { getStorageMode } from "../storage/config.ts";
import { readSupabaseReviewDecisions, writeSupabaseReviewDecision } from "../storage/supabase.ts";

export type ReviewStatus = "pending" | "approved" | "rejected";

export interface ReviewDecision {
  id: string;
  type: "trend" | "prompt" | "tool" | "keyword";
  status: ReviewStatus;
  note: string;
  titleOverride?: string;
  descriptionOverride?: string;
  reviewedAt: string;
}

type ReviewStore = Record<string, ReviewDecision>;

const reviewDir = path.join(process.cwd(), "data", "ai-intelligence");
const reviewPath = path.join(reviewDir, "reviews.json");

async function readReviewStore(): Promise<ReviewStore> {
  try {
    return JSON.parse(await readFile(reviewPath, "utf8")) as ReviewStore;
  } catch {
    return {};
  }
}

export async function getReviewDecisions(): Promise<ReviewStore> {
  if (getStorageMode() === "supabase") {
    return readSupabaseReviewDecisions();
  }

  return readReviewStore();
}

export async function getReviewStatus(id: string): Promise<ReviewStatus> {
  const store = await getReviewDecisions();
  return store[id]?.status || "pending";
}

export async function saveReviewDecision(decision: Omit<ReviewDecision, "reviewedAt">): Promise<void> {
  if (getStorageMode() === "supabase") {
    await writeSupabaseReviewDecision({
      ...decision,
      reviewedAt: new Date().toISOString(),
    });
    return;
  }

  const store = await readReviewStore();
  store[decision.id] = {
    ...decision,
    reviewedAt: new Date().toISOString(),
  };

  await mkdir(reviewDir, { recursive: true });
  await writeFile(reviewPath, JSON.stringify(store, null, 2), "utf8");
}
