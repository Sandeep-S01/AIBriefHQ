import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { getStorageMode } from "../storage/config.ts";
import { readRecentSupabaseTelemetryEvents, writeSupabaseTelemetryEvent } from "../storage/supabase.ts";

export type TelemetryEvent = {
  id: string;
  name: string;
  route?: string;
  createdAt: string;
  properties: Record<string, string | number | boolean>;
};

type TelemetryEventInput = {
  name: string;
  route?: string;
  properties?: Record<string, unknown>;
};

const telemetryDir = path.join(process.cwd(), "data", "telemetry");
const telemetryPath = path.join(telemetryDir, "events.json");
const blockedPropertyKeys = new Set(["url", "email", "token", "secret", "content"]);

function sanitizeProperties(properties: Record<string, unknown> = {}) {
  return Object.fromEntries(
    Object.entries(properties)
      .filter(([key]) => !blockedPropertyKeys.has(key.toLowerCase()))
      .map(([key, value]) => {
        if (typeof value === "number" || typeof value === "boolean") return [key, value];
        return [key, String(value).slice(0, 160)];
      })
  ) as TelemetryEvent["properties"];
}

async function readLocalEvents(): Promise<TelemetryEvent[]> {
  try {
    return JSON.parse(await readFile(telemetryPath, "utf8")) as TelemetryEvent[];
  } catch {
    return [];
  }
}

export async function recordTelemetryEvent(input: TelemetryEventInput) {
  const event: TelemetryEvent = {
    id: crypto.randomUUID(),
    name: input.name,
    route: input.route,
    createdAt: new Date().toISOString(),
    properties: sanitizeProperties(input.properties),
  };

  if (getStorageMode() === "supabase") {
    await writeSupabaseTelemetryEvent(event);
    return event;
  }

  const events = await readLocalEvents();
  events.push(event);
  await mkdir(telemetryDir, { recursive: true });
  await writeFile(telemetryPath, JSON.stringify(events.slice(-500), null, 2), "utf8");
  return event;
}

export async function listRecentTelemetryEvents(limit = 50) {
  if (getStorageMode() === "supabase") {
    return readRecentSupabaseTelemetryEvents(limit);
  }

  const events = await readLocalEvents();
  return events
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}
