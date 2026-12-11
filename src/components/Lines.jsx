// src/components/Lines.jsx
// The lines and totals of a quote or an invoice, as the customer sees them.
import { fill, formatMoney, formatQuantity, kr, lineNet } from "@/lib/format";

export function Lines({ lines, totals, t, lang }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 text-slate-500">
          <tr>
            <th scope="col" className="py-2 pr-3 font-medium">{t.table.description}</th>
            <th scope="col" className="py-2 pr-3 text-right font-medium">{t.table.quantity}</th>
            <th scope="col" className="hidden py-2 pr-3 text-right font-medium sm:table-cell">{t.table.price}</th>
            <th scope="col" className="py-2 text-right font-medium">{t.table.amount}</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i} className="border-b border-slate-100">
              <td className="py-2 pr-3">{l.description}</td>
              <td className="py-2 pr-3 text-right whitespace-nowrap">
                {formatQuantity(l.quantity, lang)} {l.unit ?? ""}
              </td>
              <td className="hidden py-2 pr-3 text-right whitespace-nowrap sm:table-cell">{formatMoney(l.unitPrice, lang)}</td>
              <td className="py-2 text-right whitespace-nowrap">{formatMoney(lineNet(l), lang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="mt-3 ml-auto max-w-xs space-y-1 text-sm">
        <div className="flex justify-between">
          <dt className="text-slate-500">{t.table.net}</dt>
          <dd>{formatMoney(totals.net, lang)}</dd>
        </div>
        {totals.byRate.filter((r) => r.rate > 0).map((r) => (
          <div key={r.rate} className="flex justify-between">
            <dt className="text-slate-500">{fill(t.table.vat, { rate: r.rate })}</dt>
            <dd>{formatMoney(r.vat, lang)}</dd>
          </div>
        ))}
        <div className="flex justify-between border-t border-slate-200 pt-1 text-base font-bold">
          <dt>{t.table.total}</dt>
          <dd>{kr(totals.gross, lang)}</dd>
        </div>
      </dl>
    </div>
  );
}
