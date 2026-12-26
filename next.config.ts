import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// What pages may load: only this site's own files. Inline scripts and styles
// stay allowed because every page is prerendered, so there is no per-request
// nonce (see next/dist/docs/app/guides/content-security-policy.md).
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", // data: for the SVG masks, blob: for 3D textures
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' mailto:", // the postcard form opens an email app without JS
  "frame-ancestors 'self'", // no other site can show this one in a frame
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "SAMEORIGIN" }, // frame-ancestors, for older browsers
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Strict-Transport-Security", value: "max-age=63072000" }, // https only, for two years; ignored on localhost
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" }, // tabs it opens, or that open it, can't reach in
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
