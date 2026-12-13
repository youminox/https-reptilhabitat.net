"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { SITE_NAME } from "@/lib/site";

interface SearchEntry {
  t: string;
  p: string;
  c: string;
  y: "informational" | "transactional";
}

const NAV_LINKS = [
  { href: "/tipos-de-terrarios/", label: "Terrarios" },
  { href: "/equipamiento/", label: "Equipamiento" },
  { href: "/accesorios/", label: "Sustratos y Accesorios" },
  { href: "/resenas/", label: "Comparativas" },
  { href: "/cuidados/", label: "Cuidados" },
  { href: "/nutricion/", label: "Nutrición" },
];

const QUICK_SUGGESTIONS = [
  "Gecko leopardo",
  "Dragón barbudo",
  "Camaleón",
  "Termostato",
  "UVB T5",
  "Sustrato",
  "Serpiente",
];

function normalize(str: string) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function Header({ variant = "light" }: { variant?: "dark" | "light" }) {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dark = variant === "dark";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    setTimeout(() => inputRef.current?.focus(), 40);
    if (index !== null || loading) return;
    setLoading(true);
    fetch("/api/search-index")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: SearchEntry[]) => {
        setIndex(Array.isArray(data) ? data : []);
      })
      .catch(() => setIndex([]))
      .finally(() => setLoading(false));
  }, [searchOpen, index, loading]);

  const results = useMemo(() => {
    if (!index || !query.trim()) return [];
    const tokens = normalize(query.trim()).split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return [];
    const scored: { item: SearchEntry; score: number }[] = [];
    for (const item of index) {
      const hay = normalize(`${item.t} ${item.c.replace(/-/g, " ")} ${item.p}`);
      if (tokens.every((tk) => hay.includes(tk))) {
        const titleNorm = normalize(item.t);
        const score =
          (titleNorm.startsWith(tokens[0]) ? 4 : 0) +
          (tokens.every((tk) => titleNorm.includes(tk)) ? 3 : 1) +
          (item.y === "transactional" ? 0.5 : 0);
        scored.push({ item, score });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 10).map((s) => s.item);
  }, [index, query]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition ${
          dark
            ? "border-white/10 bg-[#071611]/85 text-white backdrop-blur-md"
            : "border-[var(--line)] bg-white/95 text-[var(--rh-ink)] backdrop-blur-md"
        }`}
      >
        <div className="wrap flex h-[68px] items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#15803d] to-[#84cc16] text-[#071611] shadow-sm">
              🦎
            </span>
            <span>
              {SITE_NAME}
              <span className="text-[#84cc16]">.net</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-semibold lg:flex" aria-label="Navegación principal">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`transition ${
                  dark ? "text-white/85 hover:text-[#bef264]" : "text-[var(--rh-ink)]/85 hover:text-[#15803d]"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar guías y especies"
              className={`inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-xs font-bold transition ${
                dark
                  ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
                  : "border-[var(--line)] bg-[#f4faf6] text-[#0e241d] hover:border-[#15803d]"
              }`}
            >
              <span aria-hidden>🔍</span>
              <span className="hidden sm:inline">Buscar</span>
              <kbd
                className={`hidden rounded px-1.5 py-0.5 text-[10px] font-semibold md:inline ${
                  dark ? "bg-white/15 text-white/80" : "bg-white text-[var(--muted)]"
                }`}
              >
                ⌘K
              </kbd>
            </button>

            <Link
              href="/resenas/"
              className="hidden rounded-full bg-gradient-to-r from-[#bef264] to-[#84cc16] px-4 py-2 font-display text-xs font-extrabold text-[#162b05] shadow-xs transition hover:brightness-105 sm:inline-flex"
            >
              Top Equipamiento →
            </Link>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Abrir menú"
              aria-expanded={open}
              className={`grid h-10 w-10 place-items-center rounded-xl border lg:hidden ${
                dark ? "border-white/20 text-white" : "border-[var(--line)] text-[var(--rh-ink)]"
              }`}
            >
              {open ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {open && (
          <div
            className={`border-t px-5 py-4 lg:hidden ${
              dark ? "border-white/10 bg-[#071611] text-white" : "border-[var(--line)] bg-white text-[var(--rh-ink)]"
            }`}
          >
            <nav className="grid gap-3 text-sm font-semibold">
              {NAV_LINKS.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-1">
                  {l.label}
                </Link>
              ))}
              <Link href="/disenos/" onClick={() => setOpen(false)} className="py-1">
                Diseños y Bioactivos
              </Link>
              <Link href="/salud/" onClick={() => setOpen(false)} className="py-1">
                Salud y Prevención
              </Link>
              <Link href="/sobre-nosotros/" onClick={() => setOpen(false)} className="py-1 text-[#15803d]">
                Sobre Nosotros y Metodología
              </Link>
            </nav>
          </div>
        )}
      </header>

      {searchOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-[#071611]/70 px-4 pt-20 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Buscador de guías ReptilHabitat"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[var(--line)] px-5 py-4">
              <span className="text-lg" aria-hidden>
                🔍
              </span>
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Busca por especie, terrario, UVB, termostato o sustrato..."
                className="w-full bg-transparent text-base font-medium text-[#0e241d] outline-none placeholder:text-[var(--muted)]"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-lg border border-[var(--line)] px-2.5 py-1 text-xs font-bold text-[var(--muted)] hover:text-[#0e241d]"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-5">
              {!query.trim() ? (
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                    Búsquedas frecuentes
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {QUICK_SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setQuery(s)}
                        className="rounded-full border border-[var(--line)] bg-[#f4faf6] px-3.5 py-1.5 text-xs font-bold text-[#0e241d] transition hover:border-[#15803d] hover:text-[#15803d]"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : loading ? (
                <p className="py-6 text-center text-sm text-[var(--muted)]">Cargando catálogo de guías…</p>
              ) : results.length === 0 ? (
                <p className="py-6 text-center text-sm text-[var(--muted)]">
                  No encontramos coincidencias exactas para &ldquo;{query}&rdquo;. Prueba con otra especie o equipo.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--line)]">
                  {results.map((r) => (
                    <li key={r.p}>
                      <Link
                        href={r.p}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center justify-between gap-4 py-3 transition hover:text-[#15803d]"
                      >
                        <div>
                          <p className="font-display text-sm font-bold text-[#0e241d]">{r.t}</p>
                          <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                            {r.c.replace(/-/g, " ")} · {r.y === "transactional" ? "Comparativa" : "Guía técnica"}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-extrabold text-[#15803d]">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
