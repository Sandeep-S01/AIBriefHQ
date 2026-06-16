# AI Trends Data Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an MVP data pipeline that fetches daily AI signals from trusted sources, normalizes them into trends/keywords/tools/prompt tips, and displays a daily AI trends dashboard.

**Architecture:** Keep the existing Express backend and React frontend. Add a backend ingestion layer with source adapters, a normalization/scoring layer, SQLite persistence, and read-only API routes consumed by the current dashboard. The MVP will whitelist sources instead of attempting to crawl the whole web.

**Tech Stack:** Node.js, Express, SQLite, Jest, Supertest, Axios, RSS Parser, React, React Query, Tailwind CSS.

---

## Scope

The MVP focuses on daily AI industry/news trends plus practical prompt/tool guidance. It does not crawl the entire web, scrape arbitrary pages, or generate unsourced claims.

Included sources:
- GitHub Search API for AI repositories and topics
- Reddit API for selected subreddits
- RSS feeds for official AI/company/research/blog updates
- Manual source whitelist in backend config

Generated entities:
- Daily trend cards
- Keyword dictionary entries
- AI tool guidance
- Prompt improvement tips
- Source attribution and confidence score
- Status labels: `new_today`, `rising`, `still_trending`, `declining`

## File Structure

Create:
- `ai-trends-app/backend/src/db/schema.js` - SQLite schema setup for source items, daily snapshots, trends, keywords, tools, prompt tips.
- `ai-trends-app/backend/src/db/database.js` - shared database connection helper.
- `ai-trends-app/backend/src/ingestion/sourceConfig.js` - whitelisted source definitions.
- `ai-trends-app/backend/src/ingestion/adapters/githubAdapter.js` - GitHub source fetcher.
- `ai-trends-app/backend/src/ingestion/adapters/redditAdapter.js` - Reddit source fetcher.
- `ai-trends-app/backend/src/ingestion/adapters/rssAdapter.js` - RSS source fetcher.
- `ai-trends-app/backend/src/ingestion/normalizer.js` - converts raw items into a common internal shape.
- `ai-trends-app/backend/src/ingestion/scorer.js` - computes trend score, status, confidence.
- `ai-trends-app/backend/src/ingestion/classifier.js` - rule-based MVP classifier for trend/keyword/tool/prompt-tip categories.
- `ai-trends-app/backend/src/ingestion/dailyUpdateService.js` - orchestrates fetch, normalize, classify, score, persist.
- `ai-trends-app/backend/src/routes/dailyRoutes.js` - daily digest API.
- `ai-trends-app/backend/src/ingestion/*.test.js` - unit tests for config, normalization, scoring, classification, update orchestration.
- `ai-trends-app/backend/src/routes/dailyRoutes.test.js` - API route tests.
- `ai-trends-app/frontend/src/components/DailyTrendCard.js` - richer trend card with status, confidence, sources.
- `ai-trends-app/frontend/src/components/PromptTipCard.js` - prompt improvement tip display.
- `ai-trends-app/frontend/src/components/KeywordDictionaryCard.js` - keyword meaning/use case display.
- `ai-trends-app/frontend/src/components/ToolGuidanceCard.js` - tool-specific guidance display.

Modify:
- `ai-trends-app/backend/src/server.js` - mount `/api/daily`.
- `ai-trends-app/backend/scripts/update.js` - call `dailyUpdateService.runDailyUpdate()`.
- `ai-trends-app/backend/src/config/config.js` - add API keys and update options.
- `ai-trends-app/backend/package.json` - add focused test scripts.
- `ai-trends-app/frontend/src/services/apiService.js` - add daily digest endpoint.
- `ai-trends-app/frontend/src/pages/HomePage.js` - render daily digest sections.
- `ai-trends-app/README.md` - document source setup and update flow.

---

### Task 1: Add Database Schema

**Files:**
- Create: `ai-trends-app/backend/src/db/schema.js`
- Create: `ai-trends-app/backend/src/db/database.js`
- Test: `ai-trends-app/backend/src/db/schema.test.js`

