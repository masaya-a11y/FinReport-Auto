# タスク分析 — FinReport-Auto

開発フロー: 要件定義 → 設計 → **タスク分析** → claude code開発 → デプロイ → アップデート

## タスク一覧（モックフェーズ Step2〜5）

| # | タスク | 対応Step | 成果物 | 依存 |
|---|--------|----------|--------|------|
| T1 | プロジェクト初期化 | 基盤 | Next.js+TS+Tailwind+Recharts | - |
| T2 | 型定義 | Step2 | `lib/types.ts` | T1 |
| T3 | モックSAPデータ生成 | Step2 | `lib/mockData.ts` | T2 |
| T4 | データアクセス抽象化 | Step2 | `lib/dataSource.ts` | T3 |
| T5 | 分析エンジン | Step3 | `lib/analysis.ts` | T4 |
| T6 | フォーマッタ/CSV | Step3 | `lib/format.ts`, `lib/csv.ts` | T2 |
| T7 | AIコメントAPI | Step4 | `app/api/ai-comment/route.ts` | T5 |
| T8 | PLサマリ画面 | Step5 | `app/page.tsx` + components | T5,T6 |
| T9 | ドリルダウン画面 | Step5 | `app/drilldown/page.tsx` | T5,T6 |
| T10 | AIコメントカード結線 | Step5 | `components/AICommentCard.tsx` | T7,T8 |
| T11 | ビルド確認/README | 仕上げ | `npm run build`, `README.md` | all |

## 受け入れ基準（Definition of Done）
- [ ] `npm run build` がエラーなく通る
- [ ] `/` で今期vs前期のPL比較表と増減チャートが表示される
- [ ] AIコメントが表示される（キー無しでもモックで動く）
- [ ] `/drilldown` で地域別/商品別の切替・要因分解が見える
- [ ] CSV出力ができる
- [ ] ブランチ `claude/revenue-analysis-planning-12u6wy` にpush済み

## 次フェーズの引き継ぎ（デプロイ/アップデート）
- デプロイ: Vercel連携（環境変数 `ANTHROPIC_API_KEY`）
- アップデート: Step1（実SAP接続 A方式 / CSV B方式）を `DataSource` 実装で追加
