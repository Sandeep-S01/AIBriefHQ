import { sourceConfigs } from "./source-config";
import { parseDocsSignals, parseRedditSignals } from "./source-parsers";
import type { RawSignal, SourceConfig, SourceCoverage } from "./types";

interface GitHubRepo {
  id: number;
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  updated_at: string;
  owner?: { login?: string };
}

function stripTags(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeXml(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function matchTag(item: string, tag: string) {
  const match = item.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match ? decodeXml(stripTags(match[1])) : "";
}

function sourceCoverageFor(config: SourceConfig, health: SourceCoverage["health"]): SourceCoverage {
  const coverage =
    config.type === "github"
      ? "Repositories, stars, topics, README signals"
      : config.type === "rss"
        ? config.label
        : config.label;

  return {
    id: config.id,
    name: config.name,
    type: config.type === "github" ? "Code" : config.type.toUpperCase(),
    coverage,
    health,
  };
}

async function fetchGitHub(config: SourceConfig): Promise<RawSignal[]> {
  const response = await fetch(
    `https://api.github.com/search/repositories?q=${encodeURIComponent(config.query || "topic:llm")}&sort=updated&order=desc&per_page=${config.limit}`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
      },
      next: { revalidate: 60 * 60 },
    }
  );

  if (!response.ok) {
    throw new Error(`GitHub ${response.status}`);
  }

  const data = (await response.json()) as { items?: GitHubRepo[] };
  return (data.items || []).map((repo) => ({
    id: `${config.id}:${repo.id}`,
    sourceId: config.id,
    sourceName: config.name,
    sourceType: "github",
    title: repo.full_name,
    url: repo.html_url,
    content: repo.description || "No repository description provided.",
    author: repo.owner?.login,
    publishedAt: repo.updated_at,
    rawScore: repo.stargazers_count + repo.forks_count + repo.open_issues_count,
  }));
}

async function fetchRss(config: SourceConfig): Promise<RawSignal[]> {
  if (!config.url) return [];

  const response = await fetch(config.url, { next: { revalidate: 60 * 60 } });
  if (!response.ok) {
    throw new Error(`${config.name} ${response.status}`);
  }

  const xml = await response.text();
  const items = [...xml.matchAll(/<item[\s\S]*?<\/item>/gi)]
    .slice(0, config.limit)
    .map((match, index) => {
      const item = match[0];
      const title = matchTag(item, "title") || `${config.name} item ${index + 1}`;
      const url = matchTag(item, "link") || config.url || "";
      const content = matchTag(item, "description") || matchTag(item, "content:encoded") || title;
      const publishedAt = matchTag(item, "pubDate") || matchTag(item, "updated");
      const guid = matchTag(item, "guid") || url || title;

      return {
        id: `${config.id}:${guid}`,
        sourceId: config.id,
        sourceName: config.name,
        sourceType: "rss" as const,
        title,
        url,
        content,
        publishedAt,
        rawScore: 1,
      };
    });

  return items;
}

async function fetchReddit(config: SourceConfig): Promise<RawSignal[]> {
  if (!config.url) return [];

  const response = await fetch(config.url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "AIBriefHQ/1.0 daily AI trend research",
    },
    next: { revalidate: 60 * 60 },
  });

  if (!response.ok) {
    throw new Error(`${config.name} ${response.status}`);
  }

  return parseRedditSignals(config, await response.json());
}

async function fetchDocs(config: SourceConfig): Promise<RawSignal[]> {
  if (!config.url) return [];

  const response = await fetch(config.url, {
    headers: { Accept: "text/html" },
    next: { revalidate: 60 * 60 * 12 },
  });

  if (!response.ok) {
    throw new Error(`${config.name} ${response.status}`);
  }

  return parseDocsSignals(config, await response.text());
}

async function fetchSource(config: SourceConfig): Promise<RawSignal[]> {
  if (config.type === "github") return fetchGitHub(config);
  if (config.type === "reddit") return fetchReddit(config);
  if (config.type === "docs") return fetchDocs(config);
  return fetchRss(config);
}

export async function fetchSignals(): Promise<{ signals: RawSignal[]; sources: SourceCoverage[] }> {
  const signals: RawSignal[] = [];
  const sources: SourceCoverage[] = [];

  for (const config of sourceConfigs) {
    if (!config.enabled) {
      const health = config.type === "reddit" || config.type === "docs" ? "Needs API" : "Skipped";
      sources.push(sourceCoverageFor(config, health));
      continue;
    }

    try {
      const result = await fetchSource(config);
      signals.push(...result);
      sources.push(sourceCoverageFor(config, "Active"));
    } catch {
      sources.push(sourceCoverageFor(config, "Failed"));
    }
  }

  return { signals, sources };
}
