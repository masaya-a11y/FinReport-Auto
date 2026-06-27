// ============================================================
// 比較・分析エンジン（純TypeScript / 副作用なし）
//
//  - PLサマリ（カテゴリ別 今期vs前期 + 導出利益）
//  - ドリルダウン（地域別 / 商品別）
//  - 売上の要因分解（数量差異 / 価格差異 / ミックス差異）
// ============================================================

import type {
  AnalysisSummary,
  Dimension,
  DrilldownRow,
  JournalLine,
  Period,
  PlCategory,
  PlRow,
  VarianceDecomposition,
} from "./types";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

function rate(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return (current - previous) / Math.abs(previous);
}

/** カテゴリ×期 の金額合計 */
function totalByCategory(
  lines: JournalLine[],
  category: PlCategory,
  period: Period
): number {
  return sum(
    lines
      .filter((l) => l.plCategory === category && l.period === period)
      .map((l) => l.amount)
  );
}

function makeRow(
  label: string,
  current: number,
  previous: number,
  opts: Partial<PlRow> = {}
): PlRow {
  return {
    label,
    current,
    previous,
    diff: current - previous,
    diffRate: rate(current, previous),
    ...opts,
  };
}

/** PLサマリ（損益計算書）を構築 */
export function buildPlSummary(lines: JournalLine[]): PlRow[] {
  const v = (c: PlCategory, p: Period) => totalByCategory(lines, c, p);

  const sales = makeRow("売上高", v("売上高", "current"), v("売上高", "previous"), {
    category: "売上高",
  });
  const cogs = makeRow("売上原価", v("売上原価", "current"), v("売上原価", "previous"), {
    category: "売上原価",
  });
  const grossProfit = makeRow(
    "売上総利益",
    sales.current - cogs.current,
    sales.previous - cogs.previous,
    { isSubtotal: true }
  );
  const sga = makeRow("販管費", v("販管費", "current"), v("販管費", "previous"), {
    category: "販管費",
  });
  const operatingProfit = makeRow(
    "営業利益",
    grossProfit.current - sga.current,
    grossProfit.previous - sga.previous,
    { isSubtotal: true }
  );
  const nonOpInc = makeRow(
    "営業外収益",
    v("営業外収益", "current"),
    v("営業外収益", "previous"),
    { category: "営業外収益" }
  );
  const nonOpExp = makeRow(
    "営業外費用",
    v("営業外費用", "current"),
    v("営業外費用", "previous"),
    { category: "営業外費用" }
  );
  const ordinaryProfit = makeRow(
    "経常利益",
    operatingProfit.current + nonOpInc.current - nonOpExp.current,
    operatingProfit.previous + nonOpInc.previous - nonOpExp.previous,
    { isSubtotal: true }
  );

  return [
    sales,
    cogs,
    grossProfit,
    sga,
    operatingProfit,
    nonOpInc,
    nonOpExp,
    ordinaryProfit,
  ];
}

/** 指定軸での売上ドリルダウン（今期vs前期） */
export function buildDrilldown(
  lines: JournalLine[],
  dimension: Dimension,
  category: PlCategory = "売上高"
): DrilldownRow[] {
  const keys = Array.from(
    new Set(
      lines
        .filter((l) => l.plCategory === category && l[dimension] !== "全社")
        .map((l) => l[dimension])
    )
  );

  const rows: DrilldownRow[] = keys.map((key) => {
    const current = sum(
      lines
        .filter(
          (l) =>
            l.plCategory === category &&
            l.period === "current" &&
            l[dimension] === key
        )
        .map((l) => l.amount)
    );
    const previous = sum(
      lines
        .filter(
          (l) =>
            l.plCategory === category &&
            l.period === "previous" &&
            l[dimension] === key
        )
        .map((l) => l.amount)
    );
    const diff = current - previous;
    return { key, current, previous, diff, diffRate: rate(current, previous), contribution: diff };
  });

  // 寄与額の絶対値が大きい順
  return rows.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
}

/** 売上の要因分解（PVM分析: 数量・価格・ミックス） */
export function decomposeSalesVariance(lines: JournalLine[]): VarianceDecomposition {
  const products = Array.from(
    new Set(lines.filter((l) => l.plCategory === "売上高").map((l) => l.product))
  );

  const byProduct = products.map((product) => {
    const agg = (period: Period) => {
      const ls = lines.filter(
        (l) => l.plCategory === "売上高" && l.period === period && l.product === product
      );
      const qty = sum(ls.map((l) => l.quantity));
      const amount = sum(ls.map((l) => l.amount));
      return { qty, amount, price: qty === 0 ? 0 : amount / qty };
    };
    const prev = agg("previous");
    const cur = agg("current");

    const volume = (cur.qty - prev.qty) * prev.price;
    const price = (cur.price - prev.price) * prev.qty;
    const mix = (cur.price - prev.price) * (cur.qty - prev.qty); // 結合項
    const total = cur.amount - prev.amount;
    return { product, volume, price, mix, total };
  });

  return {
    total: sum(byProduct.map((p) => p.total)),
    volume: sum(byProduct.map((p) => p.volume)),
    price: sum(byProduct.map((p) => p.price)),
    mix: sum(byProduct.map((p) => p.mix)),
    byProduct,
  };
}

/** AIコメント生成用の分析サマリを構築 */
export function buildAnalysisSummary(lines: JournalLine[]): AnalysisSummary {
  return {
    plRows: buildPlSummary(lines),
    topRegionMovers: buildDrilldown(lines, "region").slice(0, 4),
    topProductMovers: buildDrilldown(lines, "product").slice(0, 4),
    salesVariance: decomposeSalesVariance(lines),
  };
}
