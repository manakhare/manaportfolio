import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { profile } from "@/lib/content";

// The link-preview card: a scrapbook page on the sand, generated at build time.
export const alt = `${profile.name}, ${profile.role.toLowerCase()} in ${profile.location}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const asset = (file: string) => readFile(join(process.cwd(), "assets/og", file), "base64");

export default async function Image() {
  const [beach, me] = await Promise.all([asset("beach.jpg"), asset("me.png")]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", fontFamily: "sans-serif" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/jpeg;base64,${beach}`} width={1200} height={630} alt="" style={{ position: "absolute", inset: 0 }} />
        <div
          style={{
            position: "absolute",
            left: 90,
            top: 70,
            width: 640,
            height: 490,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 56px",
            background: "#f7f0e3",
            border: "14px solid #ffffff",
            borderRadius: 6,
            boxShadow: "0 18px 40px rgba(70,45,20,0.35)",
            transform: "rotate(-2deg)",
          }}
        >
          <div style={{ fontSize: 20, letterSpacing: 4, textTransform: "uppercase", color: "#8a7a63" }}>{profile.location}</div>
          <div style={{ fontSize: 112, fontWeight: 800, lineHeight: 0.95, color: "#1f2a5c", marginTop: 14, display: "flex", flexDirection: "column" }}>
            <span>Mana</span>
            <span>Khare</span>
          </div>
          <div style={{ fontSize: 38, fontWeight: 600, color: "#1f2a5c", marginTop: 22 }}>{profile.role}</div>
          <div style={{ fontSize: 23, color: "#4a5068", marginTop: 10 }}>{profile.disciplines.join(" · ")}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${me}`} height={520} alt="" style={{ position: "absolute", right: 70, bottom: 0 }} />
      </div>
    ),
    size,
  );
}
