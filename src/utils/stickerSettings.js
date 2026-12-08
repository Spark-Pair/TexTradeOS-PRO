export const DEFAULT_STICKER_LAYOUT = "3x2_1up";

export const STICKER_LAYOUTS = {
  "3x2_1up": {
    label: "3″ × 2″ · 1-up",
    width: 76.2,
    height: 50.8,
    count: 1,
    barcode: false,
  },
  "2x1_1up": {
    label: "2″ × 1″ · 1-up",
    width: 50.8,
    height: 25.4,
    count: 1,
    barcode: true,
  },
  "2x1_2up": {
    label: "2″ × 1″ · 2-up",
    width: 50.8,
    height: 25.4,
    count: 2,
    barcode: true,
  },
};

export const normalizeStickerLayout = (value) =>
  Object.hasOwn(STICKER_LAYOUTS, value) ? value : DEFAULT_STICKER_LAYOUT;
