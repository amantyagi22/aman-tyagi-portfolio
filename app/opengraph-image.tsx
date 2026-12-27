import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Aman Tyagi - AI & Backend Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* The banner from the home page, with the name on a card in front of it */
export default async function OpengraphImage() {
  const scene = await readFile(join(process.cwd(), "assets/og-scene.jpg"), "base64");
  const face = await readFile(join(process.cwd(), "assets/aman.png"), "base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "flex-end", padding: 48 }}>
        <img alt="" src={`data:image/jpeg;base64,${scene}`} width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 32,
            padding: "28px 44px 28px 28px",
            borderRadius: 28,
            background: "#fefefd",
            color: "#0c0c0e",
          }}
        >
          <img alt="" src={`data:image/png;base64,${face}`} width={150} height={150} style={{ borderRadius: 34 }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 64 }}>Aman Tyagi</span>
            <span style={{ fontSize: 30, color: "#46464e" }}>AI and backend engineer</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
