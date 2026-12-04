import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME} — UK stamp duty and buying costs calculator`;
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
          background:
            "radial-gradient(900px 480px at 8% -10%, rgba(15,110,104,0.28), transparent 55%), radial-gradient(700px 420px at 100% 0%, rgba(184,240,0,0.22), transparent 50%), linear-gradient(165deg, #0b1f24 0%, #0f3d3a 55%, #0a524e 100%)",
          color: "#f7fbfc",
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: "-0.02em",
          }}
        >
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 999,
              background: "#b8f000",
            }}
          />
          {SITE_NAME}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              fontSize: 64,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              fontWeight: 700,
              maxWidth: 920,
            }}
          >
            The cash you need on top of the mortgage.
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.35,
              color: "#d5e0e3",
              maxWidth: 780,
              fontFamily: "system-ui, sans-serif",
              fontWeight: 500,
            }}
          >
            SDLT · LBTT · LTT + solicitor, survey and day-one buffers —
            before you celebrate the offer.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "#b8f000",
              color: "#1a2e05",
              fontSize: 22,
              fontWeight: 700,
              padding: "14px 22px",
              borderRadius: 999,
            }}
          >
            Open the calculator →
          </div>
          <div style={{ fontSize: 20, color: "#c5d3d7", fontWeight: 600 }}>
            England · Scotland · Wales
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
