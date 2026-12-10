import { formatNumbers } from "../../utils";
import Amount from "../Amount";
import { buildInvoiceSummaryRows, normalizeSummarySettings, splitSummaryRows } from "./invoiceSummary";

const grossForArticle = (article) => {
  const explicitGross = Number(article?.gross_amount || 0);
  return Number.isFinite(explicitGross) && explicitGross > 0 ? explicitGross : Number(article?.pcs || 0) * Number(article?.rate || 0);
};
const displayDiscount = (article) => {
  const raw = String(article?.discount || "").trim();
  if (raw) return raw;
  return Number(article?.discount_amount || 0) > 0 ? formatNumbers(article.discount_amount, 1) : "-";
};
const renderSummaryValue = (row) => {
  if (row.type === "text") return row.value;
  if (row.type === "number") return `${row.numericValue < 0 ? "-" : ""}${formatNumbers(Math.abs(row.numericValue), 1)}`;
  return <Amount value={row.numericValue} decimals={1} />;
};

export default function InvoiceTable({ articles = [], totalsArticles = articles, rowOffset = 0, showTotals = true, showSummary = true, invoice = null, totalAmount = 0, summarySettings = {}, summaryLabels = {}, showDzn = true }) {
  const totalDzn = totalsArticles.reduce((sum, article) => sum + Number(article?.dzn || 0), 0);
  const totalPcs = totalsArticles.reduce((sum, article) => sum + Number(article?.pcs || 0), 0);
  const lineGrossAmount = totalsArticles.reduce((sum, article) => sum + grossForArticle(article), 0);
  const lineFinalAmount = totalsArticles.reduce((sum, article) => sum + Number(article?.amount || 0), 0);
  const grossAmount = Number(invoice?.gross_amount || lineGrossAmount);
  const percentDiscountAmount = Number(invoice?.percent_discount_amount ?? 0);
  const rupeeDiscountAmount = Number(invoice?.rupee_discount_amount ?? 0);
  const totalDiscountAmount = Number(invoice?.total_discount_amount ?? percentDiscountAmount + rupeeDiscountAmount);
  const netAmount = Number(invoice?.net_amount ?? Math.max(0, grossAmount - totalDiscountAmount));
  const salesReturnAmount = Number(invoice?.sales_return?.total_amount ?? invoice?.sales_return_amount ?? 0);
  const salesReturnPcs = Number(invoice?.sales_return?.total_pcs ?? 0);
  const paymentMethod = String(invoice?.payment?.method || "").trim();
  const receivedAmount = Number(invoice?.received_amount ?? 0);
  const payableAmount = Number(invoice?.total_amount ?? totalAmount);
  const balanceAmount = Number(invoice?.balance_amount ?? Math.max(0, payableAmount - receivedAmount));
  const returnAmount = Number(invoice?.return_amount ?? Math.max(0, receivedAmount - payableAmount));
  const settings = normalizeSummarySettings(summarySettings);
  const summaryRows = buildInvoiceSummaryRows({ invoice, settings, grossAmount, percentDiscountAmount, rupeeDiscountAmount, alterationAmount: Number(invoice?.alteration_amount || 0), netAmount, salesReturnAmount, salesReturnPcs, receivedAmount, paymentMethod, payableAmount, balanceAmount, returnAmount });
  const summaryGroups = splitSummaryRows(summaryRows, settings.summary_layout);
  const columnWidths = showDzn
    ? ["5%", "10%", "24%", "8%", "7%", "8%", "7%", "15%", "16%"]
    : ["5%", "10%", "32%", "8%", "9%", "9%", "12%", "15%"];

  return <div className="invoice-line-items">
    <div className="invoice-table-wrap">
      <table className={`invoice-table ${showDzn ? "" : "invoice-table-no-dzn"}`}>
        <colgroup>{columnWidths.map((width, index) => <col key={index} style={{ width }} />)}</colgroup>
        <thead><tr><th>NO</th><th className="center">SIZE</th><th><span className="screen-label">DESCRIPTION</span><span className="print-label">DESC</span></th>{showDzn && <th className="numeric">DZN</th>}<th className="numeric">PCS</th><th className="numeric">RATE</th><th className="numeric">DISC</th><th className="numeric">GROSS</th><th className="numeric"><span className="screen-label">AMOUNT</span><span className="print-label">AMT</span></th></tr></thead>
        <tbody>{articles.map((article, index) => <tr key={article?._key || article?._id || index}><td className="row-number">{String(rowOffset + index + 1).padStart(2, "0")}</td><td className="center">{article?.size || "-"}</td><td className="description">{article?.description || "-"}</td>{showDzn && <td className="numeric tabular">{formatNumbers(article?.dzn, 1)}</td>}<td className="numeric tabular">{formatNumbers(article?.pcs, 0)}</td><td className="numeric">{formatNumbers(article?.rate, 1)}</td><td className="numeric muted-value">{displayDiscount(article)}</td><td className="numeric muted-value">{formatNumbers(grossForArticle(article), 1)}</td><td className="numeric amount">{formatNumbers(article?.amount, 1)}</td></tr>)}</tbody>
        {showTotals && <tfoot><tr><td colSpan={3}>Totals</td>{showDzn && <td className="numeric tabular">{formatNumbers(totalDzn, 1)}</td>}<td className="numeric tabular">{formatNumbers(totalPcs, 0)}</td><td /><td /><td className="numeric">{formatNumbers(lineGrossAmount, 1)}</td><td className="numeric amount">{formatNumbers(lineFinalAmount, 1)}</td></tr></tfoot>}
      </table>
    </div>
    {showSummary && <div className={`invoice-summary invoice-summary-${settings.summary_layout} ${settings.summary_compact ? "summary-compact" : ""}`}>
      {summaryGroups.map((group, groupIndex) => <div className="invoice-totals-panel" key={groupIndex}>
        {group.map((row) => <div className={`summary-row ${row.tone ? `invoice-${row.tone}-row` : ""}`} key={row.key}><span>{summaryLabels[row.key] || row.label}</span><strong>{renderSummaryValue(row, Amount, formatNumbers)}</strong></div>)}
      </div>)}
    </div>}
  </div>;
}
