import { AMAZON_TAG_ES, type AmazonStoreRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const MEMORY_CACHE_TTL_MS = 10 * 60 * 1000;

export interface AmazonLiveProduct {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonProductVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleResponse {
  ok: boolean;
  live: boolean;
  country: AmazonStoreRegion;
  partner_tag: string;
  reason?: string;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonProductVariation[];
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: AmazonStoreRegion;
  partnerTag?: string;
}

export interface AmazonSearchResponse {
  ok: boolean;
  live: boolean;
  results: AmazonLiveProduct[];
  reason?: string;
}

export interface AmazonVariationsResponse {
  ok: boolean;
  live: boolean;
  asin: string;
  dimensions: string[];
  variations: AmazonProductVariation[];
  reason?: string;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const responseCache = new Map<string, CacheEntry<unknown>>();
const inflightRequests = new Map<string, Promise<unknown>>();

export function isValidAsin(asin?: string | null): boolean {
  if (!asin) return false;
  return ASIN_RE.test(asin.trim().toUpperCase());
}

export function formatAmazonFetchedAt(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return null;
  }
}

async function cachedPost<T>(
  cacheKey: string,
  payload: Record<string, unknown>,
  fallback: T,
  timeoutMs = 7000
): Promise<T> {
  const now = Date.now();
  const hit = responseCache.get(cacheKey);
  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }

  const inflight = inflightRequests.get(cacheKey);
  if (inflight) {
    return inflight as Promise<T>;
  }

  const promise = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!res.ok) {
        return fallback;
      }
      const data = (await res.json()) as T;
      responseCache.set(cacheKey, {
        value: data,
        expiresAt: Date.now() + MEMORY_CACHE_TTL_MS,
      });
      return data;
    } catch {
      return fallback;
    } finally {
      clearTimeout(timer);
      inflightRequests.delete(cacheKey);
    }
  })();

  inflightRequests.set(cacheKey, promise);
  return promise;
}

export async function fetchAmazonBundle(
  req: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  const country: AmazonStoreRegion = req.country === "US" ? "US" : "ES";
  const partnerTag = req.partnerTag || AMAZON_TAG_ES;

  const cleanAsins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  )
    .sort()
    .slice(0, 10);

  const cleanQueries = Array.from(
    new Set(
      (req.searchQueries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  ).slice(0, 6);

  const cleanVarAsin =
    req.variationAsin && isValidAsin(req.variationAsin)
      ? req.variationAsin.trim().toUpperCase()
      : "";

  const fallback: AmazonBundleResponse = {
    ok: false,
    live: false,
    country,
    partner_tag: partnerTag,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };

  if (cleanAsins.length === 0 && cleanQueries.length === 0 && !cleanVarAsin) {
    return fallback;
  }

  const cacheKey = `bundle:${country}:${partnerTag}:${cleanAsins.join(",")}|${cleanQueries.join("||")}|${cleanVarAsin}`;

  return cachedPost<AmazonBundleResponse>(
    cacheKey,
    {
      action: "bundle",
      country,
      partner_tag: partnerTag,
      asins: cleanAsins,
      search_queries: cleanQueries,
      variation_asin: cleanVarAsin || undefined,
    },
    fallback
  );
}

export async function fetchAmazonSearch(
  keywords: string,
  limit = 3,
  country: AmazonStoreRegion = "ES",
  partnerTag: string = AMAZON_TAG_ES
): Promise<AmazonSearchResponse> {
  const cleanKeywords = keywords.trim().slice(0, 140);
  const fallback: AmazonSearchResponse = { ok: false, live: false, results: [] };
  if (!cleanKeywords) return fallback;

  const safeLimit = Math.min(Math.max(limit, 1), 6);
  const cacheKey = `search:${country}:${partnerTag}:${safeLimit}:${cleanKeywords.toLowerCase()}`;

  return cachedPost<AmazonSearchResponse>(
    cacheKey,
    {
      action: "search",
      country,
      partner_tag: partnerTag,
      keywords: cleanKeywords,
      limit: safeLimit,
    },
    fallback
  );
}

export async function fetchAmazonVariations(
  asin: string,
  country: AmazonStoreRegion = "ES",
  partnerTag: string = AMAZON_TAG_ES
): Promise<AmazonVariationsResponse> {
  const cleanAsin = asin.trim().toUpperCase();
  const fallback: AmazonVariationsResponse = {
    ok: false,
    live: false,
    asin: cleanAsin,
    dimensions: [],
    variations: [],
  };
  if (!ASIN_RE.test(cleanAsin)) return fallback;

  const cacheKey = `variations:${country}:${partnerTag}:${cleanAsin}`;

  return cachedPost<AmazonVariationsResponse>(
    cacheKey,
    {
      action: "variations",
      country,
      partner_tag: partnerTag,
      variation_asin: cleanAsin,
    },
    fallback
  );
}
