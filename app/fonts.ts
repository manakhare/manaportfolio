import localFont from "next/font/local";

// The font files live in app/fonts, so neither the build nor a visitor's
// browser ever contacts Google. Sources and licences: app/fonts/README.md.

// Big, bold serif for the name and headings; clean sans for reading; a
// handwritten face for the notes scribbled in the margins. All three are
// variable fonts.
const fraunces = localFont({ src: "./fonts/fraunces.woff2", weight: "100 900", variable: "--font-fraunces", display: "swap", adjustFontFallback: "Times New Roman" });
const inter = localFont({ src: "./fonts/inter.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });
const caveat = localFont({ src: "./fonts/caveat.woff2", weight: "400 700", variable: "--font-caveat", display: "swap" });
// Magazine faces for the cut-out letters of the name on the cover. The cover
// is the first thing you see, so they are preloaded (next/font's default).
const abril = localFont({ src: "./fonts/abril-fatface.woff2", weight: "400", variable: "--font-abril", display: "swap" });
const alfa = localFont({ src: "./fonts/alfa-slab-one.woff2", weight: "400", variable: "--font-alfa", display: "swap" });
const elite = localFont({ src: "./fonts/special-elite.woff2", weight: "400", variable: "--font-elite", display: "swap" });
const ultra = localFont({ src: "./fonts/ultra.woff2", weight: "400", variable: "--font-ultra", display: "swap", adjustFontFallback: "Times New Roman" });

export const fontVariables = [fraunces, inter, caveat, abril, alfa, elite, ultra].map((f) => f.variable).join(" ");
