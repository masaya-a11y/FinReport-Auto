"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface VarianceDatum {
  label: string;
  value: number;
}

const POSITIVE = "#1f6feb";
const NEGATIVE = "#e5534b";

function fmtMillionTick(v: number): string {
  return `${(v / 1_000_000).toFixed(0)}M`;
}

/** 増減を百万円単位の横棒で表示する汎用チャート */
export default function VarianceChart({
  data,
  height = 260,
}: {
  data: VarianceDatum[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 8, right: 24, left: 16, bottom: 8 }}
      >
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eef0f2" />
        <XAxis
          type="number"
          tickFormatter={fmtMillionTick}
          tick={{ fontSize: 11, fill: "#6b7280" }}
        />
        <YAxis
          type="category"
          dataKey="label"
          width={96}
          tick={{ fontSize: 12, fill: "#374151" }}
        />
        <Tooltip
          formatter={(value: number) => [
            `${new Intl.NumberFormat("ja-JP").format(Math.round(value))} 円`,
            "増減",
          ]}
          labelStyle={{ color: "#111827" }}
          contentStyle={{ fontSize: 12, borderRadius: 8 }}
        />
        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.value >= 0 ? POSITIVE : NEGATIVE} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
