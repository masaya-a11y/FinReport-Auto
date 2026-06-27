import type { PlRow } from "@/lib/types";
import { fmtYen, fmtDiff, fmtRate, trendClass } from "@/lib/format";

// 費用系の行（増加=悪化なので色を反転）
const COST_LABELS = new Set(["売上原価", "販管費", "営業外費用"]);

export default function PLSummaryTable({ rows }: { rows: PlRow[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
      <table className="w-full text-sm tabular">
        <thead>
          <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
            <th className="text-left font-medium px-4 py-3">項目</th>
            <th className="text-right font-medium px-4 py-3">今期</th>
            <th className="text-right font-medium px-4 py-3">前期</th>
            <th className="text-right font-medium px-4 py-3">増減額</th>
            <th className="text-right font-medium px-4 py-3">増減率</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const invert = COST_LABELS.has(r.label);
            return (
              <tr
                key={r.label}
                className={
                  r.isSubtotal
                    ? "bg-gray-50/70 font-semibold border-t border-gray-200"
                    : "border-t border-gray-100"
                }
              >
                <td className="px-4 py-2.5 text-gray-800">{r.label}</td>
                <td className="px-4 py-2.5 text-right">{fmtYen(r.current)}</td>
                <td className="px-4 py-2.5 text-right text-gray-500">
                  {fmtYen(r.previous)}
                </td>
                <td className={`px-4 py-2.5 text-right ${trendClass(r.diff, invert)}`}>
                  {fmtDiff(r.diff)}
                </td>
                <td className={`px-4 py-2.5 text-right ${trendClass(r.diff, invert)}`}>
                  {fmtRate(r.diffRate)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="px-4 py-2 text-xs text-gray-400">単位: 円（税抜）</p>
    </div>
  );
}
