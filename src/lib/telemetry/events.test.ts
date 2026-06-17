import assert from "node:assert/strict";
import test from "node:test";
import { listRecentTelemetryEvents, recordTelemetryEvent } from "./events.ts";

test("recordTelemetryEvent stores sanitized product events", async () => {
  const eventName = `landing_analysis_created_${Date.now()}`;

  await recordTelemetryEvent({
    name: eventName,
    route: "/api/landing/analyze",
    properties: {
      reportId: "report-1",
      url: "https://example.com/private-page",
      huge: "x".repeat(300),
    },
  });

  const events = await listRecentTelemetryEvents(10);
  const event = events.find((item) => item.name === eventName);

  assert.ok(event);
  assert.equal(event.route, "/api/landing/analyze");
  assert.equal(event.properties.reportId, "report-1");
  assert.equal(event.properties.url, undefined);
  assert.equal((event.properties.huge as string).length, 160);
});
