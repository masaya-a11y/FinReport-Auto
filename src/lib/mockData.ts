// ============================================================
// モックSAPデータ
// SAP標準テーブル相当の仕訳データを生成する。
// 実SAP接続が無い段階で、画面と分析ロジックを成立させるための
// 「物語性のある」決定論的データ。
//
// ストーリー設計（増減理由が説明できるように作り込み）:
//  - 全社売上は前期比 +約8%
//  - 関西は市場縮小で減収（要因: 数量減）
//  - 主力「精密センサA」は値上げ成功（価格差異プラス）
//  - 「制御モジュールC」は新規拡販（数量差異プラス）
//  - 売上原価は原材料高騰でやや悪化
//  - 販管費は人件費増で増加
// ============================================================

import type { JournalLine, PlCategory, Period } from "./types";

const REGIONS = ["関東", "関西", "中部", "九州"] as const;
const PRODUCTS = ["精密センサA", "産業用ロボットB", "制御モジュールC", "保守サービスD"] as const;

// 勘定科目マスタ (SKA1/SKAT 相当)
const GL: Record<PlCategory, { code: string; name: string }> = {
  売上高: { code: "4000", name: "売上高" },
  売上原価: { code: "5000", name: "売上原価" },
  販管費: { code: "6000", name: "販売費及び一般管理費" },
  営業外収益: { code: "7000", name: "営業外収益" },
  営業外費用: { code: "8000", name: "営業外費用" },
};

// 商品×地域ごとの「前期」基準: [数量, 単価]
// 単価×数量 = 売上。原価率・販管費率は後段で適用。
type Cell = { qty: number; price: number };

// 前期実績（単位: 数量=個, 単価=円）
const PREV: Record<string, Record<string, Cell>> = {
  精密センサA: {
    関東: { qty: 12000, price: 8500 },
    関西: { qty: 8000, price: 8500 },
    中部: { qty: 6000, price: 8500 },
    九州: { qty: 3000, price: 8500 },
  },
  産業用ロボットB: {
    関東: { qty: 320, price: 1850000 },
    関西: { qty: 210, price: 1850000 },
    中部: { qty: 260, price: 1850000 },
    九州: { qty: 90, price: 1850000 },
  },
  制御モジュールC: {
    関東: { qty: 5000, price: 42000 },
    関西: { qty: 3200, price: 42000 },
    中部: { qty: 2800, price: 42000 },
    九州: { qty: 1500, price: 42000 },
  },
  保守サービスD: {
    関東: { qty: 1800, price: 120000 },
    関西: { qty: 1300, price: 120000 },
    中部: { qty: 900, price: 120000 },
    九州: { qty: 600, price: 120000 },
  },
};

// 今期の変化率: 商品×地域で [数量倍率, 単価倍率] を与えてストーリーを作る
const QTY_GROWTH: Record<string, Record<string, number>> = {
  精密センサA: { 関東: 1.1, 関西: 0.88, 中部: 1.05, 九州: 1.15 },
  産業用ロボットB: { 関東: 0.97, 関西: 0.8, 中部: 1.0, 九州: 1.1 },
  制御モジュールC: { 関東: 1.35, 関西: 1.1, 中部: 1.25, 九州: 1.4 }, // 新規拡販
  保守サービスD: { 関東: 1.08, 関西: 0.95, 中部: 1.12, 九州: 1.05 },
};

const PRICE_GROWTH: Record<string, number> = {
  精密センサA: 1.06, // 値上げ成功
  産業用ロボットB: 1.0,
  制御モジュールC: 0.98, // 拡販のため一部値引き
  保守サービスD: 1.03,
};

// 原価率（売上に対する売上原価の割合）: 今期は原材料高で悪化
const COGS_RATE: Record<Period, number> = { previous: 0.58, current: 0.61 };

// 販管費率: 今期は人件費増で悪化
const SGA_RATE: Record<Period, number> = { previous: 0.22, current: 0.235 };

function buildSalesLines(period: Period): JournalLine[] {
  const lines: JournalLine[] = [];
  for (const product of PRODUCTS) {
    for (const region of REGIONS) {
      const base = PREV[product][region];
      let qty = base.qty;
      let price = base.price;
      if (period === "current") {
        qty = Math.round(base.qty * QTY_GROWTH[product][region]);
        price = Math.round(base.price * PRICE_GROWTH[product]);
      }
      lines.push({
        period,
        glAccount: GL["売上高"].code,
        glName: GL["売上高"].name,
        plCategory: "売上高",
        region,
        product,
        quantity: qty,
        amount: qty * price,
      });
    }
  }
  return lines;
}

// 売上原価・販管費は売上に比例して地域・商品に配賦
function buildCostLines(salesLines: JournalLine[], period: Period): JournalLine[] {
  const lines: JournalLine[] = [];
  for (const s of salesLines) {
    lines.push({
      period,
      glAccount: GL["売上原価"].code,
      glName: GL["売上原価"].name,
      plCategory: "売上原価",
      region: s.region,
      product: s.product,
      quantity: s.quantity,
      amount: Math.round(s.amount * COGS_RATE[period]),
    });
    lines.push({
      period,
      glAccount: GL["販管費"].code,
      glName: GL["販管費"].name,
      plCategory: "販管費",
      region: s.region,
      product: s.product,
      quantity: 0,
      amount: Math.round(s.amount * SGA_RATE[period]),
    });
  }
  return lines;
}

// 営業外損益（全社一括, 軸は「全社」）
function buildNonOperating(period: Period): JournalLine[] {
  const income = period === "current" ? 18_000_000 : 15_000_000;
  const expense = period === "current" ? 26_000_000 : 21_000_000; // 借入金利増
  return [
    {
      period,
      glAccount: GL["営業外収益"].code,
      glName: GL["営業外収益"].name,
      plCategory: "営業外収益",
      region: "全社",
      product: "全社",
      quantity: 0,
      amount: income,
    },
    {
      period,
      glAccount: GL["営業外費用"].code,
      glName: GL["営業外費用"].name,
      plCategory: "営業外費用",
      region: "全社",
      product: "全社",
      quantity: 0,
      amount: expense,
    },
  ];
}

function buildPeriod(period: Period): JournalLine[] {
  const sales = buildSalesLines(period);
  const costs = buildCostLines(sales, period);
  const nonOp = buildNonOperating(period);
  return [...sales, ...costs, ...nonOp];
}

/** 全仕訳データ（今期＋前期） */
export const MOCK_JOURNAL: JournalLine[] = [
  ...buildPeriod("previous"),
  ...buildPeriod("current"),
];

export const META = {
  regions: REGIONS as readonly string[],
  products: PRODUCTS as readonly string[],
  fiscalYear: { current: "2025年度", previous: "2024年度" },
};
