const baseUrl = process.env.AIBRIEFHQ_BASE_URL || process.env.AI_LABS_BASE_URL || "http://localhost:3000";
const token = process.env.CRON_SECRET || process.env.UPDATE_API_TOKEN;
const endpoint = new URL("/api/cron/daily", baseUrl);

const headers = {};
if (token) {
  headers.Authorization = `Bearer ${token}`;
}

const response = await fetch(endpoint, {
  method: "POST",
  headers,
});

const body = await response.text();

if (!response.ok) {
  console.error(`Daily update failed with ${response.status}: ${body}`);
  process.exit(1);
}

console.log(body);
