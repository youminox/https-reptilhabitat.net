import { ImageResponse } from "next/og";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawTitle = (searchParams.get("title") || "Guía Técnica de Terrarios y Reptiles").trim();
  const rawCat = (searchParams.get("cat") || "ReptilHabitat").trim();

  const title = rawTitle.length > 90 ? `${rawTitle.slice(0, 87).replace(/\s+\S*$/, "")}…` : rawTitle;
  const cat = rawCat.replace(/-/g, " ").toUpperCase().slice(0, 36);
  const titleSize = title.length > 58 ? 46 : 56;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 72px",
          background: "linear-gradient(135deg, #071611 0%, #0d2b1f 55%, #174c31 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "14px",
                background: "linear-gradient(135deg, #15803d, #84cc16)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "22px",
                fontWeight: 800,
                color: "#071611",
              }}
            >
              RH
            </div>
            <div style={{ display: "flex", fontSize: "28px", fontWeight: 800 }}>
              <span>ReptilHabitat</span>
              <span style={{ color: "#bef264" }}>.net</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              padding: "8px 18px",
              borderRadius: "999px",
              background: "rgba(190, 242, 100, 0.15)",
              border: "1px solid rgba(190, 242, 100, 0.35)",
              color: "#bef264",
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            {cat}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "1020px" }}>
          <div
            style={{
              display: "flex",
              fontSize: `${titleSize}px`,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.025em",
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", fontSize: "24px", color: "rgba(255,255,255,0.75)" }}>
            Parámetros verificados de temperatura, humedad, UVB T5 y equipamiento seguro.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: "22px",
            fontSize: "19px",
            color: "rgba(255,255,255,0.7)",
          }}
        >
          <div style={{ display: "flex" }}>Guía Editorial Herpetológica · Español</div>
          <div style={{ display: "flex", color: "#bef264", fontWeight: 700 }}>reptilhabitat.net</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      },
    }
  );
}
