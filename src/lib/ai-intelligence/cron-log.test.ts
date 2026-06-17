import assert from "node:assert/strict";
import test from "node:test";
import { getLatestCronRun, recordCronRun } from "./cron-log.ts";

test("recordCronRun stores the latest run for a job", async () => {
  const job = `test-job-${Date.now()}`;
  const startedAt = new Date().toISOString();
  const finishedAt = new Date(Date.now() + 1000).toISOString();

  await recordCronRun({
    job,
    status: "success",
    startedAt,
    finishedAt,
    detail: { date: "2026-06-17", trendsCreated: 8 },
  });

  const latest = await getLatestCronRun(job);

  assert.equal(latest?.job, job);
  assert.equal(latest?.status, "success");
  assert.deepEqual(latest?.detail, { date: "2026-06-17", trendsCreated: 8 });
});
