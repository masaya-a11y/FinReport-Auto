# 設計 — FinReport-Auto

## 1. アーキテクチャ

```
┌────────────────────────────────────────────┐
│             Next.js (App Router)            │
│                                            │
│  Frontend (Client Components)              │
│   ├─ PLサマリ画面 (/)                        │
│   ├─ ドリルダウン画面 (/drilldown)           │
│   └─ AIコメント / レポート出力               │
│                                            │
│  Server (API Routes / Server Components)   │
│   ├─ /api/ai-comment  → Claude API          │
│   └─ lib/ 分析エンジン（純TS）               │
│                                            │
│  Data Access Layer（抽象化）                 │
│   ├─ MockSapSource  ← 今回                   │
│   ├─ (将来) SapDirectSource (A方式)          │
│   └─ (将来) CsvSource (B方式)                 │
└────────────────────────────────────────────┘
```

将来の実SAP接続は `DataSource` インターフェースを実装するだけで差し替え可能。

## 2. 技術スタック
| 領域 | 採用 | 理由 |
|------|------|------|
| フレームワーク | Next.js 14 (App Router) | フロント+APIを1本化、Vercel即デプロイ |
| 言語 | TypeScript | 型安全な金額計算 |
| スタイル | Tailwind CSS | 高速にUI構築 |
| グラフ | Recharts | 宣言的でReact親和性高 |
| AI | Anthropic Claude API (claude-sonnet-4-6) | 増減理由の自然言語生成 |

## 3. データモデル

### 3.1 模擬するSAP標準テーブル
| テーブル | 役割 | 本アプリでの対応 |
|----------|------|------------------|
| BKPF / BSEG | 仕訳ヘッダ/明細（金額・科目） | `JournalLine` |
| SKA1 / SKAT | 勘定科目マスタ | `GLAccount` |
| CEPC | 利益センタ（地域/部門の軸） | `region` 軸 |
| MARA | 品目マスタ（商品の軸） | `product` 軸 |

### 3.2 正規化後のコアデータ構造
```ts
type Period = 'current' | 'previous';  // 今期 / 前期

interface JournalLine {
  period: Period;
  glAccount: string;     // 勘定科目コード
  glName: string;        // 勘定科目名
  plCategory: PlCategory;// 売上高/売上原価/販管費...
  region: string;        // 地域（利益センタ由来）
  product: string;       // 商品
  quantity: number;      // 数量（要因分解用）
  amount: number;        // 金額（円）
}
```

`PlCategory` = 売上高 / 売上原価 / 販管費 / 営業外収益 / 営業外費用

### 3.3 集計後
```ts
interface PlRow {
  category: PlCategory;
  current: number;       // 今期
  previous: number;      // 前期
  diff: number;          // 増減額
  diffRate: number;      // 増減率
}
```

## 4. 分析ロジック

### 4.1 PLサマリ
科目カテゴリ別に今期/前期を合計 → 増減額・増減率を算出 →
売上総利益・営業利益・経常利益を導出。

### 4.2 ドリルダウン
任意の軸（region / product）でgroup byし、各グループの今期vs前期を比較。

### 4.3 要因分解（売上）
増減を3要素に分解：
- **数量差異** = (今期数量 − 前期数量) × 前期単価
- **価格差異** = (今期単価 − 前期単価) × 今期数量
- **ミックス差異** = 残差（構成比変化）

### 4.4 AIコメント
分析サマリ（主要増減科目・要因分解・上位寄与の地域/商品）を構造化テキストにして
Claudeに渡し、経理担当者向けの簡潔な増減理由コメントを生成。

## 5. 画面設計
| 画面 | パス | 主要素 |
|------|------|--------|
| PLサマリ | `/` | 期セレクタ、PL比較表、ウォーターフォール風増減チャート、AIコメントカード、CSV出力 |
| ドリルダウン | `/drilldown` | 軸切替（地域/商品）、寄与度バーチャート、明細テーブル、要因分解 |

## 6. ディレクトリ構成
```
src/
  app/
    layout.tsx, page.tsx, drilldown/page.tsx
    api/ai-comment/route.ts
    globals.css
  components/  … 表/チャート/カード/出力ボタン
  lib/
    types.ts, mockData.ts, dataSource.ts, analysis.ts, format.ts, csv.ts
```
