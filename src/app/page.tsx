import Link from "next/link";
import { getDataSource } from "@/lib/dataSource";
import {
  buildPlSummary,
  buildAnalysisSummary,
  decomposeSalesVariance,
} from "@/lib/analysis";
import PLSummaryTable from "@/components/PLSummaryTable";
import VarianceChart from "@/components/VarianceChart";
import AICommentCard from "@/components/AICommentCard";
import ReportButton from "@/components/ReportButton";
import { fmtMillion } from "@/lib/format";

export default async function Home() {
  const ds = getDataSource();
  const [lines, meta] = await Promise.all([ds.getJournalLines(), ds.getMeta()]);

  const plRows = buildPlSummary(lines);
  const summary = buildAnalysisSummary(lines);
  const variance = decomposeSalesVariance(lines);

  const sales = plRows.find((r) => r.label === "売上高")!;
  const operating = plRows.find((r) => r.label === "営業利益")!;
  const ordinary = plRows.find((r) => r.label === "経常利益")!;

  // PL主要利益の今期vs前期 比較チャート用
  const profitChart = [
    { label: "売上総利益", value: plRows.find((r) => r.label === "売上総利益")!.diff },
    { label: "営業利益", value: operating.diff },
    { label: "経常利益", value: ordinary.diff },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">PLサマリ</h1>
          <p className="text-sm text-gray-500 mt-1">
            {meta.fiscalYear.current} vs {meta.fiscalYear.previous} の収益構造比較 ・
            データソース: {ds.name}
          </p>
        </div>
        <ReportButton rows={plRows} />
      </div>

      {/* KPIカード */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard label="売上高" row={sales} />
        <KpiCard label="営業利益" row={operating} />
        <KpiCard label="経常利益" row={ordinary} />
      </div>

      {/* PL比較表 */}
      <PLSummaryTable rows={plRows} />

      {/* チャート + AIコメント */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <h3 className="font-semibold text-gray-800 mb-3">主要利益の増減（前期比）</h3>
          <VarianceChart data={profitChart} height={220} />
        </div>
        <AICommentCard summary={summary} />
      </div>

      <div className="rounded-lg bg-brand/5 border border-brand/20 p-5 text-sm text-gray-600 flex items-center justify-between flex-wrap gap-3">
        <span>
          地域別・商品別の内訳や、売上の要因分解（数量/価格/ミックス）を確認できます。
        </span>
        <Link
          href="/drilldown"
          className="px-4 py-2 rounded-md bg-brand text-white hover:bg-brand-dark transition-colors"
        >
          ドリルダウン分析へ →
        </Link>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  row,
}: {
  label: string;
  row: { current: number; diff: number; diffRate: number | null };
}) {
  const up = row.diff > 0;
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <p className="text-sm text-gray-500">{label}（今期）</p>
      <p className="text-2xl font-bold text-gray-900 mt-1 tabular">
        {fmtMillion(row.current)}
        <span className="text-sm font-normal text-gray-400 ml-1">百万円</span>
      </p>
      <p className={`text-sm mt-1 ${up ? "text-blue-600" : "text-red-600"}`}>
        {up ? "▲" : "▼"} 前期比{" "}
        {row.diffRate === null ? "—" : `${(row.diffRate * 100).toFixed(1)}%`}
      </p>
    </div>
  );
}
