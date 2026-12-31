"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  CHAT_ANON_KEY,
  CHAT_DEFAULT_WELCOME,
  CHAT_ENDPOINT,
  CHAT_STARTER_OPTIONS,
} from "@/lib/chat-constants";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";

interface RecommendedArticle {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime: string;
  excerpt: string;
}

interface RecommendedProduct {
  id: string;
  asin?: string | null;
  badge?: string;
  title: string;
  subtitle?: string;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  live?: boolean;
  region?: AmazonStoreRegion;
  ctaLabel?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommended?: RecommendedArticle[];
  products?: RecommendedProduct[];
  options?: string[];
}

function renderMarkdownLinks(text: string) {
  const parts = text.split(/(\[[^\]]+\]\(https?:\/\/[^)]+\))/g);
  return parts.map((part, idx) => {
    const m = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (m) {
      return (
        <a
          key={idx}
          href={m[2]}
          className="font-bold text-[#15803d] underline hover:text-[#0f5f2e]"
        >
          {m[1]}
        </a>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function ChatProductCard({
  product,
  fallbackRegion,
}: {
  product: RecommendedProduct;
  fallbackRegion: AmazonStoreRegion;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const effectiveRegion = product.region || fallbackRegion;
  const isESLive = Boolean(effectiveRegion === "ES" && product.live);
  const storeName = effectiveRegion === "ES" ? "Amazon.es" : "Amazon.com";

  return (
    <div className="rounded-xl border border-emerald-200 bg-white p-2.5 shadow-2xs transition hover:border-[#15803d]">
      <div className="flex items-start gap-2.5">
        {product.image_url && !imgFailed ? (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-emerald-100 bg-white p-1">
            <img
              src={product.image_url}
              alt={product.title}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="max-h-full max-w-full object-contain"
            />
          </div>
        ) : (
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-emerald-200/70 bg-emerald-50 text-lg">
            <span aria-hidden>🦎</span>
          </div>
        )}

        <div className="min-w-0 flex-1">
          {product.badge && (
            <span className="inline-block rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-950">
              {product.badge}
            </span>
          )}
          <p className="mt-0.5 line-clamp-2 text-xs font-extrabold leading-snug text-[#0e241d]">
            {product.title}
          </p>

          {isESLive && product.is_out_of_stock ? (
            <span className="mt-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
              ⚠️ Temporalmente sin stock
            </span>
          ) : isESLive && product.price_display ? (
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="font-display text-sm font-extrabold text-[#0e241d]">
                {product.price_display}
              </span>
              {product.list_price_display &&
                product.list_price_display !== product.price_display && (
                  <span className="text-[10px] text-[#6b7f76] line-through">
                    {product.list_price_display}
                  </span>
                )}
              {product.savings_percentage && product.savings_percentage > 0 && (
                <span className="rounded bg-[#15803d] px-1 py-0.5 text-[10px] font-extrabold text-white">
                  -{Math.round(product.savings_percentage)}%
                </span>
              )}
              {product.in_stock && (
                <span className="text-[10px] font-bold text-[#0f5f2e]">✓ En stock</span>
              )}
            </div>
          ) : null}
        </div>
      </div>

      <a
        href={product.url}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#15803d] px-3 py-1.5 text-[11px] font-extrabold text-white transition hover:bg-[#0f5f2e]"
      >
        <span>{product.ctaLabel || `Ver en ${storeName}`}</span>
        <span aria-hidden>→</span>
      </a>
    </div>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("rh-visitor");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: CHAT_DEFAULT_WELCOME,
      options: CHAT_STARTER_OPTIONS,
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const stored = localStorage.getItem("rh_visitor_id");
    if (stored) {
      setVisitorId(stored);
    } else {
      const id = `rh-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem("rh_visitor_id", id);
      setVisitorId(id);
    }
    const handler = () => setOpen(true);
    window.addEventListener("rh-open-chat", handler);
    return () => window.removeEventListener("rh-open-chat", handler);
  }, []);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: CHAT_ANON_KEY,
          Authorization: `Bearer ${CHAT_ANON_KEY}`,
        },
        body: JSON.stringify({
          mode: "chat",
          message: clean,
          region,
          session_id: sessionId,
          visitor_id: visitorId,
          page_url: window.location.href,
          history: nextMessages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (data.session_id) setSessionId(data.session_id);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            data.reply ||
            "No pude procesar la consulta en este momento. Explora nuestras categorías de terrarios y equipamiento.",
          recommended: Array.isArray(data.recommended_articles) ? data.recommended_articles : [],
          products: Array.isArray(data.recommended_products) ? data.recommended_products : [],
          options: Array.isArray(data.suggested_options) ? data.suggested_options : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "Hubo un corte temporal de conexión. Puedes intentarlo de nuevo o explorar las guías de ReptilHabitat.net.",
          options: ["Intentar de nuevo"],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function trackClick(art: RecommendedArticle) {
    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: CHAT_ANON_KEY,
        Authorization: `Bearer ${CHAT_ANON_KEY}`,
      },
      body: JSON.stringify({
        mode: "track_click",
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: art.slug,
        article_title: art.title,
        category: art.category,
        target_url: art.url,
        page_url: window.location.href,
      }),
    }).catch(() => {});
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir Asesor Herpetológico IA"
          className="flex cursor-pointer items-center gap-2.5 rounded-full bg-gradient-to-r from-[#0e241d] via-[#15803d] to-[#0f5f2e] px-5 py-3.5 font-display text-sm font-extrabold text-white shadow-2xl transition hover:scale-[1.03]"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#84cc16] text-base text-[#162b05]">
            🦎
          </span>
          <span>Asesor Reptil IA</span>
        </button>
      ) : (
        <div className="flex h-[560px] w-[min(92vw,400px)] flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-gradient-to-r from-[#071611] to-[#15803d] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#84cc16] text-lg text-[#162b05]">
                🦎
              </span>
              <div>
                <p className="font-display text-sm font-extrabold leading-tight">Asesor ReptilHabitat IA</p>
                <p className="text-[11px] text-white/75">Terrarios · UVB · Clima · Especies</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/15 text-sm hover:bg-white/25"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#f6faf7] p-4">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#15803d] text-white"
                      : "border border-[var(--line)] bg-white text-[#0e241d]"
                  }`}
                >
                  <p className="whitespace-pre-line">{renderMarkdownLinks(m.content)}</p>
                </div>

                {m.products && m.products.length > 0 && (
                  <div className="mt-2 w-full space-y-2">
                    <p className="px-1 text-[10px] font-extrabold uppercase tracking-wider text-[#0f5f2e]">
                      🛒 Equipamiento recomendado ({region === "ES" ? "Amazon.es" : "Amazon.com"})
                    </p>
                    {m.products.slice(0, 3).map((prod, idx) => (
                      <ChatProductCard
                        key={`${prod.id || prod.asin || idx}`}
                        product={prod}
                        fallbackRegion={region}
                      />
                    ))}
                  </div>
                )}

                {m.recommended && m.recommended.length > 0 && (
                  <div className="mt-2 w-full space-y-1.5">
                    {m.recommended.map((art) => (
                      <a
                        key={art.slug}
                        href={art.url}
                        onClick={() => trackClick(art)}
                        className="block rounded-xl border border-emerald-200 bg-white p-2.5 text-xs transition hover:border-[#15803d]"
                      >
                        <p className="font-bold text-[#0e241d]">{art.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#15803d]">
                          {art.categoryName} · {art.readTime} →
                        </p>
                      </a>
                    ))}
                  </div>
                )}

                {m.options && m.options.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => sendMessage(opt)}
                        className="cursor-pointer rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-left text-[11px] font-semibold text-[#0f5f2e] transition hover:bg-[#15803d] hover:text-white"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-[var(--line)] bg-white px-3.5 py-2 text-xs text-[var(--muted)]">
                Analizando parámetros herpetológicos…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-[var(--line)] bg-white p-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu duda sobre terrarios o reptiles..."
              className="flex-1 rounded-xl border border-[var(--line)] px-3 py-2 text-sm text-[#0e241d] outline-none focus:border-[#15803d]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="cursor-pointer rounded-xl bg-[#15803d] px-4 py-2 font-display text-xs font-extrabold text-white transition hover:bg-[#0f5f2e] disabled:opacity-45"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
