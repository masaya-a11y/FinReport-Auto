// ============================================================
// FinReport-Auto コア型定義
// SAP標準テーブル (BKPF/BSEG, SKA1/SKAT, CEPC, MARA) を模した
// 正規化済みデータモデル
// ============================================================

/** 期間: 今期 / 前期 */
export type Period = "current" | "previous";

/** PL区分（損益計算書の大分類） */
export type PlCategory =
  | "売上高"
  | "売上原価"
  | "販管費"
  | "営業外収益"
  | "営業外費用";

/** 分析軸 */
export type Dimension = "region" | "product";

/**
 * 仕訳明細（BKPF/BSEG 相当）を正規化したレコード。
 * 1行 = ある期・勘定科目・地域・商品の集計単位。
 */
export interface JournalLine {
  period: Period;
  glAccount: string; // 勘定科目コード (SKA1)
  glName: string; // 勘定科目名 (SKAT)
  plCategory: PlCategory;
  region: string; // 地域（利益センタ CEPC 由来）
  product: string; // 商品（品目 MARA 由来）
  quantity: number; // 数量（要因分解用）
  amount: number; // 金額（円, 費用は正の値で保持しカテゴリで符号制御）
}

/** PLサマリの1行（カテゴリ別 今期vs前期比較） */
export interface PlRow {
  label: string;
  category?: PlCategory;
  isSubtotal?: boolean; // 売上総利益/営業利益など導出行
  current: number;
  previous: number;
  diff: number;
  diffRate: number | null; // 前期0のときnull
}

/** ドリルダウン1グループ（地域 or 商品） */
export interface DrilldownRow {
  key: string; // 地域名 or 商品名
  current: number;
  previous: number;
  diff: number;
  diffRate: number | null;
  contribution: number; // 全体増減への寄与額（=diff）
}

/** 売上の要因分解 */
export interface VarianceDecomposition {
  total: number; // 増減合計
  volume: number; // 数量差異
  price: number; // 価格差異
  mix: number; // ミックス差異（残差）
  byProduct: {
    product: string;
    volume: number;
    price: number;
    mix: number;
    total: number;
  }[];
}

/** AIコメント生成への入力サマリ */
export interface AnalysisSummary {
  plRows: PlRow[];
  topRegionMovers: DrilldownRow[];
  topProductMovers: DrilldownRow[];
  salesVariance: VarianceDecomposition;
}