- [ ] **Step 1: Write the failing schema test**

```js
const { createInMemoryDatabase } = require('./database');
const { initializeSchema } = require('./schema');

test('initializeSchema creates daily pipeline tables', async () => {
  const db = createInMemoryDatabase();
  await initializeSchema(db);

  const tables = await new Promise((resolve, reject) => {
    db.all(
      "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name",
      [],
      (err, rows) => (err ? reject(err) : resolve(rows.map((row) => row.name)))
    );
  });

  expect(tables).toEqual(expect.arrayContaining([
    'daily_snapshots',
    'keywords',
    'prompt_tips',
    'source_items',
    'tools',
    'trends',
  ]));

  await new Promise((resolve, reject) => db.close((err) => (err ? reject(err) : resolve())));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
cd ai-trends-app/backend
npm test -- --runTestsByPath src/db/schema.test.js --runInBand
```

Expected: FAIL because `src/db/database.js` and `src/db/schema.js` do not exist.

- [ ] **Step 3: Implement database helper and schema**

`src/db/database.js`:

```js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

function createDatabase(dbPath = path.join(__dirname, '../../data.db')) {
  return new sqlite3.Database(dbPath);
}

function createInMemoryDatabase() {
  return new sqlite3.Database(':memory:');
}

module.exports = {
  createDatabase,
  createInMemoryDatabase,
};
```

`src/db/schema.js`:

```js
function run(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

async function initializeSchema(db) {
  await run(db, `CREATE TABLE IF NOT EXISTS daily_snapshots (
    id TEXT PRIMARY KEY,
    snapshot_date TEXT NOT NULL UNIQUE,
    generated_at TEXT NOT NULL,
    source_count INTEGER NOT NULL DEFAULT 0,
    item_count INTEGER NOT NULL DEFAULT 0
  )`);

  await run(db, `CREATE TABLE IF NOT EXISTS source_items (
    id TEXT PRIMARY KEY,
    source_id TEXT NOT NULL,
    source_type TEXT NOT NULL,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    author TEXT,
    published_at TEXT,
    fetched_at TEXT NOT NULL,
    raw_score REAL NOT NULL DEFAULT 0,
    content TEXT,
    metadata TEXT NOT NULL DEFAULT '{}'
  )`);

  await run(db, `CREATE TABLE IF NOT EXISTS trends (
    id TEXT PRIMARY KEY,
    snapshot_date TEXT NOT NULL,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL,
    score REAL NOT NULL,
    confidence REAL NOT NULL,
    source_urls TEXT NOT NULL DEFAULT '[]',
    keywords TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL
  )`);

  await run(db, `CREATE TABLE IF NOT EXISTS keywords (
    id TEXT PRIMARY KEY,
    snapshot_date TEXT NOT NULL,
    keyword TEXT NOT NULL,
    meaning TEXT NOT NULL,
    why_it_matters TEXT NOT NULL,
    best_use_case TEXT NOT NULL,
    score REAL NOT NULL,
    source_urls TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL
  )`);

  await run(db, `CREATE TABLE IF NOT EXISTS tools (
    id TEXT PRIMARY KEY,
    snapshot_date TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    good_for TEXT NOT NULL,
    limitations TEXT NOT NULL,
    score REAL NOT NULL,
    source_urls TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL
  )`);

  await run(db, `CREATE TABLE IF NOT EXISTS prompt_tips (
    id TEXT PRIMARY KEY,
    snapshot_date TEXT NOT NULL,
    title TEXT NOT NULL,
    tip TEXT NOT NULL,
    example_prompt TEXT NOT NULL,
    tool_context TEXT NOT NULL,
    score REAL NOT NULL,
    source_urls TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL
  )`);
}

module.exports = {
  initializeSchema,
  run,
};
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
npm test -- --runTestsByPath src/db/schema.test.js --runInBand
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add ai-trends-app/backend/src/db
git commit -m "feat: add ai trends database schema"
```

