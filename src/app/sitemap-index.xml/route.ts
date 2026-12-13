import { getCategories, getPublishedByCategory, getTodayIso } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET() {
  const nowIso = getTodayIso();
  const cats = getCategories();

  let latestGlobal = "2026-12-12";
  const categoryEntries: { loc: string; lastmod: string }[] = [];

  for (const c of cats) {
    const published = getPublishedByCategory(c.slug);
    if (published.length > 0) {
      const latest = published.reduce((max, a) => {
        const d = a.seoStatus === "vault" ? a.releaseAt : a.dateModified;
        return d > max ? d : max;
      }, "2026-12-12");
      if (latest > latestGlobal) latestGlobal = latest;
      categoryEntries.push({ loc: `${SITE_URL}/sitemaps/${c.slug}.xml`, lastmod: latest });
    }
  }

  const entries: { loc: string; lastmod: string }[] = [
    { loc: `${SITE_URL}/sitemaps/pages.xml`, lastmod: latestGlobal || nowIso },
    ...categoryEntries,
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <sitemap>
    <loc>${e.loc}</loc>
    <lastmod>${e.lastmod}</lastmod>
  </sitemap>`
  )
  .join("\n")}
</sitemapindex>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
