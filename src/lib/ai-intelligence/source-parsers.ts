import type { RawSignal, SourceConfig } from "./types.ts";

type RedditListing = {
  data?: {
    children?: Array<{
      data?: {
        id?: string;
        title?: string;
        permalink?: string;
        url?: string;
        selftext?: string;
        author?: string;
        created_utc?: number;
        score?: number;
      };
    }>;
  };
};

function stripHtml(value: string) {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeHtml(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function absoluteRedditUrl(value?: string) {
  if (!value) return "https://www.reddit.com";
  if (value.startsWith("http")) return value;
  return `https://www.reddit.com${value}`;
}

export function parseRedditSignals(config: SourceConfig, listing: RedditListing): RawSignal[] {
  return (listing.data?.children || [])
    .slice(0, config.limit)
    .map((child, index) => {
      const post = child.data || {};
      const id = post.id || `${index + 1}`;
      const title = post.title || `${config.name} post ${index + 1}`;
      const content = post.selftext?.trim() || title;
      const publishedAt = post.created_utc
        ? new Date(post.created_utc * 1000).toISOString()
        : undefined;

      return {
        id: `${config.id}:${id}`,
        sourceId: config.id,
        sourceName: config.name,
        sourceType: "reddit",
        title,
        url: absoluteRedditUrl(post.permalink || post.url),
        content,
        author: post.author,
        publishedAt,
        rawScore: post.score || 1,
      };
    });
}

export function parseDocsSignals(config: SourceConfig, html: string): RawSignal[] {
  if (!config.url) return [];

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = decodeHtml(stripHtml(titleMatch?.[1] || h1Match?.[1] || config.label));
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const sourceText = mainMatch?.[1] || html;
  const content = decodeHtml(stripHtml(sourceText)).slice(0, 1600);

  return [
    {
      id: `${config.id}:${config.url}`,
      sourceId: config.id,
      sourceName: config.name,
      sourceType: "docs",
      title,
      url: config.url,
      content: content || title,
      publishedAt: new Date().toISOString(),
      rawScore: 1,
    },
  ];
}
