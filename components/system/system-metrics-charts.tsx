"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { SystemMetricPoint } from "@/lib/types";

interface SystemMetricsChartsProps {
  data: SystemMetricPoint[];
}

export function SystemMetricsCharts({ data }: SystemMetricsChartsProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold">System metrics</h3>
        <span className="text-[11px] text-muted-foreground">CPU · Memory · Disk — last 24h</span>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis
              dataKey="time"
              stroke="var(--color-muted-foreground)"
              fontSize={11}
              tickLine={false}
              interval={3}
            />
            <YAxis stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} domain={[0, 100]} />
            <Tooltip
              contentStyle={{
                background: "var(--color-card)",
                border: "1px solid var(--color-border)",
                borderRadius: "8px",
                fontSize: "12px",
              }}
            />
            <Legend
              verticalAlign="top"
              iconType="line"
              wrapperStyle={{ fontSize: "11px", color: "var(--color-muted-foreground)", paddingBottom: "8px" }}
            />
            <Line
              type="monotone"
              dataKey="cpu"
              stroke="var(--color-primary)"
              strokeWidth={2}
              dot={false}
              name="CPU %"
            />
            <Line
              type="monotone"
              dataKey="memory"
              stroke="var(--color-accent)"
              strokeWidth={2}
              dot={false}
              name="Memory %"
            />
            <Line
              type="monotone"
              dataKey="disk"
              stroke="var(--color-warning)"
              strokeWidth={2}
              dot={false}
              name="Disk %"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
