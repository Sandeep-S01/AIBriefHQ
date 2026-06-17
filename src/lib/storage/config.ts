export type StorageMode = "filesystem" | "supabase";

export type StorageEnv = Record<string, string | undefined> &
  Partial<{
    AIBRIEFHQ_STORAGE: string;
    SUPABASE_URL: string;
    SUPABASE_SERVICE_ROLE_KEY: string;
  }>;

export function getStorageMode(env: StorageEnv = process.env): StorageMode {
  return env.AIBRIEFHQ_STORAGE === "supabase" ? "supabase" : "filesystem";
}

export function hasSupabaseStorageConfig(env: StorageEnv = process.env) {
  return Boolean(env.SUPABASE_URL?.trim() && env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

export function assertSupabaseStorageConfig(env: StorageEnv = process.env) {
  if (!hasSupabaseStorageConfig(env)) {
    throw new Error("Supabase storage requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  }
}
