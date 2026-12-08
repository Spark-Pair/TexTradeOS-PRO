import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { normalizeStickerLayout, STICKER_LAYOUTS } from "../../utils/stickerSettings";

const sample = {
  article_no: "0020",
  description: "Baby Middiy",
  size: "18–20",
  category: "Kids Wear",
  unit: "6 pcs",
  price: "Rs 1,325.0",
  supplier: "A-One Garments",
};

export default function StickerPreview({ layout, businessName = "Your Business" }) {
  const selectedLayout = normalizeStickerLayout(layout);
  const spec = STICKER_LAYOUTS[selectedLayout];
  const [qrSvg, setQrSvg] = useState("");
  const [barcodeSvg, setBarcodeSvg] = useState("");

  useEffect(() => {
    if (spec.barcode) {
      import("../../utils/barcode")
        .then(({ barcodeToSvg }) => setBarcodeSvg(barcodeToSvg(sample.article_no)))
        .catch(() => setBarcodeSvg(""));
      return;
    }
    setBarcodeSvg("");
    QRCode.toString("TEXTRADEOS-PREVIEW", {
      type: "svg",
      errorCorrectionLevel: "M",
      margin: 0,
      color: { dark: "#000000", light: "#ffffff" },
    }).then(setQrSvg).catch(() => setQrSvg(""));
  }, [spec.barcode]);

  const small = spec.barcode;
  const count = spec.count;
  return <div className="sticker-preview-wrap">
    <style>{`
      .sticker-preview-wrap{overflow-x:auto;padding:5px 0}
      .sticker-preview-sheet{display:flex;width:${spec.width * count}mm;max-width:100%;margin:0 auto;background:#fff;box-shadow:0 2px 12px #0002}
      .sticker-preview-label{position:relative;box-sizing:border-box;flex:0 0 ${spec.width}mm;width:${spec.width}mm;height:${spec.height}mm;overflow:hidden;border-radius:${small ? "1.2mm" : "2.5mm"};background:#fff;color:#111;font-family:Arial,sans-serif}
      .sticker-preview-label:before{content:"";position:absolute;z-index:5;inset:.8mm;border:.3mm solid #222;border-radius:${small ? "1mm" : "2.2mm"};pointer-events:none}
      .sticker-preview-large{display:grid;grid-template-columns:minmax(0,1fr) 31mm;padding:.8mm}
      .sticker-preview-info{min-width:0;padding:3mm 3.4mm;display:flex;flex-direction:column;justify-content:space-between}
      .sticker-preview-brand{max-width:100%;overflow:hidden;color:#344054;font-size:9px;line-height:1.2;font-weight:700;white-space:nowrap;text-overflow:ellipsis}
      .sticker-preview-article{overflow:hidden;font-size:13.5px;line-height:1.05;font-weight:800;white-space:nowrap;text-overflow:ellipsis}
      .sticker-preview-desc{height:8mm;overflow:hidden;color:#344054;font-size:9px;line-height:1.15;font-weight:700}
      .sticker-preview-details{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:2mm}
      .sticker-preview-detail{display:flex;min-width:0;flex-direction:column;gap:.45mm}
      .sticker-preview-field{color:#667085;font-size:6.5px;line-height:1.1;font-weight:700;letter-spacing:.3px;text-transform:uppercase}
      .sticker-preview-value{overflow:hidden;color:#344054;font-size:8px;line-height:1.15;font-weight:700;white-space:nowrap;text-overflow:ellipsis}
      .sticker-preview-category{grid-column:1/-1;margin-top:1mm}
      .sticker-preview-price{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:baseline;column-gap:3mm;border-top:.3mm solid #555;border-bottom:.3mm solid #555;padding:1.2mm 0}
      .sticker-preview-price .sticker-preview-field{color:#222;font-size:10px}
      .sticker-preview-price .sticker-preview-value{color:#111;font-size:14px;font-weight:800}
      .sticker-preview-supplier{overflow:hidden;color:#344054;font-size:11px;font-weight:600;letter-spacing:.5px;white-space:nowrap;text-overflow:ellipsis}
      .sticker-preview-qr{position:relative;display:flex;min-width:0;flex-direction:column;align-items:center;justify-content:center;gap:1.5mm;border-left:.3mm solid #555;padding:2mm 2mm 9mm}
      .sticker-preview-qr svg{display:block;width:24mm;height:24mm}
      .sticker-preview-scan{color:#344054;font-size:7px;font-weight:800;text-align:center}
      .sticker-preview-footer{position:absolute;right:.5mm;bottom:2mm;left:.5mm;color:#344054;font-size:7px;line-height:1.2;font-weight:700;text-align:center}
      .sticker-preview-small{display:flex;flex-direction:column;padding:1.4mm 2mm 1.2mm;gap:.5mm}
      .sticker-preview-small-brand{overflow:hidden;color:#344054;font-size:7px;line-height:1.1;font-weight:700;white-space:nowrap;text-overflow:ellipsis}
      .sticker-preview-small-head{display:flex;align-items:baseline;justify-content:space-between;gap:2mm}
      .sticker-preview-small-code{overflow:hidden;font-size:12px;line-height:1;font-weight:800;white-space:nowrap;text-overflow:ellipsis}
      .sticker-preview-small-price{flex:none;font-size:9px;line-height:1;font-weight:800;white-space:nowrap}
      .sticker-preview-small-desc{overflow:hidden;color:#344054;font-size:7.5px;line-height:1.05;font-weight:600;white-space:nowrap;text-overflow:ellipsis}
      .sticker-preview-small-details{display:flex;gap:2mm;overflow:hidden;color:#475467;font-size:6px;line-height:1;white-space:nowrap}
      .sticker-preview-barcode{width:100%;height:9mm;min-height:0;flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden}
      .sticker-preview-barcode svg{display:block;width:100%;height:100%;object-fit:contain}
    `}</style>
    <div className="sticker-preview-sheet" aria-label={`${STICKER_LAYOUTS[selectedLayout].label} sticker preview`}>
      {Array.from({ length: count }, (_, index) => <article key={index} className={`sticker-preview-label ${small ? "sticker-preview-small" : "sticker-preview-large"}`}>
        {small ? <>
          <div className="sticker-preview-small-brand">{businessName || "Your Business"}</div>
          <div className="sticker-preview-small-head"><strong className="sticker-preview-small-code">{sample.article_no}</strong><strong className="sticker-preview-small-price">{sample.price}</strong></div>
          <div className="sticker-preview-small-desc">{sample.description}</div>
          <div className="sticker-preview-small-details"><span>SIZE {sample.size}</span><span>CATEGORY {sample.category}</span><span>UNIT {sample.unit}</span></div>
          <div className="sticker-preview-barcode" dangerouslySetInnerHTML={{ __html: barcodeSvg }} />
        </> : <>
          <div className="sticker-preview-info">
            <div className="sticker-preview-brand">{businessName || "Your Business"}</div>
            <div className="sticker-preview-article">{sample.article_no}</div>
            <div className="sticker-preview-desc">{sample.description}</div>
            <div className="sticker-preview-details"><div className="sticker-preview-detail"><span className="sticker-preview-field">Size</span><span className="sticker-preview-value">{sample.size}</span></div><div className="sticker-preview-detail"><span className="sticker-preview-field">Unit</span><span className="sticker-preview-value">{sample.unit}</span></div></div>
            <div className="sticker-preview-detail sticker-preview-category"><span className="sticker-preview-field">Category</span><span className="sticker-preview-value">{sample.category}</span></div>
            <div className="sticker-preview-price"><span className="sticker-preview-field">Sale Price</span><span className="sticker-preview-value">{sample.price}</span></div>
            <span className="sticker-preview-supplier">{sample.supplier}</span>
          </div>
          <div className="sticker-preview-qr">{qrSvg && <div dangerouslySetInnerHTML={{ __html: qrSvg }} />}<div className="sticker-preview-scan">SCAN ARTICLE</div><div className="sticker-preview-footer">TexTradeOS PRO by SparkPair</div></div>
        </>}
      </article>)}
    </div>
  </div>;
}
