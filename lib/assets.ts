// Web assets produced by art/scrapbook/build-assets.cjs, with their intrinsic
// sizes (next/image needs them to reserve space and avoid layout shift).
const a = (file: string, width: number, height: number) => ({ src: `/assets/scrapbook/${file}`, width, height });

export const art = {
  meCutout: a("me-cutout.webp", 716, 894),
  meCutoutFull: a("me-cutout-full.webp", 900, 1200), // same frame as meBeachPhoto
  meBeachPhoto: a("me-beach-photo.webp", 900, 1200),
  meSketchSitting: a("me-sketch-sitting.webp", 438, 760),
  sunsetCliff: a("sunset-cliff.webp", 720, 540),
  scallop: a("scallop.webp", 420, 378),
  conch: a("conch.webp", 420, 235),
  yarrow: a("yarrow.webp", 283, 560),
  rose: a("rose.webp", 306, 560),
  plane: a("plane.webp", 289, 320),
  stamp: a("stamp.webp", 257, 340),
  hat: a("hat-sketch.webp", 560, 559),
  bag: a("bag.webp", 720, 720),
  seagull: a("seagull.webp", 340, 314),
  // Sand props with a white cut-out border and pencil outline.
  hatCutout: a("hat-cutout.webp", 576, 575),
  bagCutout: a("bag-cutout.webp", 684, 684),
  scallopCutout: a("scallop-cutout.webp", 350, 320),
  conchCutout: a("conch-cutout.webp", 394, 244),
  // Painted die-cut stickers (art/scrapbook/cut-stickers.cjs).
  turtle: a("sticker-turtle.webp", 490, 520),
  lighthouse: a("sticker-lighthouse.webp", 488, 520),
  bottle: a("sticker-bottle.webp", 266, 520),
  shells: a("sticker-shells.webp", 520, 399),
  jellyfish: a("sticker-jellyfish.webp", 350, 520),
  starfish: a("sticker-starfish.webp", 520, 503),
  wave: a("sticker-wave.webp", 520, 386),
  bow: a("sticker-bow.webp", 398, 520),
};

// Photos Mana shared, cropped for polaroids. Alt text describes what is in
// the frame without claiming where it was taken.
export const photos = {
  daisyBag: { ...a("photo-4.webp", 640, 640), alt: "A woven beach bag with crochet daisies on a patterned cushion" },
  sky: { ...a("photo-7.webp", 640, 800), alt: "Pink and violet evening sky with a single star" },
  peace: { ...a("photo-10.webp", 640, 800), alt: "Mana Khare in sunglasses making a peace sign at sunset over the sea" },
  palms: { ...a("photo-12.webp", 640, 800), alt: "Mana Khare among tall palm trees by the sea" },
  cat: { ...a("photo-17.webp", 640, 640), alt: "A cat asleep on a cane chair with a pink cushion" },
  footprints: { ...a("photo-18.webp", 640, 640), alt: "Footprints in wet sand beside a wave" },
  dusk: { ...a("photo-19.webp", 640, 800), alt: "Mana Khare in a striped dress on dark rocks, watching the sea at dusk" },
  tinySun: { ...a("photo-20.webp", 640, 640), alt: "A hand holding a small orange flower up against the setting sun" },
  waves: { ...a("photo-22.webp", 640, 480), alt: "Foamy waves rolling onto a sandy beach under a blue sky" },
};
