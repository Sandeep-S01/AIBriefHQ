import assert from "node:assert/strict";
import test from "node:test";
import { extractLandingPageText, validateLandingPageUrl } from "./extractor.ts";

test("extractLandingPageText keeps metadata, headings, body copy, and CTAs", () => {
  const text = extractLandingPageText(`
    <!doctype html>
    <html>
      <head>
        <title>AIBriefHQ - Daily AI Briefing</title>
        <meta name="description" content="Track daily AI trends, prompts, and tool changes.">
        <style>.hidden { display: none; }</style>
        <script>console.log("ignore me")</script>
      </head>
      <body>
        <nav>Home Pricing</nav>
        <h1>Know what changed in AI today</h1>
        <p>AIBriefHQ scans trusted sources and turns noisy updates into actions.</p>
        <a href="/brief">Read today's brief</a>
        <button>Analyze my landing page</button>
      </body>
    </html>
  `);

  assert.match(text, /AIBriefHQ - Daily AI Briefing/);
  assert.match(text, /Track daily AI trends/);
  assert.match(text, /Know what changed in AI today/);
  assert.match(text, /Read today's brief/);
  assert.match(text, /Analyze my landing page/);
  assert.doesNotMatch(text, /console/);
  assert.doesNotMatch(text, /display/);
});

test("validateLandingPageUrl only accepts http and https URLs", () => {
  assert.equal(validateLandingPageUrl("https://example.com").href, "https://example.com/");
  assert.throws(() => validateLandingPageUrl("file:///etc/passwd"), /http or https/i);
});

test("validateLandingPageUrl allows local development URLs outside production", () => {
  const originalNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "development";

  try {
    assert.equal(validateLandingPageUrl("http://127.0.0.1:3000").hostname, "127.0.0.1");
  } finally {
    process.env.NODE_ENV = originalNodeEnv;
  }
});
