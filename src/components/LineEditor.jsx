// src/components/LineEditor.jsx
// Lines for a quote or an invoice: description, quantity, unit, price before VAT and VAT rate,
// with the totals as you type. The rows go to the server as JSON in one hidden field, "rows".
"use client";

import { useState } from "react";
import { formatMoney, fill } from "@/lib/format";
import { parseKr, parseQuantity, rowsToLines, totals, VAT_RATES } from "@/lib/money";

const blank = (vatRate) => ({ description: "", quantity: "1", unit: "", price: "", vatRate: String(vatRate) });

export function LineEditor({ initial, o, lang, vatRegistered = true, badRows = [] }) {
  const defaultRate = vatRegistered ? 25 : 0;
  const [rows, setRows] = useState(() => (initial?.length ? initial : [blank(defaultRate)]));
  const set = (i, key, value) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [key]: value } : r)));
  const { lines, bad } = rowsToLines(rows);
  const sum = totals(lines);
  const flagged = new Set([...badRows, ...bad.filter((i) => rows[i].description && rows[i].price)]);
  const cell = "w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
  const L = o.lines;

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-slate-700">{L.title}</legend>
      <input type="hidden" name="rows" value={JSON.stringify(rows)} />
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full min-w-[40rem] text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th scope="col" className="px-2 py-2 font-medium">{L.description}</th>
              <th scope="col" className="w-20 px-2 py-2 font-medium">{L.quantity}</th>
              <th scope="col" className="w-20 px-2 py-2 font-medium">{L.unit}</th>
              <th scope="col" className="w-28 px-2 py-2 font-medium">{L.price}</th>
              {vatRegistered ? <th scope="col" className="w-20 px-2 py-2 font-medium">{L.vat}</th> : null}
              <th scope="col" className="w-28 px-2 py-2 text-right font-medium">{L.amount}</th>
              <th scope="col" className="w-10"><span className="sr-only">{L.remove}</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const q = parseQuantity(r.quantity || "1");
              const p = parseKr(r.price);
              const amount = q !== null && p !== null ? Math.round(q * p) : null;
              const n = i + 1;
              return (
                <tr key={i} className={`border-t border-slate-100 align-top ${flagged.has(i) ? "bg-red-50" : ""}`}>
                  <td className="px-2 py-1.5"><input aria-label={`${L.description} ${n}`} value={r.description} maxLength={300} onChange={(e) => set(i, "description", e.target.value)} className={cell} /></td>
                  <td className="px-2 py-1.5"><input aria-label={`${L.quantity} ${n}`} inputMode="decimal" value={r.quantity} onChange={(e) => set(i, "quantity", e.target.value)} className={`${cell} text-right ${r.quantity && q === null ? "border-red-400" : ""}`} /></td>
                  <td className="px-2 py-1.5"><input aria-label={`${L.unit} ${n}`} value={r.unit} maxLength={20} placeholder={L.unitPlaceholder} onChange={(e) => set(i, "unit", e.target.value)} className={cell} /></td>
                  <td className="px-2 py-1.5"><input aria-label={`${L.price} ${n}`} inputMode="decimal" value={r.price} placeholder="0" onChange={(e) => set(i, "price", e.target.value)} className={`${cell} text-right ${r.price && p === null ? "border-red-400" : ""}`} /></td>
                  {vatRegistered ? (
                    <td className="px-2 py-1.5">
                      <select aria-label={`${L.vat} ${n}`} value={r.vatRate} onChange={(e) => set(i, "vatRate", e.target.value)} className={cell}>
                        {VAT_RATES.map((v) => <option key={v} value={v}>{v} %</option>)}
                      </select>
                    </td>
                  ) : null}
                  <td className="px-2 py-2.5 text-right tabular-nums whitespace-nowrap">{amount === null ? "–" : formatMoney(amount, lang)}</td>
                  <td className="px-1 py-1.5 text-center">
                    <button type="button" aria-label={fill(L.removeRow, { n })} onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((_, j) => j !== i) : [blank(defaultRate)]))} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600">✕</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <button type="button" onClick={() => setRows((rs) => [...rs, blank(defaultRate)])} className="rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:border-brand hover:text-brand">+ {L.add}</button>
        <dl className="min-w-56 space-y-1 text-sm" aria-live="polite">
          <div className="flex justify-between gap-6"><dt className="text-slate-500">{L.net}</dt><dd className="tabular-nums">{formatMoney(sum.net, lang)}</dd></div>
          {sum.byRate.filter((r) => r.rate > 0).map((r) => (
            <div key={r.rate} className="flex justify-between gap-6"><dt className="text-slate-500">{fill(L.vatAt, { rate: r.rate })}</dt><dd className="tabular-nums">{formatMoney(r.vat, lang)}</dd></div>
          ))}
          <div className="flex justify-between gap-6 border-t border-slate-200 pt-1 font-semibold"><dt>{L.total}</dt><dd className="tabular-nums">{formatMoney(sum.gross, lang)} kr</dd></div>
        </dl>
      </div>
      <p className="mt-1 text-xs text-slate-500">{vatRegistered ? L.hint : L.hintNoVat}</p>
    </fieldset>
  );
}
