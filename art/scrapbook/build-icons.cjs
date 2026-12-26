// Cuts the tab and home-screen icons out of Mana's sketch.
//   node art/scrapbook/build-icons.cjs
// Writes app/favicon.ico (16, 32, 48), app/icon.png and app/apple-icon.png,
// which Next.js links from every page by file name.
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const root = path.join(__dirname, "..", "..");
const app = (file) => path.join(root, "app", file);
const CORAL = "#e9876b";
const PAPER = "#fffaf0";
const SIZE = 512;

const circle = (r, fill) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}"><circle cx="${SIZE / 2}" cy="${SIZE / 2}" r="${r}" fill="${fill}"/></svg>`);

// The face on coral, running off the bottom edge. `x`, `y` and `side` are shares
// of the trimmed sketch's width; `top` is the gap above the hair, in pixels.
async function portrait({ x, y, side, top }) {
  const { data, info } = await sharp(path.join(__dirname, "src", "me-sketch-sitting.png")).trim().png().toBuffer({ resolveWithObject: true });
  const at = (share) => Math.round(info.width * share);
  const face = await sharp(data).extract({ left: at(x), top: at(y), width: at(side), height: at(side) }).resize(SIZE - top).png().toBuffer();
  return sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: CORAL } }).composite([{ input: face, left: Math.round(top / 2), top }]).png().toBuffer();
}

// A round sticker. The paper edge keeps the dark hair clear of dark tabs.
async function sticker(square, edge) {
  const cut = await sharp(square).composite([{ input: circle(SIZE / 2 - edge, "#000"), blend: "dest-in" }]).png().toBuffer();
  return sharp(circle(SIZE / 2, PAPER)).composite([{ input: cut }]).png().toBuffer();
}

// An .ico is a small directory followed by the PNGs themselves.
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, png }, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(png.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.png)]);
}

(async () => {
  const square = await portrait({ x: 0.292, y: 0, side: 0.438, top: 46 });
  const round = await sticker(square, 24);
  // Move in a little for 16 pixels, where the smile would blur away.
  const tiny = await sticker(await portrait({ x: 0.318, y: 0.012, side: 0.395, top: 24 }), 16);

  const images = await Promise.all([[16, tiny], [32, round], [48, round]].map(async ([size, art]) => ({ size, png: await sharp(art).resize(size).sharpen({ sigma: 0.5 }).png().toBuffer() })));
  fs.writeFileSync(app("favicon.ico"), ico(images));
  await sharp(round).resize(192).png({ palette: true, quality: 90 }).toFile(app("icon.png"));
  // Phones round the corners themselves, so this one is a full square.
  await sharp(square).resize(180).removeAlpha().png({ palette: true, quality: 90 }).toFile(app("apple-icon.png"));
})();
