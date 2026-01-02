import type { MetadataInput, SeoRobots } from "@/types";

export function mergeSeo(base: MetadataInput, override?: MetadataInput): MetadataInput {
  if (!override) return base;
  return {
    ...base,
    ...override,
    robots: {
      ...base.robots,
      ...override.robots,
    },
    og: {
      ...base.og,
      ...override.og,
    },
    twitter: {
      ...base.twitter,
      ...override.twitter,
    },
    meta: [...(base.meta ?? []), ...(override.meta ?? [])],
  };
}

export function robotsToString(robots?: SeoRobots): string | undefined {
  if (!robots) return undefined;

  const pairs: Array<[keyof SeoRobots, string]> = [
    ["index", "index"],
    ["follow", "follow"],
    ["noarchive", "noarchive"],
    ["nosnippet", "nosnippet"],
    ["noimageindex", "noimageindex"],
    ["nocache", "nocache"],
  ];

  const tokens: string[] = [];
  for (const [key, token] of pairs) {
    const value = robots[key];
    if (value === undefined) continue;
    if (value) tokens.push(token);
    else if (key === "index") tokens.push("noindex");
    else if (key === "follow") tokens.push("nofollow");
  }

  return tokens.length ? tokens.join(", ") : undefined;
}

/**
 * Stable stringify for deep-compare keys (sorts object keys).
 * This prevents "Maximum update depth exceeded" when callers pass new object literals on each render.
 */
export function stableStringify(value: unknown): string {
  const seen = new WeakSet<object>();

  const walk = (v: unknown): unknown => {
    if (v === null) return null;
    const t = typeof v;
    if (t === "string" || t === "number" || t === "boolean") return v;
    if (t === "bigint") return v?.toString();
    if (t === "undefined") return undefined;
    if (t === "function" || t === "symbol") return undefined;

    if (Array.isArray(v)) return v.map((item) => walk(item) ?? null);
    if (v instanceof Date) return v.toISOString();

    if (t === "object") {
      const obj = v as Record<string, unknown>;
      if (seen.has(obj)) return "__cycle__";
      seen.add(obj);

      const out: Record<string, unknown> = {};
      for (const key of Object.keys(obj).sort()) {
        const next = walk(obj[key]);
        if (next !== undefined) out[key] = next;
      }
      return out;
    }

    return v;
  };

  return JSON.stringify(walk(value));
}

export function resolveBaseUrl(explicitBaseUrl?: string): string | undefined {
  if (explicitBaseUrl) return explicitBaseUrl.replace(/\/+$/, "");
  if (typeof window === "undefined") return undefined;
  return window.location.origin;
}

export function buildCanonicalUrl(opts: {
  baseUrl?: string;
  canonicalUrl?: string;
  canonicalPath?: string;
  pathname: string;
}): string | undefined {
  const { canonicalUrl, canonicalPath, pathname } = opts;
  if (canonicalUrl) return canonicalUrl;

  const baseUrl = resolveBaseUrl(opts.baseUrl);
  if (!baseUrl) return undefined;

  const path = canonicalPath ?? pathname;
  return new URL(path, baseUrl).toString();
}
