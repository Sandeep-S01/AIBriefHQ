import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { LandingAnalysis } from "./analyzer";
import { getStorageMode } from "../storage/config.ts";
import {
  deleteSupabaseLandingAnalysis,
  listSupabaseLandingAnalyses,
  readSupabaseLandingAnalysis,
  saveSupabaseLandingAnalysis,
} from "../storage/supabase.ts";

const ANALYSIS_DIR = path.join(process.cwd(), "data", "landing-analyses");
const SCREENSHOT_DIR = path.join(ANALYSIS_DIR, "screenshots");

async function ensureAnalysisDir() {
  await mkdir(ANALYSIS_DIR, { recursive: true });
}

export async function saveLandingAnalysis(analysis: LandingAnalysis) {
  if (getStorageMode() === "supabase") {
    return saveSupabaseLandingAnalysis(analysis);
  }

  await ensureAnalysisDir();
  const filePath = path.join(ANALYSIS_DIR, `${analysis.id}.json`);
  await writeFile(filePath, JSON.stringify(analysis, null, 2), "utf8");
  return analysis;
}

function isValidAnalysisId(id: string) {
  return /^[a-zA-Z0-9-]+$/.test(id);
}

function isPathInside(parentPath: string, targetPath: string) {
  const relativePath = path.relative(parentPath, targetPath);
  return Boolean(relativePath) && !relativePath.startsWith("..") && !path.isAbsolute(relativePath);
}

export async function readLandingAnalysis(id: string) {
  if (!isValidAnalysisId(id)) {
    return null;
  }

  if (getStorageMode() === "supabase") {
    return readSupabaseLandingAnalysis(id);
  }

  await ensureAnalysisDir();
  const filePath = path.join(ANALYSIS_DIR, `${id}.json`);

  try {
    const content = await readFile(filePath, "utf8");
    return JSON.parse(content) as LandingAnalysis;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return null;
    }

    throw error;
  }
}

export async function deleteLandingAnalysis(id: string) {
  if (getStorageMode() === "supabase") {
    const analysis = await readSupabaseLandingAnalysis(id);
    if (!analysis) return { deleted: false };
    return deleteSupabaseLandingAnalysis(id);
  }

  const analysis = await readLandingAnalysis(id);

  if (!analysis) {
    return { deleted: false };
  }

  if (analysis.screenshot?.path) {
    const screenshotPath = path.resolve(analysis.screenshot.path);

    try {
      if (isPathInside(SCREENSHOT_DIR, screenshotPath)) {
        await unlink(screenshotPath);
      }
    } catch (error) {
      if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) {
        throw error;
      }
    }
  }

  const filePath = path.join(ANALYSIS_DIR, `${id}.json`);

  try {
    await unlink(filePath);
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) {
      throw error;
    }
  }

  return { deleted: true };
}

export async function readLandingAnalyses(limit?: number) {
  if (getStorageMode() === "supabase") {
    return listSupabaseLandingAnalyses(limit);
  }

  await ensureAnalysisDir();
  const files = await readdir(ANALYSIS_DIR);
  const analyses = await Promise.all(
    files
      .filter((file) => file.endsWith(".json"))
      .map(async (file) => {
        const filePath = path.join(ANALYSIS_DIR, file);
        const content = await readFile(filePath, "utf8");
        return JSON.parse(content) as LandingAnalysis;
      })
  );

  const sorted = analyses.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return typeof limit === "number" ? sorted.slice(0, limit) : sorted;
}
