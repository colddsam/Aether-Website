import { ImageResponse } from "next/og";

export const alt =
  "Aether Engine — Modular Rust Game Engine & 3D Workstation on wgpu";
export const size = {
  width: 1200,
  height: 630,
};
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
          backgroundColor: "#0B0E12",
          color: "#E9EEF2",
          padding: "64px 72px",
          border: "2px solid #26313C",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "8px",
                backgroundColor: "#11161C",
                border: "2px solid #79D9E8",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#79D9E8",
                fontSize: "26px",
                fontWeight: 700,
              }}
            >
              A
            </div>
            <span style={{ fontSize: "28px", fontWeight: 700 }}>
              Aether Engine
            </span>
          </div>
          <div
            style={{
              padding: "8px 16px",
              borderRadius: "6px",
              backgroundColor: "#11161C",
              border: "1px solid #26313C",
              color: "#79D9E8",
              fontSize: "20px",
            }}
          >
            v0.1.0 · MIT Open Source
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "56px",
              fontWeight: 700,
              lineHeight: 1.12,
              maxWidth: "980px",
            }}
          >
            Modular Rust game engine & 3D workstation built on wgpu.
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#9AA8B5",
              lineHeight: 1.45,
              maxWidth: "940px",
            }}
          >
            Dockable native/WebGPU editor · Arena BMesh 3D Studio · Tiered
            meshlet & ReSTIR GI renderer · XPBD physics · Rhai scripting · VM
            device lab · Local MCP automation
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "16px",
            borderTop: "1px solid #26313C",
            paddingTop: "24px",
            color: "#9AA8B5",
            fontSize: "20px",
          }}
        >
          <span>Rust 1.95+ (Edition 2024)</span>
          <span>·</span>
          <span>wgpu 30 + WGSL</span>
          <span>·</span>
          <span>github.com/colddsam/Aether</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
