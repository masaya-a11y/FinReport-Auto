# FinReport-Auto

SAP等の会計システムのPLデータを元に、**今期と前期の収益構造を多角的に比較・分析**し、
損益の増減理由をAIが自動で説明するWebアプリケーション（モックデータ版MVP）。

経理担当者が操作する前提で設計しています。

## 主な機能

| 機能 | 説明 |
|------|------|
| **PLサマリ** | 今期 vs 前期 の主要勘定科目を増減額・増減率付きで一覧表示 + KPIカード |
| **AIコメント** | 分析結果から増減理由をAIが自然言語で自動生成（Claude API） |
| **ドリルダウン** | 地域別・商品別に売上を分解して掘り下げ |
| **要因分解** | 売上増減を「数量差異 / 価格差異 / ミックス差異」に分解（PVM分析） |
| **レポート出力** | PL比較表をCSVダウンロード |

## 技術スタック

- **Next.js 14**（App Router）+ **TypeScript**
- **Tailwind CSS** / **Recharts**
- **Anthropic Claude API**（`claude-opus-4-8`）— 増減理由コメント生成

## セットアップ

```bash
npm install
cp .env.example .env   # 任意: ANTHROPIC_API_KEY を設定
npm run dev            # http://localhost:3000
```

> `ANTHROPIC_API_KEY` 未設定でも動作します（AIコメントは決定論的なモックにフォールバック）。

## ビルド

```bash
npm run build
npm run start
```

## アーキテクチャ

```
src/
  app/
    page.tsx               PLサマリ画面
    drilldown/page.tsx     ドリルダウン分析画面
    api/ai-comment/route.ts  Claude APIでAIコメント生成
  components/               表 / チャート / AIカード / CSV出力
  lib/
    types.ts               コア型定義
    mockData.ts            SAP標準テーブル相当のモックデータ
    dataSource.ts          データアクセス抽象化（将来 実SAP接続を差込可能）
    analysis.ts            比較・分析エンジン（増減・ドリルダウン・要因分解）
    format.ts / csv.ts     表示整形 / CSV出力
docs/
    01_requirements.md     要件定義
    02_design.md           設計
    03_tasks.md            タスク分析
```

## データソースについて

現在はSAP接続情報が未取得のため、SAP標準テーブル（BKPF/BSEG, SKA1/SKAT, CEPC, MARA）を
模した**モックデータ**を使用しています。`lib/dataSource.ts` の `DataSource` インターフェースを
実装することで、将来以下を差し替え可能です。

- **A方式**: SAP DBへの直接接続（pyodbc/REST proxy 等）
- **B方式**: CSVアップロードによる補助取込

画面・分析エンジンは無変更で、データソースだけを切り替えられる構造です。

## 開発フロー

要件定義 → 設計 → タスク分析 → 開発 → デプロイ → アップデート

各フェーズの成果物は `docs/` を参照。
