"use client";

import { useState } from "react";
import type { AnalysisSummary } from "@/lib/types";

export default function AICommentCard({ summary }: { summary: AnalysisSummary }) {
  const [comment, setComment] = useState<string | null>(null);
  const [source, setSource] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai-comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(summary),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { comment: string; source: string };
      setComment(data.comment);
      setSource(data.source);
    } catch (e) {
      setError(e instanceof Error ? e.message : "生成に失敗しました");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <span className="inline-block w-5 h-5 rounded bg-brand/10 text-brand text-center text-xs leading-5">
            AI
          </span>
          増減理由の自動コメント
        </h3>
        <button
          onClick={generate}
          disabled={loading}
          className="text-sm px-3 py-1.5 rounded-md bg-brand text-white hover:bg-brand-dark disabled:opacity-50 transition-colors"
        >
          {loading ? "生成中…" : comment ? "再生成" : "コメント生成"}
        </button>
      </div>

      {error && <p className="text-sm text-red-600">エラー: {error}</p>}

      {comment ? (
        <div className="space-y-1.5 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
          {comment}
        </div>
      ) : (
        !error && (
          <p className="text-sm text-gray-400">
            ボタンを押すと、今期と前期の比較から損益の増減理由をAIが説明します。
          </p>
        )
      )}

      {source && (
        <p className="mt-3 text-xs text-gray-400">
          生成エンジン:{" "}
          {source === "claude"
            ? "Claude API"
            : "モック（ANTHROPIC_API_KEY 未設定）"}
        </p>
      )}
    </div>
  );
}