---

### Task 2: Add Source Whitelist Config

**Files:**
- Create: `ai-trends-app/backend/src/ingestion/sourceConfig.js`
- Test: `ai-trends-app/backend/src/ingestion/sourceConfig.test.js`

- [ ] **Step 1: Write the failing config test**

```js
const { sources } = require('./sourceConfig');

test('sources are explicit whitelist entries with required fields', () => {
  expect(sources.length).toBeGreaterThanOrEqual(5);

  for (const source of sources) {
    expect(source).toEqual(expect.objectContaining({
      id: expect.any(String),
      type: expect.stringMatching(/github|reddit|rss/),
      label: expect.any(String),
      enabled: expect.any(Boolean),
    }));
  }
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd ai-trends-app/backend
npm test -- --runTestsByPath src/ingestion/sourceConfig.test.js --runInBand
```

Expected: FAIL because `sourceConfig.js` does not exist.

- [ ] **Step 3: Implement source config**

```js
const sources = [
  {
    id: 'github-ai-search',
    type: 'github',
    label: 'GitHub AI Repositories',
    enabled: true,
    query: 'topic:artificial-intelligence OR topic:llm OR topic:agents',
    limit: 25,
  },
  {
    id: 'reddit-machine-learning',
    type: 'reddit',
    label: 'Reddit Machine Learning',
    enabled: true,
    subreddit: 'MachineLearning',
    listing: 'hot',
    limit: 20,
  },
  {
    id: 'reddit-openai',
    type: 'reddit',
    label: 'Reddit OpenAI',
    enabled: true,
    subreddit: 'OpenAI',
    listing: 'hot',
    limit: 20,
  },
  {
    id: 'openai-news',
    type: 'rss',
    label: 'OpenAI News',
    enabled: true,
    url: 'https://openai.com/news/rss.xml',
    limit: 10,
  },
  {
    id: 'huggingface-blog',
    type: 'rss',
    label: 'Hugging Face Blog',
    enabled: true,
    url: 'https://huggingface.co/blog/feed.xml',
    limit: 10,
  },
];

module.exports = {
  sources,
};
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- --runTestsByPath src/ingestion/sourceConfig.test.js --runInBand
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add ai-trends-app/backend/src/ingestion/sourceConfig.js ai-trends-app/backend/src/ingestion/sourceConfig.test.js
git commit -m "feat: add ai source whitelist"
```

---

### Task 3: Add Source Adapters

**Files:**
- Create: `ai-trends-app/backend/src/ingestion/adapters/githubAdapter.js`
- Create: `ai-trends-app/backend/src/ingestion/adapters/redditAdapter.js`
- Create: `ai-trends-app/backend/src/ingestion/adapters/rssAdapter.js`
- Test: `ai-trends-app/backend/src/ingestion/adapters/sourceAdapters.test.js`

- [ ] **Step 1: Write adapter tests using mocked clients**

