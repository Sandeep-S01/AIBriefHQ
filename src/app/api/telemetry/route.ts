import { NextResponse } from "next/server";
import { recordTelemetryEvent } from "@/src/lib/telemetry/events";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (!name || name.length > 80) {
      return NextResponse.json({ error: { message: "Invalid event name", status: 400 } }, { status: 400 });
    }

    const event = await recordTelemetryEvent({
      name,
      route: typeof body.route === "string" ? body.route.slice(0, 120) : undefined,
      properties:
        body.properties && typeof body.properties === "object"
          ? (body.properties as Record<string, unknown>)
          : undefined,
    });

    return NextResponse.json({ ok: true, eventId: event.id });
  } catch {
    return NextResponse.json({ error: { message: "Unable to record event", status: 400 } }, { status: 400 });
  }
}
