// CSV出力ユーティリティ（クライアント側でダウンロード）

import type { PlRow } from "./types";

function toCsv(rows: string[][]): string {
  return rows
    .map((r) =>
      r
        .map((cell) => {
          const needsQuote = /[",\n]/.test(cell);
          const escaped = cell.replace(/"/g, '""');
          return needsQuote ? `"${escaped}"` : escaped;
        })
        .join(",")
    )
    .join("\r\n");
}

export function plSummaryToCsv(plRows: PlRow[]): string {
  const header = ["項目", "今期", "前期", "増減額", "増減率"];
  const body = plRows.map((r) => [
    r.label,
    String(Math.round(r.current)),
    String(Math.round(r.previous)),
    String(Math.round(r.diff)),
    r.diffRate === null ? "" : `${(r.diffRate * 100).toFixed(1)}%`,
  ]);
  // BOM付きでExcelの文字化けを防止
  return "﻿" + toCsv([header, ...body]);
}

export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
