import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Printer, X } from "lucide-react";
import Modal from "../Modal";
import Button from "../Button";
import InvoicePaper from "./InvoicePaper";
import ThermalInvoicePaper from "./ThermalInvoicePaper";

const getPrintStyle = (printMode = "a5") => `
  @page {
    size: ${printMode === "thermal" ? "80mm 297mm" : "auto"};
    margin: ${printMode === "thermal" ? "0" : "0"};
  }

  .invoice-preview-stage {
    display: grid;
    justify-items: center;
    width: 100%;
    padding: 18px 12px;
    overflow-x: auto;
    overflow-y: hidden;
    border-radius: 12px;
    background: #f3f4f6;
    touch-action: pan-x pan-y pinch-zoom;
  }

  .invoice-scale-shell { width: max-content; transform-origin: top left; }
  .invoice-paper, .invoice-paper * { box-sizing: border-box; }
  .invoice-paper {
    width: 136mm; max-width: 100%; padding: 5mm;
    --invoice-content-inset-x: 3px; --invoice-border-bleed-x: 3px;
    --invoice-border-color: #383c43; --invoice-border-width: 1px; --invoice-radius: 7px;
    background: #fff; color: #111827; border-top: 0; overflow: visible;
    box-shadow: 0 1px 2px rgba(17,24,39,.06), 0 16px 38px rgba(17,24,39,.13);
    font-family: system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;
    font-size: 8.8px; line-height: 1.32; font-variant-numeric: tabular-nums;
  }
  .customer-two-invoice { position:relative; isolation:isolate; --invoice-border-color:var(--customer-brand-border,#5f7890); --invoice-radius:7px; }
  .customer-two-invoice > *:not(.customer-two-watermark) { position: relative; z-index: 1; }
  .customer-two-banner { position:relative; display:grid; grid-template-columns:42mm minmax(0,1fr) 25mm; grid-template-rows:30mm; align-items:stretch; min-height:30mm; margin:-1mm 0 4mm; overflow:hidden; border:1px solid var(--customer-brand-border,#5f7890); border-radius:7px; background:linear-gradient(90deg,var(--customer-brand-dark,#073763) 0 42mm,#fff 42mm 100%); color:#0f172a; box-shadow:0 2px 5px var(--customer-brand-shadow,rgba(7,55,99,.10)); }
  .customer-two-banner::before,.customer-two-banner::after { content: ""; position: absolute; pointer-events: none; }
  .customer-two-banner::before { z-index:2; top:0; bottom:0; left:42mm; width:1.3mm; background:var(--customer-brand-accent,#27aee4); }
  .customer-two-banner::after { z-index:2; right:0; bottom:0; left:42mm; height:1.6mm; background:linear-gradient(90deg,var(--customer-brand-accent,#27aee4) 0 45%,var(--customer-brand-primary,#0b74b7) 45% 76%,var(--customer-brand-dark,#073763) 76% 100%); }
  .customer-two-banner-info,.customer-two-banner-brand,.customer-two-banner-identity { position:relative; z-index:1; display:flex; flex-direction:column; justify-content:center; min-width:0; }
  .customer-two-banner-brand { grid-column:3; grid-row:1; align-items:center; padding:3mm 3mm 4mm 1mm; text-align:center; }
  .customer-two-banner-brand img { box-sizing:border-box; width:22mm; height:22mm; object-fit:contain; margin:0; padding:0; border:0; border-radius:0; background:transparent; filter:none; }
  .customer-two-banner-identity { grid-column:2; grid-row:1; align-items:center; gap:2px; padding:4mm 2mm 5mm 4mm; text-align:center; }
  .customer-two-banner-identity strong { max-width:100%; overflow:hidden; color:var(--customer-brand-primary,#0b74b7); font-family:Georgia,"Times New Roman",serif; font-size:16px; font-weight:800; line-height:1.08; letter-spacing:.015em; text-overflow:ellipsis; white-space:nowrap; text-transform:uppercase; }
  .customer-two-banner-identity>span:not(.customer-two-banner-urdu) { color:#0f172a; font-size:7.2px; font-weight:800; line-height:1.1; letter-spacing:.055em; text-transform:uppercase; }
  .customer-two-banner-urdu { color:#111827; font-family:"Noto Nastaliq Urdu","Noto Naskh Arabic",serif; font-size:17px; font-weight:650; line-height:1.35; }
  .customer-two-banner-info { grid-column:1; grid-row:1; align-items:flex-start; justify-content:center; gap:2.5px; padding:4mm 4mm 4mm; color:#fff; text-align:left; }
  .customer-two-banner-info span { width:100%; color:#fff; font-size:7.6px; font-weight:600; line-height:1.28; overflow-wrap:anywhere; }
  .customer-two-banner-info span:first-child { color:var(--customer-brand-accent-text,#7dd3fc); font-weight:800; }
  .customer-two-transparent-info .customer-two-banner { background:linear-gradient(90deg,transparent 0 42mm,#fff 42mm 100%); }
  .customer-two-transparent-info .customer-two-banner-info,.customer-two-transparent-info .customer-two-banner-info span,.customer-two-transparent-info .customer-two-banner-info span:first-child { color:#111827; }
  .customer-two-watermark { position:absolute; z-index:0; inset:32mm 0 10mm; background-position:center; background-size:min(68mm,62%) auto; background-repeat:no-repeat; opacity:.070; pointer-events:none; }
  .customer-two-invoice .invoice-line-items { margin-top:7px; }
  .customer-two-invoice .invoice-table-wrap,.customer-two-invoice .invoice-totals-panel { border-color:var(--customer-brand-border,#5f7890); background:rgba(255,255,255,.12); box-shadow:0 2px 5px var(--customer-brand-shadow,rgba(7,55,99,.08)); }
  .customer-two-invoice .invoice-table th { padding-top:5px; padding-bottom:5px; border-color:var(--customer-brand-dark,#073763); background:var(--customer-brand-dark,#073763); color:#fff; text-transform:uppercase; }
  .customer-two-light-table-header .invoice-table th { border-color:var(--customer-brand-border,#5f7890); background:var(--customer-brand-soft,#e7edf4); color:#111827; }
  .customer-two-invoice .invoice-table tbody tr:nth-child(even) td { background:rgba(255,255,255,.38); }
  .customer-two-invoice .invoice-table td { border-color:var(--customer-brand-border,#5f7890); }
  .customer-two-invoice .invoice-table tfoot td { border-color:var(--customer-brand-border,#5f7890); background:var(--customer-brand-soft,rgba(190,226,244,.72)); color:var(--customer-brand-dark,#073763); }
  .customer-two-invoice .invoice-summary { margin-top:8px; }
  .customer-two-invoice .invoice-summary-two-column { gap:7px; }
  .customer-two-invoice .summary-row { min-height:22px; padding:4.5px 7px; border-color:var(--customer-brand-border,#5f7890); }
  .customer-two-invoice .invoice-totals-panel .invoice-emphasis-row { background:var(--customer-brand-emphasis,rgba(214,226,235,.72)); }
  .customer-two-invoice .invoice-totals-panel .invoice-total-row { background:var(--customer-brand-total,rgba(169,218,241,.74)); }
  .customer-two-invoice .invoice-totals-panel .invoice-emphasis-row span,.customer-two-invoice .invoice-totals-panel .invoice-emphasis-row strong,.customer-two-invoice .invoice-totals-panel .invoice-total-row span,.customer-two-invoice .invoice-totals-panel .invoice-total-row strong { color:#0f172a; }
  .customer-two-invoice .billed-to-section::after,.customer-two-invoice .invoice-document-type::after,.customer-two-invoice .invoice-paper-footer { border-color:var(--customer-brand-border,#5f7890); }
  .customer-two-invoice .billed-to-section h2 { color:var(--customer-brand-dark,#073763); }
  .customer-two-invoice .invoice-thanks,.customer-two-invoice .invoice-system-credit { color:var(--customer-brand-primary,#0b74b7); }
  .invoice-paper.customer-two-invoice .customer-two-banner-info span,.invoice-paper.customer-two-invoice .customer-two-banner-identity>span:not(.customer-two-banner-urdu),.invoice-paper.customer-two-invoice .invoice-business-details,.invoice-paper.customer-two-invoice .invoice-salesman-line,.invoice-paper.customer-two-invoice .invoice-document-type,.invoice-paper.customer-two-invoice .invoice-number-box dt,.invoice-paper.customer-two-invoice .invoice-number-box dd,.invoice-paper.customer-two-invoice .customer-topline,.invoice-paper.customer-two-invoice .section-label,.invoice-paper.customer-two-invoice .billed-to-section h2,.invoice-paper.customer-two-invoice .customer-contact-line { font-size:8.1px; }
  .invoice-paper.customer-two-invoice .invoice-thanks,.invoice-paper.customer-two-invoice .invoice-system-credit { font-size:9px; }
  .invoice-paper.customer-two-invoice .invoice-footer-note { font-size:7.6px; }
  .invoice-paper.customer-two-invoice .invoice-agency-credit { font-size:8.5px; }
  .invoice-paper.customer-two-invoice .invoice-totals-panel span { font-size:11px; }
  .invoice-paper.customer-two-invoice .invoice-totals-panel strong { font-size:12px; }
  .invoice-paper.customer-two-invoice .customer-topline,.invoice-paper.customer-two-invoice .section-label,.invoice-paper.customer-two-invoice .billed-to-section h2,.invoice-paper.customer-two-invoice .billed-to-section h2 .urdu-inline,.invoice-paper.customer-two-invoice .customer-contact-line,.invoice-paper.customer-two-invoice .customer-two-invoice-meta .invoice-document-type,.invoice-paper.customer-two-invoice .customer-two-invoice-meta .invoice-number-box dt,.invoice-paper.customer-two-invoice .customer-two-invoice-meta .invoice-number-box dd { font-size:9.2px; }
  .invoice-paper.customer-two-invoice .billed-to-section h2,.invoice-paper.customer-two-invoice .billed-to-section h2 .urdu-inline { font-size:14px!important; line-height:1.05!important; }
  .invoice-paper.customer-two-invoice .customer-contact-line { margin-top:1px; font-size:11px!important; line-height:1.25; }
  .invoice-paper.customer-two-invoice .customer-two-banner-info span { font-size:9.2px; line-height:1.35; }
  .invoice-paper-header { position:relative; display:flex; justify-content:space-between; align-items:flex-start; gap:10px; padding:0 var(--invoice-content-inset-x) 7px; }
  .invoice-paper-header::after,.invoice-document-type::after,.billed-to-section::after,.thermal-header::after,.thermal-meta::after,.thermal-customer::after,.thermal-items::after,.thermal-summary::after { content:""; position:absolute; left:calc(var(--invoice-border-bleed-x) * -1); right:calc(var(--invoice-border-bleed-x) * -1); bottom:0; border-top:var(--invoice-border-width) solid var(--invoice-border-color); pointer-events:none; }
  .invoice-brand { min-width:0; flex:1; }
  .invoice-brand h1 { margin:0; color:#111827; font-size:21px; font-weight:850; letter-spacing:.015em; line-height:1; }
  .urdu-inline { display:inline-block; margin-left:5px; color:#15181c; font-family:"Noto Nastaliq Urdu","Noto Naskh Arabic",Arial,sans-serif; font-size:.7em; font-weight:650; direction:rtl; unicode-bidi:isolate; vertical-align:baseline; }
  .invoice-business-details { margin:4px 0 0; color:#374151; font-size:8.8px; font-weight:550; line-height:1.36; }
  .invoice-salesman-line { margin:3px 0 0; color:#111827; font-size:9.1px; font-weight:800; line-height:1.25; }
  .copy-label { padding:2px 5px; border:var(--invoice-border-width) solid var(--invoice-border-color); border-radius:999px; color:#64748b; font-size:8px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; white-space:nowrap; }
  .invoice-meta-panel { display:grid; justify-items:end; gap:3px; flex:0 0 41mm; }
  .invoice-document-type { position:relative; width:100%; margin:0; padding:0 0 3px; color:#111827; font-size:9.6px; font-weight:850; line-height:1.2; text-align:right; text-transform:uppercase; }
  .invoice-number-box { display:grid; width:100%; margin:0; padding:1px 0 0; border:0; border-radius:0; background:#fff; gap:0; }
  .invoice-number-box div { display:grid; grid-template-columns:18mm 1fr; align-items:center; gap:4px; min-height:15px; }
  .invoice-number-box dt,.invoice-number-box dd { margin:0; }
  .invoice-number-box dt { color:#383c43; font-size:8.3px; font-weight:800; letter-spacing:.04em; text-transform:uppercase; }
  .invoice-number-box dd { color:#111827; font-size:9px; font-weight:850; text-align:right; white-space:nowrap; }
  .billed-to-section { position:relative; margin-top:6px; padding:0 var(--invoice-content-inset-x) 6px; border:0; border-radius:0; background:#fff; color:#15181c; font-size:9px; }
  .customer-two-billed-row { display:grid; grid-template-columns:minmax(0,1fr) 42mm; align-items:start; gap:6mm; margin-top:0; padding-top:2px; }
  .customer-two-billed-row .billed-customer-block { min-width:0; padding-top:1px; }
  .customer-two-invoice-meta { width:100%; min-width:0; gap:2px; }
  .customer-two-invoice-meta .invoice-document-type { color:var(--customer-brand-primary,#0b74b7); font-size:10.5px; }
  .customer-two-invoice-meta .invoice-number-box div { min-height:14px; }
  .customer-two-invoice-meta .invoice-number-box dt { color:#4b5563; }
  .customer-two-invoice .section-label { color:var(--customer-brand-primary,#0b74b7); }
  .thermal-invoice-paper .customer-two-banner { grid-template-columns:26mm minmax(0,1fr) 17mm; grid-template-rows:25mm auto; min-height:37mm; background:linear-gradient(90deg,var(--customer-brand-dark,#073763) 0 26mm,#fff 26mm 100%); }
  .thermal-invoice-paper .customer-two-banner::before { top:0; bottom:0; left:26mm; width:1mm; height:auto; }
  .thermal-invoice-paper .customer-two-banner::after { left:26mm; width:auto; height:1.4mm; }
  .thermal-invoice-paper .customer-two-banner-brand { grid-column:3; grid-row:1; padding:3mm 2mm 4mm 0; }
  .thermal-invoice-paper .customer-two-banner-identity { grid-column:2; grid-row:1; padding:3mm 1mm 4mm 2mm; }
  .thermal-invoice-paper .customer-two-banner-info { grid-column:1; grid-row:1 / 3; display:flex; gap:2px; padding:3mm 2.5mm; border:0; background:transparent; }
  .thermal-invoice-paper .customer-two-banner-brand img { width:15mm; height:15mm; padding:0; }
  .thermal-invoice-paper .customer-two-banner-identity strong { font-size:13px; }
  .thermal-invoice-paper .customer-two-banner-urdu { font-size:15px; line-height:1.35; }
  .thermal-invoice-paper.customer-two-invoice .customer-two-banner-info span,.thermal-invoice-paper.customer-two-invoice .customer-two-banner-identity>span:not(.customer-two-banner-urdu),.thermal-invoice-paper.customer-two-invoice .thermal-shop-line,.thermal-invoice-paper.customer-two-invoice .thermal-salesman-line,.thermal-invoice-paper.customer-two-invoice .thermal-meta span,.thermal-invoice-paper.customer-two-invoice .thermal-meta strong,.thermal-invoice-paper.customer-two-invoice .thermal-label,.thermal-invoice-paper.customer-two-invoice .thermal-customer h2,.thermal-invoice-paper.customer-two-invoice .thermal-customer p:not(.thermal-label),.thermal-invoice-paper.customer-two-invoice .thermal-items-head,.thermal-invoice-paper.customer-two-invoice .thermal-item-title span,.thermal-invoice-paper.customer-two-invoice .thermal-item-title strong,.thermal-invoice-paper.customer-two-invoice .thermal-item-grid,.thermal-invoice-paper.customer-two-invoice .thermal-item-totals { font-size:9.3px; }
  .thermal-invoice-paper.customer-two-invoice .thermal-footer p { font-size:10.2px; }
  .thermal-invoice-paper.customer-two-invoice .thermal-footer p:first-child { font-size:11.2px; }
  .thermal-invoice-paper.customer-two-invoice .customer-two-banner-info span { font-size:10px; line-height:1.35; }
  .thermal-invoice-paper.customer-two-invoice .thermal-summary-panel span { font-size:10.5px; }
  .thermal-invoice-paper.customer-two-invoice .thermal-summary-panel strong { font-size:11.2px; }
  .thermal-invoice-paper.customer-two-invoice .thermal-summary-panel .thermal-summary-total strong { font-size:12.5px; }
  .thermal-invoice-paper.customer-two-transparent-info .customer-two-banner { background:linear-gradient(90deg,transparent 0 26mm,#fff 26mm 100%); }
  .thermal-invoice-paper.customer-two-transparent-info .customer-two-banner-info,.thermal-invoice-paper.customer-two-transparent-info .customer-two-banner-info span,.thermal-invoice-paper.customer-two-transparent-info .customer-two-banner-info span:first-child { color:#111827; }
  .customer-topline { margin:0 0 3px; color:#383c43; font-size:8.4px; line-height:1.25; }
  .customer-main { min-width:0; padding:0; }
  .section-label { margin:0; color:#383c43; font-size:8.4px; font-weight:800; letter-spacing:.04em; text-transform:uppercase; }
  .billed-to-section h2 { margin:0; color:#111827; font-size:14.2px; font-weight:850; letter-spacing:.015em; line-height:1.05; }
  .invoice-customer-balance { display:flex; justify-content:space-between; gap:10px; margin-top:5px; padding:5px var(--invoice-content-inset-x); border:1px solid var(--invoice-border-color); border-radius:var(--invoice-radius); color:#383c43; font-size:8.4px; font-weight:650; }
  .invoice-customer-balance strong { color:#111827; font-weight:850; }
  .customer-contact-line { margin:4px 0 0; color:#374151; font-size:8.7px; font-weight:550; line-height:1.35; }
  .invoice-line-items { margin-top:6px; }
  .invoice-table-wrap { position:relative; width:100%; max-width:100%; min-width:0; margin-top:0; border:var(--invoice-border-width) solid var(--invoice-border-color); border-radius:var(--invoice-radius); background:#fff; overflow:hidden; box-sizing:border-box; }
  .invoice-table { width:100%; max-width:100%; min-width:0; border-collapse:separate; border-spacing:0; table-layout:fixed; border:0; box-sizing:border-box; font-size:8.2px; }
  .invoice-table col:nth-child(1){width:5%!important}.invoice-table col:nth-child(2){width:10%!important}.invoice-table col:nth-child(3){width:24%!important}.invoice-table col:nth-child(4){width:8%!important}.invoice-table col:nth-child(5){width:7%!important}.invoice-table col:nth-child(6){width:8%!important}.invoice-table col:nth-child(7){width:7%!important}.invoice-table col:nth-child(8){width:15%!important}.invoice-table col:nth-child(9){width:16%!important}
  .invoice-table.invoice-table-no-dzn col:nth-child(1){width:5%!important}.invoice-table.invoice-table-no-dzn col:nth-child(2){width:10%!important}.invoice-table.invoice-table-no-dzn col:nth-child(3){width:32%!important}.invoice-table.invoice-table-no-dzn col:nth-child(4){width:8%!important}.invoice-table.invoice-table-no-dzn col:nth-child(5){width:9%!important}.invoice-table.invoice-table-no-dzn col:nth-child(6){width:9%!important}.invoice-table.invoice-table-no-dzn col:nth-child(7){width:12%!important}.invoice-table.invoice-table-no-dzn col:nth-child(8){width:15%!important}
  .invoice-table thead { display:table-header-group; }
  .invoice-table .print-label { display:none; }
  .invoice-table th { padding:4px 5.5px; border:0; border-bottom:var(--invoice-border-width) solid var(--invoice-border-color); background:#dfe3e8; color:#111827; font-size:8.1px; font-weight:750; letter-spacing:.03em; text-align:left; text-transform:capitalize; overflow:hidden; white-space:nowrap; }
  .invoice-table th:first-child{border-top-left-radius:calc(var(--invoice-radius) - 1px)} .invoice-table th:last-child{border-top-right-radius:calc(var(--invoice-radius) - 1px)}
  .invoice-table td { padding:3.5px 5.5px; border:0; border-bottom:var(--invoice-border-width) solid var(--invoice-border-color); color:#111827; font-size:8.1px; overflow:hidden; vertical-align:middle; line-height:1.25; }
  .invoice-table tbody tr { break-inside:avoid; page-break-inside:avoid; }
  .invoice-table tbody tr:last-child td { border-bottom:0; }
  .invoice-table .description { color:#111827; font-size:8.1px; font-weight:700; letter-spacing:.02em; overflow:visible; overflow-wrap:anywhere; white-space:normal; }
  .invoice-table .center{text-align:center}.invoice-table .tabular,.invoice-table .numeric{font-variant-numeric:tabular-nums}.invoice-table .numeric{text-align:right;white-space:nowrap}.invoice-table .amount{font-weight:750;letter-spacing:.02em;color:#000;text-align:right;white-space:nowrap}.invoice-table .row-number{color:#374151;font-size:7.8px;font-weight:750}.invoice-table .muted-value{color:#111827}
  .invoice-table tfoot td { padding:3px 5.5px; border:0; border-top:var(--invoice-border-width) solid var(--invoice-border-color); background:#dfe3e8; color:#111827; font-size:8.1px; font-weight:750; letter-spacing:.02em; }
  .invoice-table tfoot td:first-child{border-bottom-left-radius:calc(var(--invoice-radius) - 1px)}.invoice-table tfoot td:last-child{border-bottom-right-radius:calc(var(--invoice-radius) - 1px)}
  .invoice-column-borders .invoice-table th:not(:last-child),.invoice-column-borders .invoice-table td:not(:last-child){border-right:var(--invoice-border-width) solid var(--invoice-border-color)}
  .invoice-column-borders .invoice-totals-panel,.thermal-invoice-paper.invoice-column-borders .thermal-summary-panel{position:relative}
  .invoice-column-borders .invoice-totals-panel::after,.thermal-invoice-paper.invoice-column-borders .thermal-summary-panel::after{content:"";position:absolute;z-index:1;top:0;bottom:0;left:calc(64% - 2px);border-left:var(--invoice-border-width) solid var(--invoice-border-color);pointer-events:none}
  .invoice-column-borders .invoice-totals-panel .summary-row,.thermal-invoice-paper.invoice-column-borders .thermal-summary-panel>div{grid-template-columns:minmax(0,64%) minmax(0,36%);gap:0}
  .invoice-column-borders .invoice-totals-panel .summary-row>strong,.thermal-invoice-paper.invoice-column-borders .thermal-summary-panel>div>strong{min-width:0;padding-left:8px}
  .invoice-summary { display:flex; justify-content:flex-end; margin-top:6px; gap: 6px; }
  .invoice-summary-single { display:grid; grid-template-columns:minmax(0,64mm); justify-content:end; align-items:start; gap:7px; }
  .invoice-summary-single .invoice-totals-panel { width:100%; }
  .invoice-summary.summary-compact .summary-row { min-height:18px; padding-top:2.5px; padding-bottom:2.5px; font-size:9.4px; }
  .invoice-totals-panel { display:grid; gap:0; width:64mm; max-width:100%; padding:0; border:var(--invoice-border-width) solid var(--invoice-border-color); border-radius:var(--invoice-radius); background:#fff; color:#111827; overflow:hidden; }
  .summary-row { display:grid; grid-template-columns:1fr auto; align-items:center; gap:8px; font-size:10.5px; padding:4.5px 6px; border-bottom:var(--invoice-border-width) solid var(--invoice-border-color); }
  .summary-row:last-child{border-bottom:0}.invoice-totals-panel span{color:#111827;font-size:10.5px;font-weight:700}.invoice-totals-panel strong{color:#000;font-size:11px;font-weight:850;text-align:right;white-space:nowrap}
  .invoice-totals-panel .invoice-emphasis-row{background:#f1f5f9}.invoice-totals-panel .invoice-emphasis-row span,.invoice-totals-panel .invoice-emphasis-row strong{color:#111827;font-weight:750;letter-spacing:.02em}.invoice-totals-panel .invoice-emphasis-row strong{font-weight:800;font-size:11.5px}.invoice-totals-panel .invoice-total-row{margin-top:0;color:#111827;background:#dfe3e8}.invoice-totals-panel .invoice-total-row span,.invoice-totals-panel .invoice-total-row strong{font-weight:750;letter-spacing:.02em}.invoice-totals-panel .invoice-total-row strong{font-weight:800;font-size:11.5px}
  .invoice-paper-footer { position:relative; display:grid; grid-template-columns:1fr auto; align-items:start; gap:8px; margin-top:7px; padding:5px var(--invoice-content-inset-x) 0; border-top:var(--invoice-border-width) solid var(--invoice-border-color); }
  .invoice-paper-footer p{margin:0;line-height:1.3}.invoice-footer-left{display:grid;gap:1px;text-align:left}.invoice-thanks{color:#111827;font-size:7.8px;font-weight:700;letter-spacing:.015em}.invoice-footer-note{color:#6b7280;font-size:7.2px;font-weight:500}.invoice-footer-branding{display:grid;gap:1px;justify-items:end;text-align:right}.invoice-system-credit{color:#111827;font-size:7.8px;font-weight:700;letter-spacing:.015em}.invoice-agency-credit{color:#374151;font-size:7.2px;font-weight:500}

  .thermal-invoice-paper,.thermal-invoice-paper *{box-sizing:border-box}.thermal-invoice-paper{width:80mm;padding:4mm 4mm 5mm;--invoice-content-inset-x:5px;--invoice-border-bleed-x:5px;--invoice-border-color:#383c43;--invoice-border-width:1px;background:#fff;color:#111827;box-shadow:0 1px 2px rgba(17,24,39,.06),0 12px 28px rgba(17,24,39,.12);font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;font-size:10.5px;line-height:1.28;font-variant-numeric:tabular-nums}.thermal-header{position:relative;padding:0 var(--invoice-content-inset-x) 8px;text-align:center}.thermal-header h1{margin:0;color:#111827;font-size:18px;font-weight:850;line-height:1.08}.thermal-urdu{margin:3px 0 0;color:#15181c;font-family:"Noto Nastaliq Urdu","Noto Naskh Arabic",Arial,sans-serif;font-size:12px;font-weight:650;line-height:1.5}.thermal-shop-line{margin:4px 0 0;color:#383c43;font-size:9.5px;font-weight:550}.thermal-salesman-line{margin:4px 0 0;color:#111827;font-size:10.2px;font-weight:800}.thermal-meta{position:relative;display:grid;gap:0;padding:7px var(--invoice-content-inset-x)}.thermal-meta div,.thermal-summary div{display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px;min-height:19px}.thermal-meta span,.thermal-summary span{color:#383c43;font-size:9.9px;font-weight:650}.thermal-meta strong,.thermal-summary strong{color:#111827;font-size:10.9px;font-weight:800;text-align:right;white-space:nowrap}.thermal-customer{position:relative;padding:7px var(--invoice-content-inset-x)}.thermal-label{margin:0 0 3px;color:#383c43;font-size:9px;font-weight:750;letter-spacing:.04em;text-transform:uppercase}.thermal-customer h2{margin:0;color:#111827;font-size:13px;font-weight:850;line-height:1.25}.thermal-customer h2 span{display:inline-block;margin-left:7px;color:#15181c;font-family:"Noto Nastaliq Urdu","Noto Naskh Arabic",Arial,sans-serif;font-size:.78em;font-weight:650;direction:rtl;unicode-bidi:isolate}.thermal-customer p:not(.thermal-label){margin:4px 0 0;color:#383c43;font-size:9.7px;font-weight:550}.thermal-items{position:relative;padding:7px var(--invoice-content-inset-x)}.thermal-items-head,.thermal-item-title,.thermal-item-totals{display:flex;align-items:center;justify-content:space-between;gap:8px}.thermal-items-head{margin-bottom:4px;color:#111827;font-size:9.5px;font-weight:850;letter-spacing:.04em;text-transform:uppercase}.thermal-item{position:relative;padding:6px 0}.thermal-item::before,.thermal-item-totals::before,.thermal-summary div:not(:last-child)::after{content:"";position:absolute;left:calc(var(--invoice-border-bleed-x) * -1);right:calc(var(--invoice-border-bleed-x) * -1);border-top:var(--invoice-border-width) solid var(--invoice-border-color);pointer-events:none}.thermal-item::before,.thermal-item-totals::before{top:0}.thermal-summary div:not(:last-child)::after{bottom:0}.thermal-item-title span{min-width:0;color:#111827;font-size:10.5px;font-weight:800;overflow-wrap:anywhere}.thermal-item-title strong{color:#111827;font-size:10.7px;font-weight:850;white-space:nowrap}.thermal-item-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 8px;margin-top:4px;color:#383c43;font-size:9.3px;font-weight:550}.thermal-item-totals{position:relative;margin-top:2px;padding-top:6px;color:#111827;font-size:10px;font-weight:800}.thermal-summary{position:relative;display:grid;gap:0;padding:7px var(--invoice-content-inset-x)}.thermal-summary div{position:relative}.thermal-summary-strong,.thermal-summary-total{background:#f3f4f6}.thermal-summary-strong span,.thermal-summary-strong strong,.thermal-summary-total span,.thermal-summary-total strong{color:#111827;font-weight:850}.thermal-summary-total strong{font-size:12px}.thermal-footer{padding:7px var(--invoice-content-inset-x) 0;text-align:center}.thermal-footer p{margin:2px 0 0;color:#383c43;font-size:9px;font-weight:550;line-height:1.25}.thermal-footer p:first-child{margin-top:0;color:#111827;font-size:10px;font-weight:750}

  .thermal-summary-single{display:block}.thermal-summary.summary-compact .thermal-summary-panel>div{min-height:15px;padding-top:1px;padding-bottom:1px}
  .thermal-customer-balance { display:grid; grid-template-columns:1fr 1fr; gap:5px; margin:0 0 5px; padding:5px var(--invoice-content-inset-x); border:1px solid var(--invoice-border-color); border-radius:var(--invoice-radius); }
  .thermal-customer-balance div { display:grid; gap:2px; }
  .thermal-customer-balance span { color:#383c43; font-size:8.8px; font-weight:650; }
  .thermal-customer-balance strong { color:#111827; font-size:10px; font-weight:850; }
  .thermal-invoice-paper.customer-two-invoice{--invoice-border-color:var(--customer-brand-border,#5f7890);--invoice-radius:7px}
  .thermal-invoice-paper.customer-two-invoice .thermal-label,.thermal-invoice-paper.customer-two-invoice .thermal-meta strong,.thermal-invoice-paper.customer-two-invoice .thermal-items-head{color:#0f172a}
  .thermal-invoice-paper.customer-two-invoice .thermal-summary-panel{background:rgba(255,255,255,.46)}
  .thermal-invoice-paper.customer-two-invoice .thermal-summary-strong{background:var(--customer-brand-emphasis,rgba(214,226,235,.72))}
  .thermal-invoice-paper.customer-two-invoice .thermal-summary-total{background:var(--customer-brand-total,rgba(169,218,241,.74))}
  .thermal-invoice-paper.customer-two-invoice .thermal-summary-strong span,.thermal-invoice-paper.customer-two-invoice .thermal-summary-strong strong,.thermal-invoice-paper.customer-two-invoice .thermal-summary-total span,.thermal-invoice-paper.customer-two-invoice .thermal-summary-total strong{color:#0f172a}

  @media(max-width:720px){.invoice-preview-stage{padding:10px 6px}.invoice-paper{width:136mm;max-width:none}}

  @media print {
    .invoice-scale-shell{zoom:1!important}
    html,body{margin:0!important;padding:0!important;background:#fff!important;color:#000!important;width:auto!important;height:auto!important;overflow:visible!important}
    *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
    body.printing-invoice>*:not(#invoice-print-clone-root){display:none!important}
    #invoice-print-clone-root{display:block!important;width:100%!important;margin:0!important;padding:0!important;background:#fff!important;overflow:visible!important}
    #invoice-print-clone-root,#invoice-print-clone-root *{visibility:visible!important}
    #invoice-print-clone-root #invoice-print-root{display:block!important;position:static!important;width:100%!important;max-width:100%!important;height:auto!important;min-height:auto!important;max-height:none!important;margin:0!important;padding:0!important;overflow:visible!important;background:#fff!important}
    #invoice-print-clone-root .invoice-preview-stage{display:block!important;width:100%!important;max-width:100%!important;height:auto!important;min-height:auto!important;max-height:none!important;margin:0!important;padding:0!important;border-radius:0!important;background:#fff!important;overflow:visible!important}
    #invoice-print-clone-root .invoice-paper{
      box-sizing:border-box!important;
      width:100%!important; max-width:100%!important;
      margin:0!important; padding:5mm!important;
      --invoice-content-inset-x:3px!important;--invoice-border-bleed-x:3px!important;--invoice-border-color:#383c43!important;--invoice-border-width:1px!important;--invoice-radius:7px!important;
      box-shadow:none!important;overflow:visible!important;background:#fff!important;color:#000!important;transform:none!important;zoom:1!important;break-after:auto!important;page-break-after:auto!important;
    }
    #invoice-print-clone-root .invoice-paper.invoice-print-continuation{height:210mm!important;min-height:210mm!important}
    #invoice-print-clone-root .invoice-print-page.invoice-print-page:not(:last-child){break-after:page!important;page-break-after:always!important}
    #invoice-print-clone-root .invoice-page-number{margin:2px 0 0!important;color:#374151!important;font-size:8.5px!important;line-height:1.1!important;text-align:left!important}
    #invoice-print-clone-root .customer-two-banner{grid-template-rows:25mm!important;min-height:25mm!important;margin-bottom:2mm!important}
    #invoice-print-clone-root .customer-two-watermark{inset:27mm 0 10mm!important}
    #invoice-print-clone-root .invoice-paper.last-copy{break-after:auto!important;page-break-after:auto!important}
    #invoice-print-clone-root .invoice-paper-header,#invoice-print-clone-root .billed-to-section,#invoice-print-clone-root .invoice-paper-footer{padding-left:var(--invoice-content-inset-x)!important;padding-right:var(--invoice-content-inset-x)!important}
    #invoice-print-clone-root .invoice-brand h1{font-size:21px!important;font-weight:850!important;line-height:1!important}.invoice-brand h1{}
    #invoice-print-clone-root .urdu-inline{font-size:.7em!important}.invoice-business-details{}
    #invoice-print-clone-root .invoice-business-details{font-size:8.8px!important;line-height:1.36!important}#invoice-print-clone-root .invoice-salesman-line{font-size:9.1px!important;line-height:1.25!important}#invoice-print-clone-root .invoice-document-type{font-size:9.6px!important}#invoice-print-clone-root .invoice-number-box dt{font-size:8.3px!important}#invoice-print-clone-root .invoice-number-box dd{font-size:9px!important}#invoice-print-clone-root .section-label,#invoice-print-clone-root .customer-topline{font-size:8.4px!important}#invoice-print-clone-root .billed-to-section h2{font-size:14.2px!important;line-height:1.05!important}#invoice-print-clone-root .customer-contact-line{font-size:8.7px!important;line-height:1.35!important}
    #invoice-print-clone-root .invoice-paper-header{border-top:0!important}
    #invoice-print-clone-root .invoice-paper-header::after,#invoice-print-clone-root .invoice-document-type::after,#invoice-print-clone-root .billed-to-section::after{left:calc(var(--invoice-border-bleed-x) * -1)!important;right:calc(var(--invoice-border-bleed-x) * -1)!important;border-top:var(--invoice-border-width) solid var(--invoice-border-color)!important}
    #invoice-print-clone-root .invoice-line-items,#invoice-print-clone-root .invoice-table-wrap,#invoice-print-clone-root .invoice-table,#invoice-print-clone-root .invoice-table tbody{break-inside:auto!important;page-break-inside:auto!important;overflow:visible!important}
    #invoice-print-clone-root .invoice-table-wrap{position:relative!important;width:100%!important;max-width:100%!important;min-width:0!important;border:var(--invoice-border-width) solid var(--invoice-border-color)!important;border-radius:var(--invoice-radius)!important;background:#fff!important;box-sizing:border-box!important;box-decoration-break:clone!important;-webkit-box-decoration-break:clone!important}
    #invoice-print-clone-root .invoice-table{width:100%!important;max-width:100%!important;min-width:0!important;table-layout:fixed!important;border-collapse:collapse!important;border-spacing:0!important;border:0!important;box-sizing:border-box!important}
    #invoice-print-clone-root .invoice-table col:nth-child(1){width:5%!important}#invoice-print-clone-root .invoice-table col:nth-child(2){width:10%!important}#invoice-print-clone-root .invoice-table col:nth-child(3){width:24%!important}#invoice-print-clone-root .invoice-table col:nth-child(4){width:8%!important}#invoice-print-clone-root .invoice-table col:nth-child(5){width:7%!important}#invoice-print-clone-root .invoice-table col:nth-child(6){width:8%!important}#invoice-print-clone-root .invoice-table col:nth-child(7){width:7%!important}#invoice-print-clone-root .invoice-table col:nth-child(8){width:15%!important}#invoice-print-clone-root .invoice-table col:nth-child(9){width:16%!important}
    #invoice-print-clone-root .invoice-table.invoice-table-no-dzn col:nth-child(1){width:5%!important}#invoice-print-clone-root .invoice-table.invoice-table-no-dzn col:nth-child(2){width:10%!important}#invoice-print-clone-root .invoice-table.invoice-table-no-dzn col:nth-child(3){width:32%!important}#invoice-print-clone-root .invoice-table.invoice-table-no-dzn col:nth-child(4){width:8%!important}#invoice-print-clone-root .invoice-table.invoice-table-no-dzn col:nth-child(5){width:9%!important}#invoice-print-clone-root .invoice-table.invoice-table-no-dzn col:nth-child(6){width:9%!important}#invoice-print-clone-root .invoice-table.invoice-table-no-dzn col:nth-child(7){width:12%!important}#invoice-print-clone-root .invoice-table.invoice-table-no-dzn col:nth-child(8){width:15%!important}
    #invoice-print-clone-root .invoice-table th,#invoice-print-clone-root .invoice-table td,#invoice-print-clone-root .invoice-table tfoot td{box-sizing:border-box!important;overflow:hidden!important;text-overflow:clip!important;padding-left:5.5px!important;padding-right:5.5px!important}
    #invoice-print-clone-root .invoice-table th{padding-top:2.5px!important;padding-bottom:2.5px!important}
    #invoice-print-clone-root .invoice-table tbody td,#invoice-print-clone-root .invoice-table tfoot td{padding-top:4px!important;padding-bottom:4px!important}
    #invoice-print-clone-root .customer-two-invoice .summary-row{min-height:17px!important;padding:2.5px 6px!important}
    #invoice-print-clone-root .invoice-table thead{display:table-header-group!important}#invoice-print-clone-root .invoice-table tfoot{display:table-row-group!important;break-inside:avoid!important;page-break-inside:avoid!important}#invoice-print-clone-root .invoice-table th{border:0!important;border-bottom:var(--invoice-border-width) solid var(--invoice-border-color)!important;background:#dfe3e8!important;text-transform:capitalize!important}#invoice-print-clone-root .invoice-table td{border:0!important;border-bottom:var(--invoice-border-width) solid var(--invoice-border-color)!important}#invoice-print-clone-root .invoice-table tbody tr,#invoice-print-clone-root .invoice-table tfoot tr{break-inside:avoid!important;page-break-inside:avoid!important}#invoice-print-clone-root .invoice-table tbody tr:last-child td{border-bottom:0!important}#invoice-print-clone-root .invoice-table tfoot td{border:0!important;border-top:var(--invoice-border-width) solid var(--invoice-border-color)!important;background:#dfe3e8!important}
    #invoice-print-clone-root .invoice-column-borders .invoice-table th:not(:last-child),#invoice-print-clone-root .invoice-column-borders .invoice-table td:not(:last-child){border-right:var(--invoice-border-width) solid var(--invoice-border-color)!important}
    #invoice-print-clone-root .invoice-column-borders .invoice-totals-panel,#invoice-print-clone-root .thermal-invoice-paper.invoice-column-borders .thermal-summary-panel{position:relative!important}
    #invoice-print-clone-root .invoice-column-borders .invoice-totals-panel::after,#invoice-print-clone-root .thermal-invoice-paper.invoice-column-borders .thermal-summary-panel::after{content:""!important;position:absolute!important;z-index:1!important;top:0!important;bottom:0!important;left:calc(64% - 2px)!important;border-left:var(--invoice-border-width) solid var(--invoice-border-color)!important;pointer-events:none!important}
    #invoice-print-clone-root .invoice-column-borders .invoice-totals-panel .summary-row,#invoice-print-clone-root .thermal-invoice-paper.invoice-column-borders .thermal-summary-panel>div{grid-template-columns:minmax(0,64%) minmax(0,36%)!important;gap:0!important}
    #invoice-print-clone-root .invoice-column-borders .invoice-totals-panel .summary-row>strong,#invoice-print-clone-root .thermal-invoice-paper.invoice-column-borders .thermal-summary-panel>div>strong{min-width:0!important;padding-left:8px!important}
    #invoice-print-clone-root .invoice-totals-panel{border:var(--invoice-border-width) solid var(--invoice-border-color)!important;border-radius:var(--invoice-radius)!important;overflow:hidden!important}#invoice-print-clone-root .summary-row{border-bottom:var(--invoice-border-width) solid var(--invoice-border-color)!important;font-size:9.2px!important}#invoice-print-clone-root .summary-row:last-child{border-bottom:0!important}#invoice-print-clone-root .invoice-totals-panel span{font-size:9.2px!important}#invoice-print-clone-root .invoice-totals-panel strong{font-size:9.7px!important}#invoice-print-clone-root .invoice-totals-panel .invoice-emphasis-row strong{font-size:10.1px!important}#invoice-print-clone-root .invoice-totals-panel .invoice-total-row strong{font-size:10.2px!important}
    #invoice-print-clone-root .invoice-paper-footer{border-top:var(--invoice-border-width) solid var(--invoice-border-color)!important}#invoice-print-clone-root .invoice-thanks,#invoice-print-clone-root .invoice-system-credit{font-size:7.8px!important}#invoice-print-clone-root .invoice-footer-note,#invoice-print-clone-root .invoice-agency-credit{font-size:7.2px!important}#invoice-print-clone-root .invoice-summary,#invoice-print-clone-root .invoice-totals-panel,#invoice-print-clone-root .invoice-paper-footer{break-inside:avoid!important;page-break-inside:avoid!important}
    #invoice-print-clone-root .invoice-summary-two-column{grid-template-columns:repeat(2,minmax(0,1fr))!important;width:100%!important;gap:7px!important;justify-content:stretch!important}
    #invoice-print-clone-root .invoice-summary-two-column .invoice-totals-panel{width:100%!important;max-width:none!important}
    #invoice-print-clone-root .invoice-summary-single{display:grid!important;grid-template-columns:minmax(0,64mm)!important;width:100%!important;gap:7px!important;justify-content:end!important}
    #invoice-print-clone-root .invoice-summary-single .invoice-totals-panel{width:100%!important;max-width:none!important}
    #invoice-print-clone-root .customer-two-invoice{--invoice-border-color:var(--customer-brand-border,#5f7890)!important;--invoice-radius:7px!important}
    #invoice-print-clone-root .customer-two-invoice .invoice-table-wrap,#invoice-print-clone-root .customer-two-invoice .invoice-totals-panel{border-color:var(--customer-brand-border,#5f7890)!important;background:rgba(255,255,255,.46)!important}
    #invoice-print-clone-root .customer-two-invoice .invoice-table th{border-color:var(--customer-brand-dark,#073763)!important;background:var(--customer-brand-dark,#073763)!important;color:#fff!important;text-transform:uppercase!important}
    #invoice-print-clone-root .customer-two-light-table-header .invoice-table th{border-color:var(--customer-brand-border,#5f7890)!important;background:var(--customer-brand-soft,#e7edf4)!important;color:#111827!important}
    #invoice-print-clone-root .customer-two-invoice .invoice-table td{border-color:var(--customer-brand-border,#5f7890)!important}
    #invoice-print-clone-root .customer-two-invoice .invoice-table tbody tr:nth-child(even) td{background:rgba(255,255,255,.38)!important}
    #invoice-print-clone-root .customer-two-invoice .invoice-table tfoot td{border-color:var(--customer-brand-border,#5f7890)!important;background:var(--customer-brand-soft,rgba(190,226,244,.72))!important;color:var(--customer-brand-dark,#073763)!important}
    #invoice-print-clone-root .customer-two-invoice .summary-row{border-color:var(--customer-brand-border,#5f7890)!important}
    #invoice-print-clone-root .customer-two-invoice .invoice-totals-panel .invoice-emphasis-row{background:var(--customer-brand-emphasis,rgba(214,226,235,.72))!important}
    #invoice-print-clone-root .customer-two-invoice .invoice-totals-panel .invoice-total-row{background:var(--customer-brand-total,rgba(169,218,241,.74))!important}
    #invoice-print-clone-root .customer-two-invoice .invoice-totals-panel .invoice-emphasis-row span,#invoice-print-clone-root .customer-two-invoice .invoice-totals-panel .invoice-emphasis-row strong,#invoice-print-clone-root .customer-two-invoice .invoice-totals-panel .invoice-total-row span,#invoice-print-clone-root .customer-two-invoice .invoice-totals-panel .invoice-total-row strong{color:#0f172a!important}
    #invoice-print-clone-root .customer-two-invoice .billed-to-section::after,#invoice-print-clone-root .customer-two-invoice .invoice-document-type::after,#invoice-print-clone-root .customer-two-invoice .invoice-paper-footer{border-color:var(--customer-brand-border,#5f7890)!important}
    #invoice-print-clone-root .customer-two-transparent-info .customer-two-banner{background:linear-gradient(90deg,transparent 0 42mm,#fff 42mm 100%)!important}
    #invoice-print-clone-root .thermal-invoice-paper.customer-two-transparent-info .customer-two-banner{background:linear-gradient(90deg,transparent 0 26mm,#fff 26mm 100%)!important}
    #invoice-print-clone-root .customer-two-transparent-info .customer-two-banner-info,#invoice-print-clone-root .customer-two-transparent-info .customer-two-banner-info span,#invoice-print-clone-root .customer-two-transparent-info .customer-two-banner-info span:first-child{color:#111827!important}
    #invoice-print-clone-root .customer-two-invoice .section-label,#invoice-print-clone-root .customer-two-invoice .invoice-thanks,#invoice-print-clone-root .customer-two-invoice .invoice-system-credit,#invoice-print-clone-root .customer-two-invoice-meta .invoice-document-type{color:var(--customer-brand-primary,#0b74b7)!important}#invoice-print-clone-root .customer-two-invoice .billed-to-section h2{color:var(--customer-brand-dark,#073763)!important}
    #invoice-print-clone-root .invoice-paper.customer-two-invoice .customer-two-banner-info span,#invoice-print-clone-root .invoice-paper.customer-two-invoice .customer-two-banner-identity>span:not(.customer-two-banner-urdu),#invoice-print-clone-root .invoice-paper.customer-two-invoice .invoice-business-details,#invoice-print-clone-root .invoice-paper.customer-two-invoice .invoice-salesman-line,#invoice-print-clone-root .invoice-paper.customer-two-invoice .invoice-document-type,#invoice-print-clone-root .invoice-paper.customer-two-invoice .invoice-number-box dt,#invoice-print-clone-root .invoice-paper.customer-two-invoice .invoice-number-box dd,#invoice-print-clone-root .invoice-paper.customer-two-invoice .customer-topline,#invoice-print-clone-root .invoice-paper.customer-two-invoice .section-label,#invoice-print-clone-root .invoice-paper.customer-two-invoice .billed-to-section h2,#invoice-print-clone-root .invoice-paper.customer-two-invoice .customer-contact-line{font-size:8.1px!important}
    #invoice-print-clone-root .invoice-paper.customer-two-invoice .invoice-thanks,#invoice-print-clone-root .invoice-paper.customer-two-invoice .invoice-system-credit{font-size:9px!important}#invoice-print-clone-root .invoice-paper.customer-two-invoice .invoice-footer-note{font-size:7.6px!important}#invoice-print-clone-root .invoice-paper.customer-two-invoice .invoice-agency-credit{font-size:8.5px!important}#invoice-print-clone-root .invoice-paper.customer-two-invoice .invoice-totals-panel span{font-size:10px!important}#invoice-print-clone-root .invoice-paper.customer-two-invoice .invoice-totals-panel strong{font-size:11px!important}#invoice-print-clone-root .invoice-paper.customer-two-invoice .invoice-totals-panel .invoice-emphasis-row strong{font-size:11.4px!important}#invoice-print-clone-root .invoice-paper.customer-two-invoice .invoice-totals-panel .invoice-total-row strong{font-size:11.8px!important}
    #invoice-print-clone-root .invoice-paper.customer-two-invoice .customer-topline,#invoice-print-clone-root .invoice-paper.customer-two-invoice .section-label,#invoice-print-clone-root .invoice-paper.customer-two-invoice .customer-two-invoice-meta .invoice-document-type,#invoice-print-clone-root .invoice-paper.customer-two-invoice .customer-two-invoice-meta .invoice-number-box dt,#invoice-print-clone-root .invoice-paper.customer-two-invoice .customer-two-invoice-meta .invoice-number-box dd{font-size:9.2px!important}
    #invoice-print-clone-root .invoice-paper.customer-two-invoice .billed-to-section h2,#invoice-print-clone-root .invoice-paper.customer-two-invoice .billed-to-section h2 .urdu-inline{font-size:14px!important;line-height:1.05!important}
    #invoice-print-clone-root .invoice-paper.customer-two-invoice .customer-contact-line{margin-top:1px!important;font-size:11px!important;line-height:1.25!important}
    #invoice-print-clone-root .invoice-paper.customer-two-invoice .customer-two-banner-info span{font-size:9.2px!important;line-height:1.35!important}
    #invoice-print-clone-root .thermal-invoice-paper{width:80mm!important;max-width:none!important;height:auto!important;min-height:auto!important;max-height:none!important;margin:0!important;padding:4mm 4mm 5mm!important;--invoice-border-color:#383c43!important;--invoice-border-width:1px!important;box-shadow:none!important;overflow:visible!important;background:#fff!important;color:#000!important;transform:none!important;zoom:1!important;break-after:auto!important;page-break-after:auto!important}
    #invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice{--invoice-border-color:var(--customer-brand-border,#5f7890)!important;--invoice-radius:7px!important}
    #invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-summary-panel{background:rgba(255,255,255,.46)!important}
    #invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-summary-strong{background:var(--customer-brand-emphasis,rgba(214,226,235,.72))!important}
    #invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-summary-total{background:var(--customer-brand-total,rgba(169,218,241,.74))!important}
    #invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .customer-two-banner-info span,#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .customer-two-banner-identity>span:not(.customer-two-banner-urdu),#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-shop-line,#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-salesman-line,#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-meta span,#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-meta strong,#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-label,#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-customer h2,#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-customer p:not(.thermal-label),#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-items-head,#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-item-title span,#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-item-title strong,#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-item-grid,#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-item-totals{font-size:9.3px!important}
    #invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-footer p{font-size:10.2px!important}#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-footer p:first-child{font-size:11.2px!important}#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-summary-panel span{font-size:10.5px!important}#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-summary-panel strong{font-size:11.2px!important}#invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .thermal-summary-panel .thermal-summary-total strong{font-size:12.5px!important}
    #invoice-print-clone-root .thermal-invoice-paper.customer-two-invoice .customer-two-banner-info span{font-size:10px!important;line-height:1.35!important}
  }

  .invoice-summary-two-column{display:grid;grid-template-columns:repeat(2,minmax(0,64mm));justify-content:end;align-items:start;gap:7px}.invoice-summary-two-column .invoice-totals-panel{width:100%}.invoice-summary-single .invoice-totals-panel{width:100%}
  .thermal-summary-two-column{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:7px}.thermal-summary-single .thermal-summary-panel{width:50%;margin-left:auto}.thermal-summary-panel{display:block!important;min-width:0;overflow:hidden;border:var(--invoice-border-width) solid var(--invoice-border-color);border-radius:var(--invoice-radius);background:#fff}.thermal-summary-panel>div{padding:2px 4px;gap:3px}.thermal-summary-panel>div:not(:last-child)::after{left:0;right:0}.thermal-summary-panel span{min-width:0;font-size:9px}.thermal-summary-panel strong{font-size:9.6px}.thermal-summary-panel .thermal-summary-total strong{font-size:10.4px}
`;

