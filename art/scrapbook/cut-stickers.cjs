// Cuts the painted stickers out of their flat grey backgrounds (no paid
// background removal): flood-fills the grey from the image edges, feathers the
// edge against the sticker's white border, trims and writes WebP.
//   node art/scrapbook/cut-stickers.cjs
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const SRC = path.join(__dirname, "src", "stickers");
const OUT = path.join(__dirname, "..", "..", "public", "assets", "scrapbook");
const LONG = 520; // longest side of the web copy

(async () => {
  for (const file of fs.readdirSync(SRC).filter((f) => f.endsWith(".png"))) {
    const { data, info } = await sharp(path.join(SRC, file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width: W, height: H } = info;
    // Background colour: the median of the four corners' 12px patches.
    const samples = [];
    for (const [cx, cy] of [[0, 0], [W - 12, 0], [0, H - 12], [W - 12, H - 12]])
      for (let y = cy; y < cy + 12; y++) for (let x = cx; x < cx + 12; x++) samples.push((y * W + x) * 3);
    const bg = [0, 1, 2].map((c) => samples.map((i) => data[i + c]).sort((a, b) => a - b)[samples.length >> 1]);
    const dist = (i) => Math.hypot(data[i] - bg[0], data[i + 1] - bg[1], data[i + 2] - bg[2]);

    // Flood the background from every edge pixel.
    const isBg = new Uint8Array(W * H);
    const stack = [];
    const push = (x, y) => {
      const p = y * W + x;
      if (isBg[p] || dist(p * 3) > 30) return;
      isBg[p] = 1;
      stack.push(p);
    };
    for (let x = 0; x < W; x++) push(x, 0), push(x, H - 1);
    for (let y = 0; y < H; y++) push(0, y), push(W - 1, y);
    while (stack.length) {
      const p = stack.pop();
      const x = p % W, y = (p / W) | 0;
      if (x > 0) push(x - 1, y);
      if (x < W - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1);
      if (y < H - 1) push(x, y + 1);
    }

    const out = Buffer.alloc(W * H * 4);
    for (let p = 0; p < W * H; p++) {
      const i = p * 3, o = p * 4;
      if (isBg[p]) {
        // Edge pixels that are part-way to white keep a little alpha, in white.
        const a = Math.max(0, Math.min(1, (dist(i) - 8) / 40));
        out[o] = out[o + 1] = out[o + 2] = 255;
        out[o + 3] = Math.round(a * 255);
      } else {
        out[o] = data[i];
        out[o + 1] = data[i + 1];
        out[o + 2] = data[i + 2];
        out[o + 3] = 255;
      }
    }
    const trimmed = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).trim({ threshold: 1 }).png().toBuffer();
    const m = await sharp(trimmed).metadata();
    const name = file.replace(/\.png$/, "");
    const res = await sharp(trimmed)
      .resize(m.width >= m.height ? { width: LONG } : { height: LONG })
      .webp({ quality: 82, alphaQuality: 90 })
      .toFile(path.join(OUT, `sticker-${name}.webp`));
    console.log(`sticker-${name}`, `${res.width}x${res.height}`, Math.round(res.size / 1024) + "KB", "bg", bg.join(","));
  }
})();
