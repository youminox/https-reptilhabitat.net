import {
  getCategories,
  getCategory,
  getCategoryPageCount,
  getPublishedByCategory,
  getTodayIso,
} from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ name: string }> }
) {
  const { name } = await context.params;
  const cleanName = name.replace(/\.xml$/i, "");

  let urls: { loc: string; lastmod: string; changefreq: string; priority: string }[] = [];

  if (cleanName === "pages") {
    const today = getTodayIso();
    const cats = getCategories();

    let latestGlobal = today;
    const catLastmods = new Map<string, string>();
    for (const c of cats) {
      const pub = getPublishedByCategory(c.slug);
      const latest = pub.reduce((max, a) => {
        const d = a.seoStatus === "vault" ? a.releaseAt : a.dateModified;
        return d > max ? d : max;
      }, "2026-12-12");
      catLastmods.set(c.slug, pub.length > 0 ? latest : today);
      if (pub.length > 0 && latest > latestGlobal) latestGlobal = latest;
    }

    const staticPages = [
      { path: "/", priority: "1.0", changefreq: "daily", lastmod: latestGlobal },
      { path: "/sobre-nosotros/", priority: "0.6", changefreq: "monthly", lastmod: today },
      { path: "/carlos-eden-lingan-borja/", priority: "0.6", changefreq: "monthly", lastmod: today },
      { path: "/aviso-afiliados-amazon/", priority: "0.4", changefreq: "yearly", lastmod: today },
      { path: "/politica-privacidad/", priority: "0.3", changefreq: "yearly", lastmod: today },
      { path: "/terminos-y-condiciones/", priority: "0.3", changefreq: "yearly", lastmod: today },
      { path: "/politica-de-cookies/", priority: "0.3", changefreq: "yearly", lastmod: today },
      { path: "/aviso-legal/", priority: "0.3", changefreq: "yearly", lastmod: today },
      { path: "/contacto/", priority: "0.5", changefreq: "monthly", lastmod: today },
    ];
    for (const p of staticPages) {
      urls.push({
        loc: `${SITE_URL}${p.path}`,
        lastmod: p.lastmod,
        changefreq: p.changefreq,
        priority: p.priority,
      });
    }
    for (const c of cats) {
      const hubLastmod = catLastmods.get(c.slug) || today;
      urls.push({
        loc: `${SITE_URL}/${c.slug}/`,
        lastmod: hubLastmod,
        changefreq: "weekly",
        priority: "0.8",
      });
      const totalPages = getCategoryPageCount(c.slug);
      for (let p = 2; p <= totalPages; p++) {
        urls.push({
          loc: `${SITE_URL}/${c.slug}/pagina/${p}/`,
          lastmod: hubLastmod,
          changefreq: "weekly",
          priority: "0.6",
        });
      }
    }
  } else {
    const cat = getCategory(cleanName);
    if (!cat) {
      return new Response("Not Found", { status: 404 });
    }
    const published = getPublishedByCategory(cat.slug);
    urls = published.map((a) => ({
      loc: `${SITE_URL}${a.path}`,
      lastmod: a.seoStatus === "vault" ? a.releaseAt : a.dateModified,
      changefreq: "monthly",
      priority: a.type === "transactional" ? "0.8" : "0.7",
    }));
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