function injectPrintStyle(printMode = "a5") {
  const existingStyle = document.getElementById("invoice-print-style");
  if (existingStyle) {
    existingStyle.textContent = getPrintStyle(printMode);
    return;
  }
  const style = document.createElement("style");
  style.id = "invoice-print-style";
  style.textContent = getPrintStyle(printMode);
  document.head.appendChild(style);
}
function removePrintClone() {
  document.getElementById("invoice-print-clone-root")?.remove();
  document.body.classList.remove("printing-invoice");
}

export function InvoicePrintPreview({
  invoice,
  businessName = "",
  business = {},
  printMode = "a5",
  customerVariant = "customer-1",
  documentType = "Sales Invoice",
  partyLabel = "Billed To",
  numberLabel = "Invoice No",
  summarySettings,
  summaryLabels = {},
}) {
  const stageRef = useRef(null);
  const [previewScale, setPreviewScale] = useState(1);
  const resolvedCustomerVariant =
    business?.custom_invoice_enabled === true &&
    customerVariant === "customer-2"
      ? "customer-2"
      : "customer-1";
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const naturalWidth = printMode === "thermal" ? 302 : 514;
    const updateScale = () =>
      setPreviewScale(
        Math.min(1, Math.max(0.45, (stage.clientWidth - 24) / naturalWidth)),
      );
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [printMode]);
  return (
    <div
      id="invoice-print-root"
      className={`invoice-print-root invoice-print-${printMode} print-mode-${printMode}`}
    >
      <div ref={stageRef} className="invoice-preview-stage">
        <div className="invoice-scale-shell" style={{ zoom: previewScale }}>
          {printMode === "thermal" ? (
            <ThermalInvoicePaper
              invoice={invoice}
              businessName={businessName}
              business={business}
              customerVariant={resolvedCustomerVariant}
              documentType={documentType}
              partyLabel={partyLabel}
              numberLabel={numberLabel}
              summarySettings={summarySettings}
              summaryLabels={summaryLabels}
            />
          ) : (
            <InvoicePaper
              invoice={invoice}
              businessName={businessName}
              business={business}
              customerVariant={resolvedCustomerVariant}
              documentType={documentType}
              partyLabel={partyLabel}
              numberLabel={numberLabel}
              summarySettings={summarySettings}
              summaryLabels={summaryLabels}
            />
          )}
        </div>
      </div>
    </div>
  );
}
export { InvoicePaper };
export default function InvoicePreviewModal({
  isOpen,
  onClose,
  invoice,
  loading = false,
  business = {},
  businessName = "",
  documentType = "Sales Invoice",
  partyLabel = "Billed To",
  numberLabel = "Invoice No",
  summarySettings,
  summaryLabels = {},
}) {
  const [printMode, setPrintMode] = useState("a5");
  const customizedInvoiceEnabled = business?.custom_invoice_enabled === true;
  const activeCustomerVariant = customizedInvoiceEnabled
    ? "customer-2"
    : "customer-1";
  useEffect(() => {
    injectPrintStyle(printMode);
  }, [printMode]);
  useEffect(
    () => () => {
      removePrintClone();
    },
    [],
  );
  const handlePrintInvoice = () => {
    const source = document.getElementById("invoice-print-root");
    if (!source) {
      window.print();
      return;
    }
    removePrintClone();
    const printContainer = document.createElement("div");
    printContainer.id = "invoice-print-clone-root";
    printContainer.appendChild(source.cloneNode(true));
    document.body.appendChild(printContainer);
    document.body.classList.add("printing-invoice");
    const cleanup = () => {
      removePrintClone();
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.setTimeout(() => window.print(), 0);
    window.setTimeout(cleanup, 2000);
  };
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${documentType} Preview`}
      subtitle={
        printMode === "thermal"
          ? "80mm thermal printer preview"
          : "Adaptive A4 / A5 LaserJet print preview"
      }
      maxWidth="max-w-5xl"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className="relative grid w-full grid-cols-2 rounded-xl border border-gray-300 bg-gray-100 p-1 sm:w-[270px]">
            <motion.span
              animate={{ x: printMode === "thermal" ? "100%" : "0%" }}
              transition={{ type: "spring", stiffness: 500, damping: 36 }}
              className="absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm ring-1 ring-gray-200"
            />
            <button
              type="button"
              onClick={() => setPrintMode("a5")}
              className={`relative z-10 flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold transition sm:flex-none ${printMode === "a5" ? "text-gray-950" : "text-gray-500 hover:text-gray-800"}`}
            >
              LaserJet A4/A5
            </button>
            <button
              type="button"
              onClick={() => setPrintMode("thermal")}
              className={`relative z-10 flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold transition sm:flex-none ${printMode === "thermal" ? "text-gray-950" : "text-gray-500 hover:text-gray-800"}`}
            >
              Thermal 80mm
            </button>
          </div>
          <div className="flex w-full flex-col items-stretch gap-1 sm:w-auto sm:items-end">
            {printMode === "a5" && (
              <p className="text-xs text-gray-400">
                Choose A4 or A5 in the print dialog. The document keeps equal
                safe margins on all sides.
              </p>
            )}
            <div className="flex gap-2.5 [&>button]:flex-1 sm:[&>button]:flex-none">
              <Button variant="secondary" outline icon={X} onClick={onClose}>
                Close
              </Button>
              <Button
                icon={Printer}
                onClick={handlePrintInvoice}
                disabled={!invoice || loading}
              >
                Print {printMode === "thermal" ? "Thermal" : documentType}
              </Button>
            </div>
          </div>
        </div>
      }
    >
      {loading && (
        <div className="py-16 text-center text-sm text-gray-400">
          Loading invoice...
        </div>
      )}
      {!loading && !invoice && (
        <div className="py-16 text-center text-sm text-gray-400">
          No invoice data available.
        </div>
      )}
      {!loading && invoice && (
        <InvoicePrintPreview
          key={activeCustomerVariant}
          invoice={invoice}
          business={business}
          businessName={businessName}
          printMode={printMode}
          customerVariant={activeCustomerVariant}
          documentType={documentType}
          partyLabel={partyLabel}
          numberLabel={numberLabel}
          summarySettings={summarySettings}
          summaryLabels={summaryLabels}
        />
      )}
    </Modal>
  );
}
