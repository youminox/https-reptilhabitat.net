import { ImageResponse } from "next/og";

export const alt = "ReptilHabitat.net — Terrarios, UVB, Clima y Cuidados Técnicos para Reptiles";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #071611 0%, #0e2e21 55%, #155132 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              background: "linear-gradient(135deg, #15803d, #84cc16)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 800,
              color: "#071611",
            }}
          >
            RH
          </div>
          <div style={{ display: "flex", fontSize: "30px", fontWeight: 800, letterSpacing: "-0.02em" }}>
            <span>ReptilHabitat</span>
            <span style={{ color: "#bef264" }}>.net</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "980px" }}>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "8px 18px",
              borderRadius: "999px",
              background: "rgba(190, 242, 100, 0.14)",
              border: "1px solid rgba(190, 242, 100, 0.35)",
              color: "#bef264",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            HERPETOLOGÍA APLICADA EN ESPAÑOL
          </div>
          <div style={{ display: "flex", fontSize: "60px", fontWeight: 800, lineHeight: 1.08, letterSpacing: "-0.03em" }}>
            Terrarios, Iluminación UVB, Clima y Cuidados Técnicos
          </div>
          <div style={{ display: "flex", fontSize: "26px", color: "rgba(255,255,255,0.78)", lineHeight: 1.35 }}>
            Parámetros reales por especie, comparativas de equipamiento y guías sin relleno.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "rgba(255,255,255,0.72)",
          }}
        >
          <div style={{ display: "flex" }}>UVB T5 HO · Termostatos PID · Sustratos Seguros</div>
          <div style={{ display: "flex", color: "#bef264", fontWeight: 700 }}>reptilhabitat.net</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
