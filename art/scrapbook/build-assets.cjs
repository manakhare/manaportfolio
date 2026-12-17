// Turns the generated/source art in art/scrapbook/src into web assets in
// public/assets/scrapbook. Run with: node art/scrapbook/build-assets.cjs
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "src");
const OUT = path.join(__dirname, "..", "..", "public", "assets", "scrapbook");
fs.mkdirSync(OUT, { recursive: true });

const has = (f) => fs.existsSync(path.join(SRC, f));

// Transparent cut-outs: trim empty edges, cap the long side, keep alpha.
const stickers = {
  "me-sketch-sitting": 760,
  "me-cutout": 1000,
  scallop: 420,
  conch: 420,
  yarrow: 560,
  rose: 560,
  plane: 320,
  stamp: 340,
  "hat-sketch": 560,
  bag: 720,
  seagull: 340,
};

// Water vs sand from the painting's colour, then a signed distance to the shore
// (128 = shoreline, brighter = further out to sea, darker = further up the sand).
async function shoreMap(file, outName, width) {
  const { data, info } = await sharp(path.join(SRC, file))
    .resize({ width })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const water = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    // Sand is warm (red well above blue); sea and white foam are not.
    water[i] = b >= r - 12 && (b > 150 || g > 170) ? 1 : 0;
  }
  // Remove speckle: majority filter, a few passes.
  for (let pass = 0; pass < 3; pass++) {
    const copy = water.slice();
    for (let y = 2; y < h - 2; y++)
      for (let x = 2; x < w - 2; x++) {
        let s = 0;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) s += copy[(y + dy) * w + x + dx];
        water[y * w + x] = s > 12 ? 1 : 0;
      }
  }
  const dist = (inside) => {
    const INF = 1e9;
    const d = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) d[i] = water[i] === inside ? INF : 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (x > 0) d[i] = Math.min(d[i], d[i - 1] + 1);
        if (y > 0) d[i] = Math.min(d[i], d[i - w] + 1);
        if (x > 0 && y > 0) d[i] = Math.min(d[i], d[i - w - 1] + 1.414);
        if (x < w - 1 && y > 0) d[i] = Math.min(d[i], d[i - w + 1] + 1.414);
      }
    for (let y = h - 1; y >= 0; y--)
      for (let x = w - 1; x >= 0; x--) {
        const i = y * w + x;
        if (x < w - 1) d[i] = Math.min(d[i], d[i + 1] + 1);
        if (y < h - 1) d[i] = Math.min(d[i], d[i + w] + 1);
        if (x < w - 1 && y < h - 1) d[i] = Math.min(d[i], d[i + w + 1] + 1.414);
        if (x > 0 && y < h - 1) d[i] = Math.min(d[i], d[i + w - 1] + 1.414);
      }
    return d;
  };
  const inWater = dist(1); // distance from sand, for water pixels
  const inSand = dist(0);
  const range = w * 0.12; // ±12% of the width maps to the full 0..255
  const out = Buffer.alloc(w * h);
  for (let i = 0; i < w * h; i++) {
    const sd = water[i] ? inWater[i] : -inSand[i];
    out[i] = Math.max(0, Math.min(255, Math.round(128 + (sd / range) * 127)));
  }
  await sharp(out, { raw: { width: w, height: h, channels: 1 } })
    .blur(1.2)
    .png()
    .toFile(path.join(OUT, outName));
  console.log("shore", outName, w + "x" + h);
}

