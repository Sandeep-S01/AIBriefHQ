import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { getStorageMode } from "../storage/config.ts";
import { readLatestSupabaseCronRun, writeSupabaseCronRun } from "../storage/supabase.ts";

export type CronRunStatus = "success" | "failed";

export type CronRun = {
  job: string;
  status: CronRunStatus;
  startedAt: string;
  finishedAt?: string;
  detail: Record<string, unknown>;
};

const cronDir = path.join(process.cwd(), "data", "ai-intelligence");
const cronPath = path.join(cronDir, "cron-runs.json");

async function readLocalRuns(): Promise<CronRun[]> {
  try {
    return JSON.parse(await readFile(cronPath, "utf8")) as CronRun[];
  } catch {
    return [];
  }
}

export async function recordCronRun(run: CronRun) {
  if (getStorageMode() === "supabase") {
    await writeSupabaseCronRun(run);
    return run;
  }

  const runs = await readLocalRuns();
  runs.push(run);
  await mkdir(cronDir, { recursive: true });
  await writeFile(cronPath, JSON.stringify(runs.slice(-100), null, 2), "utf8");
  return run;
}

export async function getLatestCronRun(job = "daily-update") {
  if (getStorageMode() === "supabase") {
    return readLatestSupabaseCronRun(job);
  }

  const runs = await readLocalRuns();
  return (
    runs
      .filter((run) => run.job === job)
      .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())[0] || null
  );
}
