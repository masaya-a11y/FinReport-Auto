// 数値フォーマットユーティリティ

/** 円 → 百万円表記（経理レポート慣習） */
export function fmtYen(v: number): string {
  return new Intl.NumberFormat("ja-JP").format(Math.round(v));
}

/** 百万円単位（小数1桁） */
export function fmtMillion(v: number): string {
  return new Intl.NumberFormat("ja-JP", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(v / 1_000_000);
}

/** 増減率の表示 */
export function fmtRate(rate: number | null): string {
  if (rate === null) return "—";
  const sign = rate > 0 ? "+" : "";
  return `${sign}${(rate * 100).toFixed(1)}%`;
}

/** 増減額に符号を付けて表示 */
export function fmtDiff(v: number): string {
  const sign = v > 0 ? "+" : v < 0 ? "−" : "";
  return `${sign}${fmtYen(Math.abs(v))}`;
}

/** 正負で色分けクラス（増収増益=青, 減=赤）。費用系は反転させたい場合は invert=true */
export function trendClass(v: number, invert = false): string {
  const positive = invert ? v < 0 : v > 0;
  const negative = invert ? v > 0 : v < 0;
  if (positive) return "text-blue-600";
  if (negative) return "text-red-600";
  return "text-gray-500";
}
