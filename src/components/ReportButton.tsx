"use client";

import type { PlRow } from "@/lib/types";
import { plSummaryToCsv, downloadCsv } from "@/lib/csv";

export default function ReportButton({ rows }: { rows: PlRow[] }) {
  function handleDownload() {
    const csv = plSummaryToCsv(rows);
    const date = new Date().toISOString().slice(0, 10);
    downloadCsv(`PL比較_${date}.csv`, csv);
  }

  return (
    <button
      onClick={handleDownload}
      className="text-sm px-3 py-1.5 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors inline-flex items-center gap-1.5"
    >
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path
          d="M8 1v9m0 0L5 7m3 3l3-3M2 13h12"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      CSV出力
    </button>
  );
}
