import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The preview card shown when the site is shared on LinkedIn, Messenger, Slack, and so on.
export const alt = "Shaina Talisay, Software Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const photo = await readFile(join(process.cwd(), "public/shainaphoto.jpeg"));
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#f6f5f1",
          color: "#0a0a0a",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 72px", flex: 1 }}>
          <div style={{ fontSize: 30, color: "#14532d", fontWeight: 600 }}>shainatalisay.vercel.app</div>
          <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.05, marginTop: 24, letterSpacing: -2 }}>
            Shaina Talisay
          </div>
          <div style={{ fontSize: 44, color: "#14532d", marginTop: 12 }}>Software Engineer</div>
          <div style={{ fontSize: 30, color: "#555", marginTop: 32, lineHeight: 1.4, maxWidth: 620 }}>
            Full-stack web apps, technical SEO, and tracking that shows what&apos;s working.
          </div>
        </div>
        <div style={{ display: "flex", width: 420, height: "100%", background: "#14532d", padding: 36 }}>
          <img
            src={photoSrc}
            alt=""
            width={348}
            height={558}
            style={{ objectFit: "cover", objectPosition: "50% 20%", borderRadius: 24 }}
          />
        </div>
      </div>
    ),
    { ...size },
  );
}
