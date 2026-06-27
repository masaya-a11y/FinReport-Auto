"use client";

import { useState } from "react";
import type { DrilldownRow, VarianceDecomposition } from "@/lib/types";
import { fmtYen, fmtDiff, fmtRate, trendClass } from "@/lib/format";
import VarianceChart from "./VarianceChart";

type Axis = "region" | "product";

export default function DrilldownView({
  byRegion,
  byProduct,
  variance,
}: {
  byRegion: DrilldownRow[];
  byProduct: DrilldownRow[];
  variance: VarianceDecomposition;
}) {
  const [axis, setAxis] = useState<Axis>("region");
  const rows = axis === "region" ? byRegion : byProduct;
  const chartData = rows.map((r) => ({ label: r.key, value: r.diff }));

  return (
    <div className="space-y-6">
      {/* 軸切替 */}
      <div className="inline-flex rounded-lg border border-gray-200 bg-white p-1">
        <TabButton active={axis === "region"} onClick={() => setAxis("region")}>
          地域別
        </TabButton>
        <TabButton active={axis === "product"} onClick={() => setAxis("product")}>
          商品別
        </TabButton>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 寄与度チャート */}
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <h3 className="font-semibold text-gray-800 mb-3">
            {axis === "region" ? "地域別" : "商品別"} 売上増減（寄与度）
          </h3>
          <VarianceChart data={chartData} />
        </div>

        {/* 明細テーブル */}
        <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
          <table className="w-full text-sm tabular">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                <th className="text-left font-medium px-4 py-3">
                  {axis === "region" ? "地域" : "商品"}
                </th>
                <th className="text-right font-medium px-4 py-3">今期</th>
                <th className="text-right font-medium px-4 py-3">前期</th>
                <th className="text-right font-medium px-4 py-3">増減</th>
                <th className="text-right font-medium px-4 py-3">増減率</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key} className="border-t border-gray-100">
                  <td className="px-4 py-2.5 text-gray-800">{r.key}</td>
                  <td className="px-4 py-2.5 text-right">{fmtYen(r.current)}</td>
                  <td className="px-4 py-2.5 text-right text-gray-500">
                    {fmtYen(r.previous)}
                  </td>
                  <td className={`px-4 py-2.5 text-right ${trendClass(r.diff)}`}>
                    {fmtDiff(r.diff)}
                  </td>
                  <td className={`px-4 py-2.5 text-right ${trendClass(r.diff)}`}>
                    {fmtRate(r.diffRate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 要因分解（売上全体） */}
      <div className="rounded-lg border border-gray-200 bg-white p-5">
        <h3 className="font-semibold text-gray-800 mb-1">売上 要因分解（PVM分析）</h3>
        <p className="text-xs text-gray-400 mb-4">
          売上増減を 数量差異 / 価格差異 / ミックス差異 に分解
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <VarianceChart
            height={180}
            data={[
              { label: "数量差異", value: variance.volume },
              { label: "価格差異", value: variance.price },
              { label: "ミックス差異", value: variance.mix },
              { label: "増減合計", value: variance.total },
            ]}
          />
          <table className="w-full text-sm tabular">
            <tbody>
              <FactorRow label="数量差異" value={variance.volume} hint="販売数量の変化による影響" />
              <FactorRow label="価格差異" value={variance.price} hint="販売単価の変化による影響" />
              <FactorRow label="ミックス差異" value={variance.mix} hint="数量×単価の構成変化（残差）" />
              <tr className="border-t border-gray-200 font-semibold">
                <td className="py-2 text-gray-800">増減合計</td>
                <td className={`py-2 text-right ${trendClass(variance.total)}`}>
                  {fmtDiff(variance.total)}
                </td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 text-sm rounded-md transition-colors ${
        active ? "bg-brand text-white" : "text-gray-600 hover:bg-gray-100"
      }`}
    >
      {children}
    </button>
  );
}

function FactorRow({
  label,
  value,
  hint,
}: {
  label: string;
  value: number;
  hint: string;
}) {
  return (
    <tr className="border-t border-gray-100">
      <td className="py-2 text-gray-700">
        {label}
        <span className="block text-xs text-gray-400">{hint}</span>
      </td>
      <td className={`py-2 text-right align-top ${trendClass(value)}`}>
        {fmtDiff(value)}
      </td>
      <td />
    </tr>
  );
}