```js
const { mapGitHubRepo } = require('./githubAdapter');
const { mapRedditPost } = require('./redditAdapter');
const { mapRssItem } = require('./rssAdapter');

test('mapGitHubRepo converts repo response to raw source item', () => {
  const item = mapGitHubRepo('github-ai-search', {
    id: 123,
    full_name: 'owner/agent-framework',
    html_url: 'https://github.com/owner/agent-framework',
    description: 'AI agent framework',
    stargazers_count: 1200,
    forks_count: 80,
    open_issues_count: 10,
    updated_at: '2026-06-16T01:00:00Z',
    owner: { login: 'owner' },
  });

  expect(item).toEqual(expect.objectContaining({
    id: 'github-ai-search:123',
    sourceType: 'github',
    title: 'owner/agent-framework',
    url: 'https://github.com/owner/agent-framework',
    author: 'owner',
    rawScore: 1290,
  }));
});

test('mapRedditPost converts reddit post to raw source item', () => {
  const item = mapRedditPost('reddit-openai', {
    id: 'abc',
    title: 'Better GPT prompts for coding',
    permalink: '/r/OpenAI/comments/abc/test',
    author: 'user1',
    selftext: 'Use constraints and examples.',
    score: 500,
    num_comments: 80,
    created_utc: 1781571600,
  });

  expect(item.url).toBe('https://www.reddit.com/r/OpenAI/comments/abc/test');
  expect(item.rawScore).toBe(580);
});

test('mapRssItem converts feed item to raw source item', () => {
  const item = mapRssItem('openai-news', {
    guid: 'post-1',
    title: 'New model release',
    link: 'https://openai.com/news/model',
    creator: 'OpenAI',
    contentSnippet: 'Model update details',
    isoDate: '2026-06-16T02:00:00Z',
  });

  expect(item).toEqual(expect.objectContaining({
    id: 'openai-news:post-1',
    sourceType: 'rss',
    title: 'New model release',
    rawScore: 1,
  }));
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd ai-trends-app/backend
npm test -- --runTestsByPath src/ingestion/adapters/sourceAdapters.test.js --runInBand
```

Expected: FAIL because adapters do not exist.

- [ ] **Step 3: Implement adapter mappers and fetchers**

Each adapter exports mapper functions for tests and `fetchFromGitHub`, `fetchFromReddit`, `fetchFromRss` functions for the update service. GitHub uses `axios.get('https://api.github.com/search/repositories', ...)`, Reddit uses `axios.get('https://www.reddit.com/r/<subreddit>/<listing>.json', ...)`, RSS uses `rss-parser`.

- [ ] **Step 4: Run adapter tests**

```bash
npm test -- --runTestsByPath src/ingestion/adapters/sourceAdapters.test.js --runInBand
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add ai-trends-app/backend/src/ingestion/adapters
git commit -m "feat: add ai source adapters"
```

---

### Task 4: Add Normalizer, Classifier, and Scorer

**Files:**
- Create: `ai-trends-app/backend/src/ingestion/normalizer.js`
- Create: `ai-trends-app/backend/src/ingestion/classifier.js`
- Create: `ai-trends-app/backend/src/ingestion/scorer.js`
- Test: `ai-trends-app/backend/src/ingestion/normalizer.test.js`
- Test: `ai-trends-app/backend/src/ingestion/classifier.test.js`
- Test: `ai-trends-app/backend/src/ingestion/scorer.test.js`

- [ ] **Step 1: Write focused unit tests**

`normalizer.test.js`:

```js
const { normalizeItem } = require('./normalizer');

test('normalizeItem extracts lower-case keywords and source URL', () => {
  const item = normalizeItem({
    id: 'x1',
    sourceId: 'reddit-openai',
    sourceType: 'reddit',
    title: 'Improve GPT coding prompts with examples',
    content: 'Use constraints, examples, and expected output.',
    url: 'https://example.com/post',
    rawScore: 50,
    publishedAt: '2026-06-16T00:00:00Z',
  });

  expect(item.keywords).toEqual(expect.arrayContaining(['gpt', 'coding', 'prompts', 'examples']));
  expect(item.sourceUrls).toEqual(['https://example.com/post']);
});
```

`classifier.test.js`:

```js
const { classifyItem } = require('./classifier');

test('classifyItem identifies prompt tips', () => {
  expect(classifyItem({ title: 'Improve GPT prompts', content: 'Prompt template with examples' })).toBe('prompt_tip');
});

test('classifyItem identifies tool guidance', () => {
  expect(classifyItem({ title: 'Claude vs GPT for coding', content: 'comparison of AI tools' })).toBe('tool');
});
```

`scorer.test.js`:

