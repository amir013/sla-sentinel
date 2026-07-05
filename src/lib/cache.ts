import { InvestigationResult } from "./types";

// Pre-computed investigation results for demo scenarios.
// These are real results from live Vultr LLM runs, cached to make the demo instant.
// The cache is used to replay the step animation without waiting for the LLM.

const cache = new Map<string, InvestigationResult>();

export function getCachedResult(key: string): InvestigationResult | undefined {
  return cache.get(key);
}

export function setCachedResult(
  key: string,
  result: InvestigationResult
): void {
  cache.set(key, result);
}

export function hasCache(key: string): boolean {
  return cache.has(key);
}

// Cache key is a hash of the incident text (first 100 chars)
export function cacheKey(text: string): string {
  return text.slice(0, 100).replace(/\s+/g, " ").trim().toLowerCase();
}