(async () => {
  if (has("beach-wide.png")) {
    await sharp(path.join(SRC, "beach-wide.png")).resize({ width: 2560 }).webp({ quality: 78 }).toFile(path.join(OUT, "beach-wide.webp"));
    await sharp(path.join(SRC, "beach-wide.png")).resize({ width: 960 }).webp({ quality: 60 }).toFile(path.join(OUT, "beach-wide-poster.webp"));
    await shoreMap("beach-wide.png", "shore-wide.png", 512);
  }
  if (has("beach-tall.png")) {
    await sharp(path.join(SRC, "beach-tall.png")).resize({ height: 2400 }).webp({ quality: 78 }).toFile(path.join(OUT, "beach-tall.webp"));
    await sharp(path.join(SRC, "beach-tall.png")).resize({ height: 1200 }).webp({ quality: 60 }).toFile(path.join(OUT, "beach-tall-poster.webp"));
    await shoreMap("beach-tall.png", "shore-tall.png", 288);
  }
  if (has("cover.png")) {
    await sharp(path.join(SRC, "cover.png")).resize({ height: 1100 }).webp({ quality: 70 }).toFile(path.join(OUT, "cover.webp"));
  }
  if (has("me-beach-photo.jpg")) {
    await sharp(path.join(SRC, "me-beach-photo.jpg")).resize({ width: 900 }).webp({ quality: 80 }).toFile(path.join(OUT, "me-beach-photo.webp"));
  }
  // Same frame as me-beach-photo (not trimmed), so the cut-out lines up exactly
  // with the photo and can "step out" of its torn frame.
  if (has("me-cutout.png")) {
    await sharp(path.join(SRC, "me-cutout.png")).resize({ width: 900 }).webp({ quality: 82, alphaQuality: 90 }).toFile(path.join(OUT, "me-cutout-full.webp"));
  }
  if (has("sunset-cliff.jpg")) {
    await sharp(path.join(SRC, "sunset-cliff.jpg")).resize({ width: 720 }).webp({ quality: 80 }).toFile(path.join(OUT, "sunset-cliff.webp"));
  }
  for (const [name, long] of Object.entries(stickers)) {
    const file = name + ".png";
    if (!has(file)) continue;
    const trimmed = await sharp(path.join(SRC, file)).trim({ threshold: 4 }).toBuffer();
    const meta = await sharp(trimmed).metadata();
    const resize = meta.width >= meta.height ? { width: long } : { height: long };
    const info = await sharp(trimmed).resize({ ...resize, withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90 }).toFile(path.join(OUT, name + ".webp"));
    console.log(name, info.width + "x" + info.height, Math.round(info.size / 1024) + "KB");
  }

  // Social card sources (next/og can't read WebP): kept outside public/,
  // read at build time by app/opengraph-image.tsx.
  const OG = path.join(__dirname, "..", "..", "assets", "og");
  fs.mkdirSync(OG, { recursive: true });
  if (has("beach-wide.png")) {
    await sharp(path.join(SRC, "beach-wide.png")).resize(1200, 630, { fit: "cover", position: "top" }).jpeg({ quality: 78 }).toFile(path.join(OG, "beach.jpg"));
  }
  if (has("me-cutout.png")) {
    await sharp(path.join(SRC, "me-cutout.png")).trim({ threshold: 4 }).resize({ height: 520 }).png({ compressionLevel: 9 }).toFile(path.join(OG, "me.png"));
  }

  // ---- Your photos, cropped for polaroids on the inner spreads ----
  const PHOTOS = path.join(SRC, "photos");
  const crops = {
    "photo-4": [1, 1], "photo-7": [4, 5], "photo-10": [4, 5], "photo-12": [4, 5], "photo-17": [1, 1],
    "photo-18": [1, 1], "photo-19": [4, 5], "photo-20": [1, 1], "photo-22": [4, 3],
  };
  for (const [name, [aw, ah]] of Object.entries(crops)) {
    const file = path.join(PHOTOS, name + ".jpg");
    if (!fs.existsSync(file)) continue;
    const w = 640, h = Math.round((w * ah) / aw);
    const position = name === "photo-17" ? "left bottom" : sharp.strategy.attention; // keep the cat in frame
    await sharp(file).rotate().resize(w, h, { fit: "cover", position }).webp({ quality: 74 }).toFile(path.join(OUT, name + ".webp"));
    console.log(name, w + "x" + h);
  }

  // ---- Sand props as cut-outs: a white border with a wobbly pencil line ----
  async function cutout(file, outName, long, borderFrac) {
    const trimmed = await sharp(path.join(SRC, file)).trim({ threshold: 4 }).toBuffer();
    const m0 = await sharp(trimmed).metadata();
    const resized = await sharp(trimmed).resize(m0.width >= m0.height ? { width: long } : { height: long }).png().toBuffer();
    const m = await sharp(resized).metadata();
    const B = Math.max(6, Math.round(long * borderFrac));
    const pad = B + 10;
    const W = m.width + 2 * pad, H = m.height + 2 * pad;
    const padded = await sharp(resized).extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } }).raw().toBuffer();
    const alpha = Buffer.alloc(W * H);
    for (let i = 0; i < W * H; i++) alpha[i] = padded[i * 4 + 3];
    // Dilate by blurring the silhouette and keeping everything above a low
    // threshold; a soft ramp keeps the outer edge smooth.
    const grow = async (sigma, dx = 0, dy = 0) => {
      const b = await sharp(alpha, { raw: { width: W, height: H, channels: 1 } }).blur(sigma).extractChannel(0).raw().toBuffer();
      const out = new Float32Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const sx = Math.min(W - 1, Math.max(0, x - dx)), sy = Math.min(H - 1, Math.max(0, y - dy));
        out[y * W + x] = Math.min(1, Math.max(0, (b[sy * W + sx] - 10) / 18));
      }
      return out;
    };
    const s = B / 1.7;
    const white = await grow(s);
    const outer1 = await grow(s + 1.3);
    const outer2 = await grow(s + 0.9, 1, -1);
    const inner2 = await grow(s - 0.2, 1, -1);
    const out = Buffer.alloc(W * H * 4);
    for (let i = 0; i < W * H; i++) {
      const ring1 = Math.max(0, outer1[i] - white[i]);
      const ring2 = Math.max(0, outer2[i] - inner2[i]) * 0.45;
      const line = Math.min(1, ring1 * 0.85 + ring2);
      const a = Math.max(white[i], line);
      // pencil grey over white
      const shade = a > 0 ? line / a : 0;
      out[i * 4] = Math.round(255 - shade * (255 - 74));
      out[i * 4 + 1] = Math.round(255 - shade * (255 - 64));
      out[i * 4 + 2] = Math.round(255 - shade * (255 - 56));
      out[i * 4 + 3] = Math.round(a * 255);
    }
    const info = await sharp(out, { raw: { width: W, height: H, channels: 4 } })
      .composite([{ input: padded, raw: { width: W, height: H, channels: 4 } }])
      .webp({ quality: 84, alphaQuality: 92 })
      .toFile(path.join(OUT, outName + ".webp"));
    console.log(outName, info.width + "x" + info.height, Math.round(info.size / 1024) + "KB");
  }
  await cutout("hat-sketch.png", "hat-cutout", 520, 0.035);
  await cutout("bag.png", "bag-cutout", 620, 0.035);
  await cutout("scallop.png", "scallop-cutout", 300, 0.05);
  await cutout("conch.png", "conch-cutout", 340, 0.05);
})();
