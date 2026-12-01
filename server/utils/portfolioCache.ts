import crypto from 'crypto';

interface CachedPortfolioEntry {
  data: any;
  etag: string;
  cachedAt: number;
}

const PORTFOLIO_CACHE_TTL_MS = 60_000;

let cachedEntry: CachedPortfolioEntry | null = null;

export function getCachedPortfolio(): CachedPortfolioEntry | null {
  if (!cachedEntry) return null;
  if (Date.now() - cachedEntry.cachedAt > PORTFOLIO_CACHE_TTL_MS) {
    cachedEntry = null;
    return null;
  }
  return cachedEntry;
}

export function setCachedPortfolio(data: any): CachedPortfolioEntry {
  const serialized = JSON.stringify(data);
  const hash = crypto.createHash('sha1').update(serialized).digest('hex').slice(0, 16);
  cachedEntry = {
    data,
    etag: `W/"portfolio-${hash}"`,
    cachedAt: Date.now(),
  };
  return cachedEntry;
}

export function invalidatePortfolioCache(): void {
  cachedEntry = null;
}