```js
const { scoreItem } = require('./scorer');

test('scoreItem returns status and confidence', () => {
  const scored = scoreItem({
    rawScore: 100,
    sourceType: 'github',
    keywords: ['agents', 'llm'],
    sourceUrls: ['https://github.com/a/b'],
  });

  expect(scored.score).toBeGreaterThan(0);
  expect(scored.status).toMatch(/new_today|rising|still_trending|declining/);
  expect(scored.confidence).toBeGreaterThan(0);
  expect(scored.confidence).toBeLessThanOrEqual(1);
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd ai-trends-app/backend
npm test -- --runTestsByPath src/ingestion/normalizer.test.js src/ingestion/classifier.test.js src/ingestion/scorer.test.js --runInBand
```

Expected: FAIL because modules do not exist.

- [ ] **Step 3: Implement rule-based MVP logic**

Use simple deterministic rules first:
- Normalize text by lowercasing, removing punctuation, splitting words, filtering stop words.
- Classify `prompt_tip` when text includes `prompt`, `template`, `instruction`, `context`, or `examples`.
- Classify `tool` when text includes known tools: `gpt`, `claude`, `gemini`, `copilot`, `cursor`, `hugging face`.
- Classify `keyword` when an item strongly centers on a short repeated technical term.
- Default to `trend`.
- Score from `rawScore`, source type weight, number of matching AI keywords, and URL count.

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- --runTestsByPath src/ingestion/normalizer.test.js src/ingestion/classifier.test.js src/ingestion/scorer.test.js --runInBand
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add ai-trends-app/backend/src/ingestion
git commit -m "feat: classify and score ai signals"
```

---

### Task 5: Add Daily Update Service

**Files:**
- Create: `ai-trends-app/backend/src/ingestion/dailyUpdateService.js`
- Test: `ai-trends-app/backend/src/ingestion/dailyUpdateService.test.js`
- Modify: `ai-trends-app/backend/scripts/update.js`

- [ ] **Step 1: Write orchestration test**

```js
const { createInMemoryDatabase } = require('../db/database');
const { initializeSchema } = require('../db/schema');
const { runDailyUpdate } = require('./dailyUpdateService');

