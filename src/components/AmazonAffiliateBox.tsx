"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  type AmazonStoreRegion,
  buildAmazonUrl,
  detectUserAmazonRegion,
  inferCategoryType,
} from "@/lib/amazon";
import {
  type AmazonBundleResponse,
  type AmazonLiveProduct,
  type AmazonProductVariation,
  fetchAmazonBundle,
  fetchAmazonSearch,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
  isValidAsin,
} from "@/lib/amazon-creators-client";

export interface AffiliateCardItem {
  name: string;
  badge?: string;
  query: string;
  queryES?: string;
  queryUS?: string;
  asinES?: string;
  asinUS?: string;
  idealFor?: string;
  summary?: string;
  specs?: Record<string, string>;
  pros?: string[];
  cons?: string[];
  image?: string;
}

interface AmazonAffiliateBoxProps {
  variant: "inline" | "showcase" | "sidebar" | "verdict" | "vs";
  sectionTitle?: string;
  sectionSubtitle?: string;
  products: AffiliateCardItem[];
}

function ProductIcon({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const kind = inferCategoryType(name);
  const emoji =
    kind === "uvb"
      ? "☀️"
      : kind === "heating"
        ? "🌡️"
        : kind === "humidity"
          ? "💧"
          : kind === "substrate"
            ? "🌿"
            : kind === "nutrition"
              ? "🦗"
              : "🦎";
  const boxClass =
    size === "lg"
      ? "h-24 w-24 text-3xl"
      : size === "sm"
        ? "h-10 w-10 text-lg"
        : "h-12 w-12 text-xl";

  return (
    <div
      className={`grid shrink-0 place-items-center rounded-xl border border-emerald-300/60 bg-emerald-500/15 ${boxClass}`}
    >
      <span aria-hidden>{emoji}</span>
    </div>
  );
}

function ProductImageFrame({
  src,
  alt,
  name,
  size = "md",
}: {
  src?: string | null;
  alt: string;
  name: string;
  size?: "sm" | "md" | "lg";
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return <ProductIcon name={name} size={size === "lg" ? "md" : size} />;
  }

  const frameClass =
    size === "lg"
      ? "h-36 w-full rounded-xl border border-emerald-100 bg-white p-3"
      : size === "sm"
        ? "h-12 w-12 shrink-0 rounded-lg border border-emerald-100 bg-white p-1"
        : "h-20 w-20 shrink-0 rounded-xl border border-emerald-200/80 bg-white p-1.5 shadow-2xs";

  return (
    <div className={`flex items-center justify-center overflow-hidden ${frameClass}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="max-h-full max-w-full object-contain"
      />
    </div>
  );
}

function getEffectiveQueryES(item: AffiliateCardItem): string {
  return (item.queryES || item.query || item.name || "").trim();
}

function resolveProductLive(
  item: AffiliateCardItem,
  bundle: AmazonBundleResponse | null,
  fallbackAlts: Record<string, AmazonLiveProduct[]>
): {
  liveItem: AmazonLiveProduct | null;
  alternatives: AmazonLiveProduct[];
} {
  if (!bundle || !bundle.live) {
    return { liveItem: null, alternatives: [] };
  }

  const asinKey = item.asinES?.trim().toUpperCase();
  const q = getEffectiveQueryES(item);
  const searchList = bundle.searches?.[q] || [];

  if (asinKey && bundle.items?.[asinKey]) {
    const exact = bundle.items[asinKey];
    const pool = [...searchList, ...(fallbackAlts[q] || [])];
    const alternatives = pool
      .filter((alt) => alt.asin !== exact.asin && alt.in_stock && !alt.is_out_of_stock)
      .slice(0, 2);
    return { liveItem: exact, alternatives };
  }

  if (searchList.length > 0) {
    const best = searchList.find((x) => x.in_stock && !x.is_out_of_stock) || searchList[0];
    const alternatives = searchList
      .filter((alt) => alt.asin !== best.asin && alt.in_stock && !alt.is_out_of_stock)
      .slice(0, 2);
    return { liveItem: best, alternatives };
  }

  return { liveItem: null, alternatives: [] };
}

function ensureTagOnUrl(rawUrl: string | null | undefined, fallbackUrl: string, tag: string): string {
  if (!rawUrl) return fallbackUrl;
  try {
    const u = new URL(rawUrl);
    if (!u.searchParams.get("tag")) {
      u.searchParams.set("tag", tag);
    }
    return u.toString();
  } catch {
    return fallbackUrl;
  }
}

export default function AmazonAffiliateBox({
  variant,
  sectionTitle = "Equipamiento recomendado en Amazon",
  sectionSubtitle = "Selección verificada según parámetros herpetológicos reales. Cambia de tienda entre España y EE. UU. cuando quieras.",
  products,
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResponse | null>(null);
  const [extraAlts, setExtraAlts] = useState<Record<string, AmazonLiveProduct[]>>({});
  const [extraVariations, setExtraVariations] = useState<{
    asin: string;
    dimensions: string[];
    variations: AmazonProductVariation[];
  } | null>(null);
  const [selectedVariationByIndex, setSelectedVariationByIndex] = useState<
    Record<number, AmazonProductVariation>
  >({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const visibleProducts = useMemo(() => {
    if (!products || products.length === 0) return [];
    if (variant === "inline") return products.slice(0, 1);
    if (variant === "sidebar") return products.slice(0, 3);
    return products.slice(0, 6);
  }, [products, variant]);

  const requestSpec = useMemo(() => {
    const asins: string[] = [];
    const searchQueries: string[] = [];
    for (const p of visibleProducts) {
      if (isValidAsin(p.asinES)) {
        asins.push(p.asinES!.trim().toUpperCase());
      } else {
        const q = getEffectiveQueryES(p);
        if (q) searchQueries.push(q);
      }
    }
    const primaryAsin = isValidAsin(visibleProducts[0]?.asinES)
      ? visibleProducts[0].asinES!.trim().toUpperCase()
      : undefined;

    return {
      asins: Array.from(new Set(asins)).slice(0, 10),
      searchQueries: Array.from(new Set(searchQueries)).slice(0, 6),
      variationAsin: primaryAsin,
      signature: `${asins.join(",")}|${searchQueries.join("||")}|${primaryAsin || ""}`,
    };
  }, [visibleProducts]);

  useEffect(() => {
    if (region !== "ES" || visibleProducts.length === 0) {
      return;
    }

    let cancelled = false;
    fetchAmazonBundle({
      asins: requestSpec.asins,
      searchQueries: requestSpec.searchQueries,
      variationAsin: requestSpec.variationAsin,
      country: "ES",
      partnerTag: AMAZON_TAG_ES,
    }).then((res) => {
      if (cancelled) return;
      setBundle(res);

      // Fetch in-stock alternatives via SearchItems if any GetItems ASIN is out of stock
      if (res.live) {
        const oosQueries: string[] = [];
        for (const p of visibleProducts) {
          const asinKey = p.asinES?.trim().toUpperCase();
          if (asinKey && res.items?.[asinKey]?.is_out_of_stock) {
            const q = getEffectiveQueryES(p);
            if (q && !res.searches?.[q]) {
              oosQueries.push(q);
            }
          }
        }
        for (const q of Array.from(new Set(oosQueries)).slice(0, 2)) {
          fetchAmazonSearch(q, 3, "ES", AMAZON_TAG_ES).then((sRes) => {
            if (cancelled || !sRes.live || sRes.results.length === 0) return;
            setExtraAlts((prev) => ({ ...prev, [q]: sRes.results }));
          });
        }

        // If primary product didn't have a manual ASIN, check variations for its resolved ASIN
        if (
          variant !== "sidebar" &&
          !requestSpec.variationAsin &&
          (!res.variations || res.variations.length === 0) &&
          visibleProducts[0]
        ) {
          const q0 = getEffectiveQueryES(visibleProducts[0]);
          const firstResolved = res.searches?.[q0]?.[0];
          if (firstResolved?.asin && isValidAsin(firstResolved.asin)) {
            fetchAmazonVariations(firstResolved.asin, "ES", AMAZON_TAG_ES).then((vRes) => {
              if (cancelled || !vRes.live || vRes.variations.length <= 1) return;
              setExtraVariations({
                asin: firstResolved.asin,
                dimensions: vRes.dimensions,
                variations: vRes.variations,
              });
            });
          }
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, requestSpec.signature, variant, visibleProducts.length]);

  if (!products || products.length === 0) return null;

  const isES = region === "ES";
  const storeName = isES ? "Amazon.es" : "Amazon.com";
  const activeTag = isES ? AMAZON_TAG_ES : AMAZON_TAG_US;
  const activeBundle = isES ? bundle : null;

  const primaryVariations: AmazonProductVariation[] = useMemo(() => {
    if (!isES) return [];
    if (activeBundle?.variations && activeBundle.variations.length > 1) {
      return activeBundle.variations;
    }
    if (extraVariations && extraVariations.variations.length > 1) {
      return extraVariations.variations;
    }
    return [];
  }, [isES, activeBundle, extraVariations]);

  const primaryDimensions: string[] = useMemo(() => {
    if (!isES) return [];
    if (activeBundle?.dimensions && activeBundle.dimensions.length > 0) {
      return activeBundle.dimensions;
    }
    return extraVariations?.dimensions || [];
  }, [isES, activeBundle, extraVariations]);

  const latestFetchedAt = useMemo(() => {
    if (!isES || !activeBundle?.live) return null;
    const dates: string[] = [];
    Object.values(activeBundle.items || {}).forEach((it) => {
      if (it?.fetched_at) dates.push(it.fetched_at);
    });
    Object.values(activeBundle.searches || {}).forEach((arr) => {
      arr?.forEach((it) => {
        if (it?.fetched_at) dates.push(it.fetched_at);
      });
    });
    if (dates.length === 0) return null;
    dates.sort();
    return formatAmazonFetchedAt(dates[dates.length - 1]);
  }, [isES, activeBundle]);

  const getDisplayState = (product: AffiliateCardItem, index: number) => {
    const fallbackUrl = buildAmazonUrl(product, region);
    const { liveItem, alternatives } = isES
      ? resolveProductLive(product, activeBundle, extraAlts)
      : { liveItem: null, alternatives: [] };

    const selectedVar = isES ? selectedVariationByIndex[index] || null : null;
    const isLiveES = Boolean(isES && activeBundle?.live && (selectedVar || liveItem));

    const imageSrc =
      selectedVar?.image_url ||
      liveItem?.image_large_url ||
      liveItem?.image_medium_url ||
      product.image ||
      null;

    const priceDisplay = isLiveES
      ? selectedVar?.price_display || liveItem?.price_display || null
      : null;

    const listPriceDisplay = isLiveES
      ? selectedVar?.list_price_display || liveItem?.list_price_display || null
      : null;

    const savingsPercentage = isLiveES
      ? selectedVar?.savings_percentage ?? liveItem?.savings_percentage ?? null
      : null;

    const isOutOfStock = isLiveES
      ? Boolean(selectedVar ? selectedVar.is_out_of_stock : liveItem?.is_out_of_stock)
      : false;

    const inStock = isLiveES
      ? Boolean(selectedVar ? selectedVar.in_stock : liveItem?.in_stock) && !isOutOfStock
      : false;

    const url = isLiveES
      ? ensureTagOnUrl(
          selectedVar?.detail_page_url || liveItem?.detail_page_url,
          fallbackUrl,
          AMAZON_TAG_ES
        )
      : fallbackUrl;

    return {
      isLiveES,
      imageSrc,
      priceDisplay,
      listPriceDisplay:
        listPriceDisplay && listPriceDisplay !== priceDisplay ? listPriceDisplay : null,
      savingsPercentage:
        savingsPercentage && savingsPercentage > 0 ? Math.round(savingsPercentage) : null,
      inStock,
      isOutOfStock,
      alternatives,
      url,
      selectedVar,
    };
  };

  const renderPriceBlock = (
    state: ReturnType<typeof getDisplayState>,
    compact = false
  ) => {
    if (!isES || !state.isLiveES) return null;

    if (state.isOutOfStock) {
      return (
        <div className={compact ? "mt-2" : "mt-3"}>
          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-extrabold text-amber-900">
            ⚠️ Temporalmente sin stock
          </span>
          {state.alternatives.length > 0 && (
            <div className="mt-2 rounded-xl border border-amber-200/80 bg-amber-50/60 p-2.5 text-[11px]">
              <p className="font-bold text-amber-950">Alternativas disponibles en stock:</p>
              <div className="mt-1.5 space-y-1">
                {state.alternatives.map((alt) => (
                  <a
                    key={alt.asin}
                    href={ensureTagOnUrl(
                      alt.detail_page_url,
                      `https://www.amazon.es/dp/${alt.asin}?tag=${AMAZON_TAG_ES}`,
                      AMAZON_TAG_ES
                    )}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-lg bg-white px-2 py-1 text-[#0e241d] transition hover:bg-emerald-50"
                  >
                    <span className="line-clamp-1 font-semibold">
                      {alt.title || `Alternativa ${alt.asin}`}
                    </span>
                    <span className="shrink-0 font-extrabold text-[#15803d]">
                      {alt.price_display || "Ver →"}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    if (!state.priceDisplay) return null;

    return (
      <div className={`${compact ? "mt-2" : "mt-3"} flex flex-wrap items-center gap-2`}>
        <span
          className={`font-display font-extrabold text-[#0e241d] ${
            compact ? "text-base" : "text-xl"
          }`}
        >
          {state.priceDisplay}
        </span>
        {state.listPriceDisplay && (
          <span className="text-xs font-medium text-[#6b7f76] line-through">
            {state.listPriceDisplay}
          </span>
        )}
        {state.savingsPercentage && (
          <span className="rounded-md bg-[#15803d] px-1.5 py-0.5 text-[11px] font-extrabold text-white">
            -{state.savingsPercentage}%
          </span>
        )}
        {state.inStock && (
          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-[#0f5f2e]">
            ✓ En stock
          </span>
        )}
      </div>
    );
  };

  const renderVariationsSelector = (index: number) => {
    if (!isES || index !== 0 || primaryVariations.length <= 1) return null;
    const selected = selectedVariationByIndex[index];
    const dimLabel = primaryDimensions[0] || "Versión / Tamaño";

    return (
      <div className="mt-3 rounded-xl border border-emerald-200/80 bg-[#f6fcf8] p-2.5">
        <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#0f5f2e]">
          {dimLabel} disponible en Amazon.es:
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {primaryVariations.slice(0, 6).map((v) => {
            const isSelected = selected?.asin === v.asin;
            return (
              <button
                key={v.asin}
                type="button"
                onClick={() =>
                  setSelectedVariationByIndex((prev) => ({
                    ...prev,
                    [index]: v,
                  }))
                }
                className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                  isSelected
                    ? "border-[#15803d] bg-[#15803d] text-white"
                    : "border-emerald-200 bg-white text-[#0e241d] hover:border-[#15803d]"
                }`}
              >
                <span>{v.label}</span>
                {v.price_display && (
                  <span className={`ml-1 ${isSelected ? "text-[#bef264]" : "text-[#15803d]"}`}>
                    · {v.price_display}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // INLINE variant
  if (variant === "inline") {
    const primary = visibleProducts[0];
    const state = getDisplayState(primary, 0);
    return (
      <aside
        aria-label="Recomendación destacada en Amazon"
        className="my-8 rounded-2xl border-2 border-emerald-500/45 bg-gradient-to-br from-[#f6fcf8] via-[#eef7f1] to-[#e9f5ee] p-5 shadow-sm sm:p-6"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-950">
            {primary.badge || "Recomendación Técnica"}
          </span>
          <div className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
            <span>Tienda:</span>
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`cursor-pointer rounded-full px-1.5 py-0.5 transition ${
                region === "ES" ? "bg-[#84cc16] font-extrabold text-[#162b05]" : "hover:text-emerald-700"
              }`}
            >
              🇪🇸 ES
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`cursor-pointer rounded-full px-1.5 py-0.5 transition ${
                region === "US" ? "bg-[#84cc16] font-extrabold text-[#162b05]" : "hover:text-emerald-700"
              }`}
            >
              🇺🇸 US
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <ProductImageFrame
              src={state.imageSrc}
              alt={primary.name}
              name={primary.name}
              size="md"
            />
            <div className="min-w-0">
              <h3 className="font-display text-base font-extrabold leading-snug text-[#0e241d] sm:text-lg">
                {primary.name}
              </h3>
              {(primary.summary || primary.idealFor) && (
                <p className="mt-1 text-xs leading-relaxed text-[#4b6359] sm:text-sm">
                  {primary.summary || `Ideal para: ${primary.idealFor}`}
                </p>
              )}
              {renderPriceBlock(state, true)}
            </div>
          </div>
          <a
            href={state.url}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="btn btn-lime shrink-0 px-5 py-3 text-xs sm:text-sm"
          >
            <span>Ver en {storeName}</span>
            <span aria-hidden>→</span>
          </a>
        </div>

        {renderVariationsSelector(0)}

        {isES && latestFetchedAt && (
          <p className="mt-3 text-[10px] text-[#4b6359]">
            Precio y disponibilidad de Amazon.es consultados el {latestFetchedAt} (sujetos a cambios). Afiliado oficial ({activeTag}).
          </p>
        )}
      </aside>
    );
  }

  // SIDEBAR variant
  if (variant === "sidebar") {
    return (
      <div className="rounded-2xl border border-[var(--line)] bg-gradient-to-b from-[#f5fbf7] to-white p-5 shadow-xs">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0f5f2e]">
            🛒 En {storeName}
          </span>
          <div className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-white px-2 py-0.5 text-[10px] font-bold text-[#4b6359]">
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`cursor-pointer ${region === "ES" ? "font-extrabold text-[#0f5f2e] underline" : ""}`}
            >
              🇪🇸 ES
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`cursor-pointer ${region === "US" ? "font-extrabold text-[#0f5f2e] underline" : ""}`}
            >
              🇺🇸 US
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {visibleProducts.map((prod, idx) => {
            const state = getDisplayState(prod, idx);
            return (
              <div key={`${prod.name}-${idx}`} className="rounded-xl border border-[var(--line)] bg-white p-3.5">
                {prod.badge && (
                  <span className="inline-block rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-950">
                    {prod.badge}
                  </span>
                )}
                <div className="mt-2 flex items-start gap-2.5">
                  <ProductImageFrame
                    src={state.imageSrc}
                    alt={prod.name}
                    name={prod.name}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold leading-snug text-[#0e241d]">{prod.name}</p>
                    {renderPriceBlock(state, true)}
                  </div>
                </div>
                <a
                  href={state.url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#15803d] px-3 py-2 text-xs font-extrabold text-white transition hover:bg-[#0f5f2e]"
                >
                  <span>Ver precio en {storeName}</span>
                  <span>→</span>
                </a>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-center text-[10px] leading-tight text-[#4b6359]">
          Afiliado oficial Amazon ({activeTag}). Sin coste extra para ti.
          {isES && latestFetchedAt ? ` Datos Amazon.es: ${latestFetchedAt}.` : ""}
        </p>
      </div>
    );
  }

  // SHOWCASE / VERDICT / VS variants (3 to 6 product cards + Cards / Comparison Table toggle)
  return (
    <section
      id="productos-recomendados"
      aria-label="Comparativa de productos recomendados en Amazon"
      className="my-12 rounded-3xl border border-emerald-500/35 bg-gradient-to-br from-[#071611] via-[#0c261d] to-[#1a130b] p-6 text-white shadow-xl sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#84cc16]/20 px-3 py-1 text-xs font-extrabold text-[#bef264]">
            🛒 Selección Verificada ReptilHabitat · {storeName}
          </span>
          <h2 className="mt-2.5 font-display text-xl font-extrabold text-white sm:text-2xl">
            {sectionTitle}
          </h2>
          <p className="mt-1 text-xs text-white/70 sm:text-sm">{sectionSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
          {/* Toggle Tarjetas / Tabla Comparativa */}
          <div className="rounded-xl border border-white/15 bg-white/10 p-1 text-xs">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`cursor-pointer rounded-lg px-2.5 py-1.5 font-bold transition ${
                  viewMode === "cards"
                    ? "bg-white text-[#0e241d]"
                    : "text-white/75 hover:text-white"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`cursor-pointer rounded-lg px-2.5 py-1.5 font-bold transition ${
                  viewMode === "table"
                    ? "bg-white text-[#0e241d]"
                    : "text-white/75 hover:text-white"
                }`}
              >
                Tabla Comparativa
              </button>
            </div>
          </div>

          {/* Selector Tienda ES / US */}
          <div className="rounded-xl border border-white/15 bg-white/10 p-1 text-xs">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setRegion("ES")}
                className={`cursor-pointer rounded-lg px-2.5 py-1.5 font-bold transition ${
                  region === "ES" ? "bg-[#84cc16] text-[#162b05]" : "text-white/75 hover:text-white"
                }`}
              >
                🇪🇸 Amazon.es
              </button>
              <button
                type="button"
                onClick={() => setRegion("US")}
                className={`cursor-pointer rounded-lg px-2.5 py-1.5 font-bold transition ${
                  region === "US" ? "bg-[#84cc16] text-[#162b05]" : "text-white/75 hover:text-white"
                }`}
              >
                🇺🇸 Amazon.com
              </button>
            </div>
          </div>
        </div>
      </div>

      {viewMode === "table" ? (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-white/15 bg-white text-[#0e241d]">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-[#eef7f1] font-display text-[#0e241d]">
                <th className="px-4 py-3 font-extrabold">Producto</th>
                <th className="px-4 py-3 font-extrabold">Ideal para / Clave</th>
                {isES && <th className="px-4 py-3 font-extrabold">Precio {storeName}</th>}
                {isES && <th className="px-4 py-3 font-extrabold">Disponibilidad</th>}
                <th className="px-4 py-3 text-right font-extrabold">Enlace</th>
              </tr>
            </thead>
            <tbody>
              {visibleProducts.map((product, index) => {
                const state = getDisplayState(product, index);
                return (
                  <tr
                    key={`${product.name}-${index}`}
                    className="border-t border-emerald-100/80 transition hover:bg-[#f6fcf8]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <ProductImageFrame
                          src={state.imageSrc}
                          alt={product.name}
                          name={product.name}
                          size="sm"
                        />
                        <div className="min-w-0">
                          {product.badge && (
                            <span className="inline-block rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-950">
                              {product.badge}
                            </span>
                          )}
                          <p className="mt-0.5 font-display font-extrabold text-[#0e241d]">
                            {product.name}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[260px] px-4 py-3 text-xs text-[#4b6359]">
                      {product.idealFor || product.summary || product.pros?.[0] || "Equipamiento verificado"}
                    </td>
                    {isES && (
                      <td className="whitespace-nowrap px-4 py-3">
                        {state.isLiveES && state.priceDisplay && !state.isOutOfStock ? (
                          <div>
                            <span className="font-display text-sm font-extrabold text-[#0e241d]">
                              {state.priceDisplay}
                            </span>
                            {state.listPriceDisplay && (
                              <span className="ml-1.5 text-[11px] text-[#6b7f76] line-through">
                                {state.listPriceDisplay}
                              </span>
                            )}
                            {state.savingsPercentage && (
                              <span className="ml-1.5 rounded bg-[#15803d] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                -{state.savingsPercentage}%
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-[#6b7f76]">Consultar en Amazon</span>
                        )}
                      </td>
                    )}
                    {isES && (
                      <td className="whitespace-nowrap px-4 py-3">
                        {state.isLiveES && state.isOutOfStock ? (
                          <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                            Sin stock
                          </span>
                        ) : state.isLiveES && state.inStock ? (
                          <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-[#0f5f2e]">
                            ✓ En stock
                          </span>
                        ) : (
                          <span className="text-xs text-[#6b7f76]">Ver tienda</span>
                        )}
                      </td>
                    )}
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <a
                        href={state.url}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#15803d] px-3 py-2 text-xs font-extrabold text-white transition hover:bg-[#0f5f2e]"
                      >
                        <span>Ver en {storeName}</span>
                        <span aria-hidden>→</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          className={`mt-6 grid gap-5 ${
            visibleProducts.length === 2
              ? "md:grid-cols-2"
              : visibleProducts.length >= 4
                ? "md:grid-cols-2"
                : "md:grid-cols-3"
          }`}
        >
          {visibleProducts.map((product, index) => {
            const state = getDisplayState(product, index);
            const featured = index === 0;
            return (
              <div
                key={`${product.name}-${index}`}
                className={`flex flex-col justify-between rounded-2xl p-5 ${
                  featured
                    ? "border-2 border-[#84cc16] bg-gradient-to-b from-[#f6fcf8] to-white text-[#0e241d]"
                    : "border border-white/15 bg-white/95 text-[#0e241d]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        featured ? "bg-[#84cc16] text-[#162b05]" : "bg-emerald-100 text-emerald-950"
                      }`}
                    >
                      {product.badge || `#${index + 1} Recomendado`}
                    </span>
                    {isES && state.isLiveES && state.savingsPercentage && !state.isOutOfStock && (
                      <span className="rounded-full bg-[#15803d] px-2 py-0.5 text-[11px] font-extrabold text-white">
                        -{state.savingsPercentage}%
                      </span>
                    )}
                  </div>

                  {state.imageSrc ? (
                    <div className="mt-3">
                      <ProductImageFrame
                        src={state.imageSrc}
                        alt={product.name}
                        name={product.name}
                        size="lg"
                      />
                      <h3 className="mt-3 font-display text-base font-extrabold leading-snug text-[#0e241d]">
                        {product.name}
                      </h3>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-start gap-3">
                      <ProductIcon name={product.name} />
                      <h3 className="font-display text-base font-extrabold leading-snug text-[#0e241d]">
                        {product.name}
                      </h3>
                    </div>
                  )}

                  {renderPriceBlock(state)}

                  {renderVariationsSelector(index)}

                  {(product.summary || product.idealFor) && (
                    <p className="mt-2.5 text-xs leading-relaxed text-[#4b6359]">
                      {product.summary || `Ideal para: ${product.idealFor}`}
                    </p>
                  )}

                  {product.specs && Object.keys(product.specs).length > 0 && (
                    <dl className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#eef7f1] p-2.5 text-[11px]">
                      {Object.entries(product.specs)
                        .slice(0, 4)
                        .map(([k, v]) => (
                          <div key={k}>
                            <dt className="font-bold text-[#0f5f2e]">{k}</dt>
                            <dd className="text-[#0e241d]">{v}</dd>
                          </div>
                        ))}
                    </dl>
                  )}

                  {product.pros && product.pros.length > 0 && (
                    <ul className="mt-3 space-y-1 border-t border-emerald-100 pt-2.5 text-xs text-[#1c332b]">
                      {product.pros.slice(0, 3).map((p) => (
                        <li key={p} className="flex items-start gap-1.5">
                          <span className="font-extrabold text-[#15803d]">✓</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {product.cons && product.cons.length > 0 && (
                    <ul className="mt-1.5 space-y-1 text-xs text-[#6b4436]">
                      {product.cons.slice(0, 2).map((c) => (
                        <li key={c} className="flex items-start gap-1.5">
                          <span className="font-extrabold text-[#c25e36]">✕</span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-4 border-t border-emerald-100 pt-3">
                  <a
                    href={state.url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-extrabold transition sm:text-sm ${
                      featured
                        ? "bg-gradient-to-r from-[#bef264] to-[#84cc16] text-[#162b05] hover:brightness-105"
                        : "bg-[#0e241d] text-white hover:bg-[#15803d]"
                    }`}
                  >
                    <span>Ver precio en {storeName}</span>
                    <span aria-hidden>→</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-5 text-center text-[11px] text-white/60">
        {isES && latestFetchedAt
          ? `Precios y disponibilidad de Amazon.es actualizados el ${latestFetchedAt} (sujetos a cambios en Amazon). `
          : ""}
        * En calidad de Afiliado de Amazon ({activeTag}), ReptilHabitat.net obtiene ingresos por compras adscritas sin coste adicional para ti.
      </p>
    </section>
  );
}
