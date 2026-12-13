import { getPublishedArticles } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function GET() {
  const published = getPublishedArticles();
  const payload = published.map((a) => ({
    t: a.seoTitle || a.title,
    p: a.path,
    c: a.category,
    y: a.type,
  }));

  return Response.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