test('runDailyUpdate persists normalized daily digest records', async () => {
  const db = createInMemoryDatabase();
  await initializeSchema(db);

  const fetchers = {
    github: async () => [{
      id: 'github:test',
      sourceId: 'github-ai-search',
      sourceType: 'github',
      title: 'owner/llm-agent',
      url: 'https://github.com/owner/llm-agent',
      content: 'LLM agent framework with prompt templates',
      rawScore: 100,
      publishedAt: '2026-06-16T00:00:00Z',
    }],
    reddit: async () => [],
    rss: async () => [],
  };

  const result = await runDailyUpdate({
    db,
    fetchers,
    snapshotDate: '2026-06-16',
  });

  expect(result.itemCount).toBe(1);
  expect(result.trendsCreated + result.promptTipsCreated + result.toolsCreated + result.keywordsCreated).toBeGreaterThan(0);
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd ai-trends-app/backend
npm test -- --runTestsByPath src/ingestion/dailyUpdateService.test.js --runInBand
```

Expected: FAIL because service does not exist.

- [ ] **Step 3: Implement daily update service**

The service should:
1. Initialize schema.
2. Fetch enabled sources by type.
3. Insert raw `source_items`.
4. Normalize, classify, and score each item.
5. Insert records into `trends`, `keywords`, `tools`, or `prompt_tips`.
6. Insert/update one `daily_snapshots` row.
7. Return counts for logging.

- [ ] **Step 4: Update backend script**

`backend/scripts/update.js` should call:

```js
const { createDatabase } = require('../src/db/database');
const { runDailyUpdate } = require('../src/ingestion/dailyUpdateService');

async function main() {
  const db = createDatabase();
  const result = await runDailyUpdate({ db });
  console.log('Daily AI trends update completed:', result);
  db.close();
}

main().catch((error) => {
  console.error('Daily update failed:', error);
  process.exit(1);
});
```

- [ ] **Step 5: Run tests**

```bash
npm test -- --runTestsByPath src/ingestion/dailyUpdateService.test.js --runInBand
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add ai-trends-app/backend/src/ingestion/dailyUpdateService.js ai-trends-app/backend/src/ingestion/dailyUpdateService.test.js ai-trends-app/backend/scripts/update.js
git commit -m "feat: add daily ai trends update service"
```

---

### Task 6: Add Daily Digest API

**Files:**
- Create: `ai-trends-app/backend/src/routes/dailyRoutes.js`
- Test: `ai-trends-app/backend/src/routes/dailyRoutes.test.js`
- Modify: `ai-trends-app/backend/src/server.js`

- [ ] **Step 1: Write API route test**

```js
const request = require('supertest');
const app = require('../server');

test('GET /api/daily returns digest shape', async () => {
  const response = await request(app).get('/api/daily?date=2026-06-16');

  expect(response.status).toBe(200);
  expect(response.body).toEqual(expect.objectContaining({
    date: expect.any(String),
    trends: expect.any(Array),
    keywords: expect.any(Array),
    tools: expect.any(Array),
    promptTips: expect.any(Array),
    sources: expect.any(Array),
  }));
});
```

- [ ] **Step 2: Refactor server for testability if needed**

If `server.js` starts listening during Supertest import, split it:
- `src/app.js` builds and exports Express app.
- `src/server.js` imports app and calls `listen`.

- [ ] **Step 3: Implement daily route**

Route behavior:
- `GET /api/daily?date=YYYY-MM-DD`
- Default date is today in server local time.
- Read top 20 trends, top 30 keywords, top 20 tools, top 20 prompt tips for the snapshot date.
- Return empty arrays if no data exists yet.

- [ ] **Step 4: Mount route**

In app/server route registration:

```js
app.use('/api/daily', require('./routes/dailyRoutes'));
```

- [ ] **Step 5: Run route test**

```bash
cd ai-trends-app/backend
npm test -- --runTestsByPath src/routes/dailyRoutes.test.js --runInBand
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add ai-trends-app/backend/src/routes/dailyRoutes.js ai-trends-app/backend/src/routes/dailyRoutes.test.js ai-trends-app/backend/src/server.js
git commit -m "feat: expose daily ai digest api"
```

---

### Task 7: Update Frontend API and Dashboard

**Files:**
- Modify: `ai-trends-app/frontend/src/services/apiService.js`
- Modify: `ai-trends-app/frontend/src/pages/HomePage.js`
- Create: `ai-trends-app/frontend/src/components/DailyTrendCard.js`
- Create: `ai-trends-app/frontend/src/components/PromptTipCard.js`
- Create: `ai-trends-app/frontend/src/components/KeywordDictionaryCard.js`
- Create: `ai-trends-app/frontend/src/components/ToolGuidanceCard.js`

- [ ] **Step 1: Add frontend API method**

Add:

```js
daily: '/api/daily',
```

and:

```js
getDailyDigest: async (params = {}) => {
  const response = await apiService.get(apiEndpoints.daily, { params });
  return response.data;
},
```

- [ ] **Step 2: Create dashboard components**

Components should render:
- Title/summary
- Status badge
- Score/confidence
- Source links
- Keyword/use-case text

Use Tailwind classes already used in the app; keep cards compact and dashboard-oriented.

- [ ] **Step 3: Update HomePage data flow**

Replace separate `trends`, `keywords`, `tools`, and mock chart dependencies with:

```js
const { data: dailyDigest, isLoading, error } = useQuery(
  ['dailyDigest', selectedDate],
  () => apiServiceFunctions.getDailyDigest({ date: selectedDate }),
  {
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
  }
);
```

Render sections:
- `Today changed`
- `Prompt tips`
- `Keyword dictionary`
- `Tool guidance`
- `Sources used`

- [ ] **Step 4: Build frontend**

```bash
cd ai-trends-app/frontend
npm run build
```

Expected: build completes without compile errors.

- [ ] **Step 5: Commit**

```bash
git add ai-trends-app/frontend/src/services/apiService.js ai-trends-app/frontend/src/pages/HomePage.js ai-trends-app/frontend/src/components
git commit -m "feat: show daily ai digest dashboard"
```

---

### Task 8: Add Manual Update and Docs

**Files:**
- Modify: `ai-trends-app/backend/src/routes/dailyRoutes.js`
- Modify: `ai-trends-app/README.md`

- [ ] **Step 1: Add protected manual update endpoint**

Add `POST /api/daily/update` with a simple internal token:
- Read `UPDATE_API_TOKEN` from env.
- Require `Authorization: Bearer <token>`.
- Return `401` when token missing or invalid.
- Run `runDailyUpdate()`.

- [ ] **Step 2: Write route test for auth**

Test:
- No token returns `401`.
- Valid token returns update counts.

- [ ] **Step 3: Document environment variables**

Add README section:

```md
## Daily AI Trends Pipeline

Required for live updates:
- `PORT=3002`
- `GITHUB_TOKEN=...`
- `REDDIT_CLIENT_ID=...`
- `REDDIT_CLIENT_SECRET=...`
- `UPDATE_API_TOKEN=local-dev-token`
- `UPDATE_CRON_SCHEDULE=0 8 * * *`

Run one update:

```bash
cd backend
npm run update
```

Start backend:

```bash
PORT=3002 npm start
```
```

- [ ] **Step 4: Run backend tests**

```bash
cd ai-trends-app/backend
npm test -- --runInBand
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add ai-trends-app/backend/src/routes/dailyRoutes.js ai-trends-app/README.md
git commit -m "docs: document daily ai trends pipeline"
```

---

### Task 9: End-to-End Verification

**Files:**
- No new files unless defects are found.

- [ ] **Step 1: Run backend syntax and tests**

```bash
cd ai-trends-app/backend
node --check src/server.js
node --check scripts/update.js
npm test -- --runInBand
```

Expected: all pass.

- [ ] **Step 2: Run a local update**

```bash
cd ai-trends-app/backend
npm run update
```

Expected: logs show daily update completed and SQLite `data.db` is created locally.

- [ ] **Step 3: Start backend and check API**

```bash
cd ai-trends-app/backend
$env:PORT='3002'; npm start
```

Then:

```bash
curl http://localhost:3002/api/daily
```

Expected: JSON contains `trends`, `keywords`, `tools`, `promptTips`, and `sources`.

- [ ] **Step 4: Build frontend**

```bash
cd ai-trends-app/frontend
npm run build
```

Expected: build completes.

- [ ] **Step 5: Start frontend and inspect dashboard**

```bash
cd ai-trends-app/frontend
$env:REACT_APP_API_URL='http://localhost:3002'; npm start
```

Expected:
- Dashboard loads without the unstyled UI issue.
- Daily sections render.
- Source links are visible.
- Empty states are readable if no update data exists.

- [ ] **Step 6: Commit verification fixes**

Only if defects are found:

```bash
git add ai-trends-app
git commit -m "fix: stabilize daily ai trends pipeline"
```

---

## Self-Review

Spec coverage:
- Fetch AI signals from GitHub, Reddit, RSS/docs: covered by Tasks 2-3.
- Normalize into trends, keywords, tools, prompt tips: covered by Tasks 4-5.
- Daily morning update: covered by Tasks 5 and 8 through `UPDATE_CRON_SCHEDULE` and update script.
- Show what changed today, rising/still/declining: covered by Tasks 4, 6, 7.
- Source links and confidence score: covered by Tasks 4, 6, 7.
- Avoid fetching all web: covered by explicit whitelist in Task 2.

Known MVP limits:
- AI summarization is rule-based in this first pass. A later task can add OpenAI summarization behind a provider interface after the deterministic pipeline is stable.
- YouTube/blog crawling is excluded unless a source has a reliable RSS/API and is explicitly whitelisted.
- Reddit access may require API credentials depending on endpoint/rate limits.
