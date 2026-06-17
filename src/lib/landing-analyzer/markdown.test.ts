import assert from "node:assert/strict";
import test from "node:test";
import { analyzeLandingPage } from "./analyzer.ts";
import { formatLandingAnalysisMarkdown } from "./markdown.ts";

test("formatLandingAnalysisMarkdown exports score, source, roast, blockers, and recommendations", () => {
  const analysis = analyzeLandingPage({
    url: "https://example.com",
    inputSource: "url",
    content:
      "AIBriefHQ daily AI briefing for builders. It scans trusted AI sources every morning and turns noisy updates into trends, prompt tips, tool guidance, source proof, and recommendations.",
  });

  const markdown = formatLandingAnalysisMarkdown(analysis);

  assert.match(markdown, /^# Landing Page CRO Report/m);
  assert.match(markdown, /Conversion score/);
  assert.match(markdown, /https:\/\/example.com/);
  assert.match(markdown, /## Roast/);
  assert.match(markdown, /## Conversion Blockers/);
  assert.match(markdown, /## 10 CRO Recommendations/);
  assert.match(markdown, /1\. \*\*/);
});
