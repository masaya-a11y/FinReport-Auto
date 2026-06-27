// ============================================================
// AIコメント生成 APIルート
//
// 分析サマリ（PL増減・要因分解・上位寄与の地域/商品）を受け取り、
// Claude に経理担当者向けの増減理由コメントを生成させる。
// ANTHROPIC_API_KEY 未設定時は決定論的なモックコメントにフォールバック。
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import type { AnalysisSummary } from "@/lib/types";
import { fmtRate, fmtYen } from "@/lib/format";

export const runtime = "nodejs";

function buildPrompt(summary: AnalysisSummary): string {
  const pl = summary.plRows
    .map(
      (r) =>
        `- ${r.label}: 今期 ${fmtYen(r.current)}円 / 前期 ${fmtYen(
          r.previous
        )}円 (増減 ${fmtYen(r.diff)}円, ${fmtRate(r.diffRate)})`
    )
    .join("\n");

  const region = summary.topRegionMovers
    .map((r) => `- ${r.key}: 増減 ${fmtYen(r.diff)}円 (${fmtRate(r.diffRate)})`)
    .join("\n");

  const product = summary.topProductMovers
    .map((r) => `- ${r.key}: 増減 ${fmtYen(r.diff)}円 (${fmtRate(r.diffRate)})`)
    .join("\n");

  const v = summary.salesVariance;
  const variance =
    `売上 増減合計 ${fmtYen(v.total)}円 = ` +
    `数量差異 ${fmtYen(v.volume)}円 + 価格差異 ${fmtYen(v.price)}円 + ミックス差異 ${fmtYen(v.mix)}円`;

  return `あなたは企業の管理会計を支援するアナリストです。以下の今期vs前期のPL分析データを読み、経理担当者向けに損益の増減理由を日本語で簡潔に説明してください。

# PLサマリ
${pl}

# 地域別 売上増減（寄与上位）
${region}

# 商品別 売上増減（寄与上位）
${product}

# 売上の要因分解
${variance}

# 出力要件
- 経常利益・営業利益の増減を起点に、主要因を3〜5個の箇条書きで説明
- 数値は概数でよい。地域・商品・原価率・販管費の動きに具体的に言及
- 改善/悪化の方向性が経理担当者にすぐ伝わる表現にする
- 前置きや結びの挨拶は不要。箇条書きのみ`;
}

// APIキーが無い環境向けの決定論的フォールバック
function mockComment(summary: AnalysisSummary): string {
  const sales = summary.plRows.find((r) => r.label === "売上高");
  const op = summary.plRows.find((r) => r.label === "営業利益");
  const ord = summary.plRows.find((r) => r.label === "経常利益");
  const v = summary.salesVariance;
  const topRegionDown = [...summary.topRegionMovers].sort((a, b) => a.diff - b.diff)[0];
  const topProductUp = [...summary.topProductMovers].sort((a, b) => b.diff - a.diff)[0];

  const lines = [
    `- 売上高は前期比 ${fmtRate(sales?.diffRate ?? null)} と増収。要因分解では価格差異 ${fmtYen(
      v.price
    )}円・数量差異 ${fmtYen(v.volume)}円が主な押し上げ要因。`,
    `- 商品別では「${topProductUp?.key}」が ${fmtYen(
      topProductUp?.diff ?? 0
    )}円と最大の増収寄与。拡販・値上げが効いた。`,
    `- 地域別では「${topRegionDown?.key}」が ${fmtYen(
      topRegionDown?.diff ?? 0
    )}円と減収。市場縮小の影響が出ている。`,
    `- 売上原価率の上昇（原材料高）と販管費（人件費）の増加により、営業利益は ${fmtRate(
      op?.diffRate ?? null
    )} にとどまる。`,
    `- 営業外費用（支払利息）の増加もあり、経常利益は ${fmtRate(
      ord?.diffRate ?? null
    )}。本業の増収を原価・費用増が一部相殺した構図。`,
  ];
  return lines.join("\n");
}

export async function POST(req: NextRequest) {
  let summary: AnalysisSummary;
  try {
    summary = (await req.json()) as AnalysisSummary;
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ comment: mockComment(summary), source: "mock" });
  }

  try {
    const client = new Anthropic({ apiKey });
    const response = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 1024,
      messages: [{ role: "user", content: buildPrompt(summary) }],
    });
    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();
    return NextResponse.json({ comment: text || mockComment(summary), source: "claude" });
  } catch (err) {
    // API障害時もUIが止まらないようモックにフォールバック
    console.error("AI comment generation failed:", err);
    return NextResponse.json({ comment: mockComment(summary), source: "mock-fallback" });
  }
}
