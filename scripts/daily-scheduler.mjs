import { spawn } from "node:child_process";

const targetHour = Number(process.env.DAILY_UPDATE_HOUR || 8);
const targetMinute = Number(process.env.DAILY_UPDATE_MINUTE || 0);

function nextRunDelay() {
  const now = new Date();
  const next = new Date(now);
  next.setHours(targetHour, targetMinute, 0, 0);

  if (next <= now) {
    next.setDate(next.getDate() + 1);
  }

  return next.getTime() - now.getTime();
}

function runUpdate() {
  const child = spawn(process.execPath, ["scripts/update-daily.mjs"], {
    cwd: process.cwd(),
    env: process.env,
    stdio: "inherit",
  });

  child.on("exit", (code) => {
    if (code !== 0) {
      console.error(`Daily update exited with code ${code}`);
    }
    scheduleNextRun();
  });
}

function scheduleNextRun() {
  const delay = nextRunDelay();
  const next = new Date(Date.now() + delay);
  console.log(`Next daily AI update scheduled for ${next.toString()}`);
  setTimeout(runUpdate, delay);
}

scheduleNextRun();
