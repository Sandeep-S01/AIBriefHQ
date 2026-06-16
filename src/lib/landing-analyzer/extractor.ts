const MAX_HTML_CHARS = 600_000;
const MAX_TEXT_CHARS = 12_000;
const PRIVATE_HOST_PATTERNS = [
  /^10\./,
  /^127\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^192\.168\./,
  /^0\./,
];

function decodeHtmlEntities(value: string) {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function cleanText(value: string) {
  return decodeHtmlEntities(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function collectMatches(html: string, pattern: RegExp) {
  return Array.from(html.matchAll(pattern))
    .map((match) => cleanText(match[1] || match[2] || ""))
    .filter((value) => value.length > 1);
}

function isPrivateHost(hostname: string) {
  if (process.env.NODE_ENV !== "production") {
    return false;
  }

  if (hostname === "localhost" || hostname.endsWith(".localhost")) {
    return true;
  }

  return PRIVATE_HOST_PATTERNS.some((pattern) => pattern.test(hostname));
}

export function validateLandingPageUrl(value: string) {
  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error("Enter a valid landing page URL.");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Landing page URL must use http or https.");
  }

  if (isPrivateHost(url.hostname)) {
    throw new Error("Private network URLs are not allowed for landing page analysis.");
  }

  return url;
}

export function extractLandingPageText(html: string) {
  const safeHtml = html.slice(0, MAX_HTML_CHARS);
  const withoutNoise = safeHtml
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");

  const parts = [
    ...collectMatches(withoutNoise, /<title[^>]*>([\s\S]*?)<\/title>/gi),
    ...collectMatches(
      withoutNoise,
      /<meta[^>]+(?:name|property)=["'](?:description|og:description|twitter:description)["'][^>]+content=["']([^"']+)["'][^>]*>/gi
    ),
    ...collectMatches(
      withoutNoise,
      /<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["'](?:description|og:description|twitter:description)["'][^>]*>/gi
    ),
    ...collectMatches(withoutNoise, /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi),
    ...collectMatches(withoutNoise, /<p[^>]*>([\s\S]*?)<\/p>/gi),
    ...collectMatches(withoutNoise, /<li[^>]*>([\s\S]*?)<\/li>/gi),
    ...collectMatches(withoutNoise, /<a[^>]*>([\s\S]*?)<\/a>/gi),
    ...collectMatches(withoutNoise, /<button[^>]*>([\s\S]*?)<\/button>/gi),
    ...collectMatches(withoutNoise, /<(?:section|article|main|header|footer|nav)[^>]*>([\s\S]*?)<\/(?:section|article|main|header|footer|nav)>/gi),
  ];

  const seen = new Set<string>();
  const uniqueParts = parts.filter((part) => {
    const key = part.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const text = uniqueParts.join("\n").slice(0, MAX_TEXT_CHARS).trim();

  if (text.length < 80) {
    throw new Error("Could not extract enough readable landing page content from this URL.");
  }

  return text;
}

export async function fetchLandingPageText(url: URL) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "text/html,application/xhtml+xml",
        "User-Agent": "AI-Labs-Landing-Analyzer/1.0",
      },
    });

    if (!response.ok) {
      throw new Error(`URL returned ${response.status}.`);
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml+xml")) {
      throw new Error("URL did not return an HTML landing page.");
    }

    return extractLandingPageText(await response.text());
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("Landing page fetch timed out.");
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
