import Link from "next/link";
import { getDataSource } from "@/lib/dataSource";
import { buildDrilldown, decomposeSalesVariance } from "@/lib/analysis";
import DrilldownView from "@/components/DrilldownView";

export default async function DrilldownPage() {
  const ds = getDataSource();
  const lines = await ds.getJournalLines();

  const byRegion = buildDrilldown(lines, "region");
  const byProduct = buildDrilldown(lines, "product");
  const variance = decomposeSalesVariance(lines);

  return (
    <div className="space-y-8">
      <div>
        <Link href="/" className="text-sm text-brand hover:underline">
          ← PLサマリに戻る
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">ドリルダウン分析</h1>
        <p className="text-sm text-gray-500 mt-1">
          売上の増減を地域別・商品別に分解し、要因（数量/価格/ミックス）を可視化します。
        </p>
      </div>

      <DrilldownView byRegion={byRegion} byProduct={byProduct} variance={variance} />
    </div>
  );
}
