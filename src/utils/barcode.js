import { code128, drawingCanvas, drawingSVG } from "bwip-js";

export const barcodeOptions = (articleNo) => ({
  bcid: "code128",
  text: String(articleNo || ""),
  scale: 2,
  width: 42,
  height: 6,
  includetext: false,
  padding: 0,
});

export const barcodeToSvg = (articleNo) =>
  code128(barcodeOptions(articleNo), drawingSVG());

export const drawBarcodeCanvas = (canvas, articleNo) =>
  code128(barcodeOptions(articleNo), drawingCanvas(canvas));
