import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { DailyDigest } from "./types";
import { createFallbackDigest } from "./fallback";

const dataDir = path.join(process.cwd(), "data", "ai-intelligence");

function filePathForDate(date: string) {
  return path.join(dataDir, `${date}.json`);
}

export async function readDailyDigest(date = new Date().toISOString().slice(0, 10)): Promise<DailyDigest> {
  try {
    const content = await readFile(filePathForDate(date), "utf8");
    return JSON.parse(content) as DailyDigest;
  } catch {
    return createFallbackDigest(date);
  }
}

export async function writeDailyDigest(digest: DailyDigest): Promise<void> {
  await mkdir(dataDir, { recursive: true });
  await writeFile(filePathForDate(digest.date), JSON.stringify(digest, null, 2), "utf8");
}

export async function listDigestDates(): Promise<string[]> {
  try {
    const files = await readdir(dataDir);
    return files
      .filter((file) => /^\d{4}-\d{2}-\d{2}\.json$/.test(file))
      .map((file) => file.replace(/\.json$/, ""))
      .sort()
      .reverse();
  } catch {
    return [];
  }
}
