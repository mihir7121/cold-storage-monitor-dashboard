"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useColdStore } from "@/store";
import { formatTimestamp } from "@/lib/utils";
import type { SensorReading } from "@/types";

function sampleHistory(history: SensorReading[], every: number) {
  return history
    .filter((_, i) => i % every === 0)
    .map((r) => ({
      time: formatTimestamp(r.timestamp),
      power: parseFloat(r.powerKW.toFixed(2)),
      compressor: r.compressorOn ? 1 : 0,
    }));
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-white/95 backdrop-blur px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-amber-500" />
        <span className="text-slate-600">Power:</span>
        <span className="font-medium">{payload[0]?.value} kW</span>
      </div>
    </div>
  );
};

export function PowerChart() {
  const history = useColdStore((s) => s.history);
  const data = sampleHistory(history, 3);

  return (
    <div className="w-full h-40">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="powerGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
            domain={[0, 14]}
            tickFormatter={(v) => `${v}kW`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="power"
            name="Power (kW)"
            stroke="#f59e0b"
            strokeWidth={2}
            fill="url(#powerGrad)"
            dot={false}
            activeDot={{ r: 3, fill: "#f59e0b" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
