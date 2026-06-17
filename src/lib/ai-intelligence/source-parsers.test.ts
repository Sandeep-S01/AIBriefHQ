import assert from "node:assert/strict";
import test from "node:test";
import { parseDocsSignals, parseRedditSignals } from "./source-parsers.ts";
import type { SourceConfig } from "./types.ts";

const redditConfig: SourceConfig = {
  id: "reddit-openai",
  name: "Reddit",
  type: "reddit",
  label: "Selected AI subreddit posts",
  url: "https://www.reddit.com/r/OpenAI/hot.json",
  enabled: true,
  limit: 2,
};

test("parseRedditSignals converts Reddit listing posts into raw signals", () => {
  const signals = parseRedditSignals(redditConfig, {
    data: {
      children: [
        {
          data: {
            id: "abc",
            title: "Prompt pattern for GPT agents",
            permalink: "/r/OpenAI/comments/abc/prompt_pattern/",
            selftext: "Use context, constraints, and examples.",
            author: "builder",
            created_utc: 1781600000,
            score: 88,
          },
        },
      ],
    },
  });

  assert.equal(signals.length, 1);
  assert.equal(signals[0].id, "reddit-openai:abc");
  assert.equal(signals[0].sourceType, "reddit");
  assert.equal(signals[0].url, "https://www.reddit.com/r/OpenAI/comments/abc/prompt_pattern/");
  assert.match(signals[0].content, /constraints/);
});

test("parseDocsSignals extracts useful text and title from official docs pages", () => {
  const config: SourceConfig = {
    id: "openai-docs",
    name: "OpenAI Docs",
    type: "docs",
    label: "Official prompt and API docs",
    url: "https://platform.openai.com/docs/guides/prompt-engineering",
    enabled: true,
    limit: 1,
  };

  const signals = parseDocsSignals(
    config,
    "<html><head><title>Prompt engineering guide</title></head><body><main><h1>Prompt engineering</h1><p>Be specific, provide context, and ask for structured output.</p></main></body></html>"
  );

  assert.equal(signals.length, 1);
  assert.equal(signals[0].sourceType, "docs");
  assert.equal(signals[0].title, "Prompt engineering guide");
  assert.match(signals[0].content, /structured output/);
});
