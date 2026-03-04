"use client";

import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import { useColdStore } from "@/store";
import { formatTimestamp } from "@/lib/utils";
import type { SensorReading } from "@/types";

const SAMPLE_EVERY = 3; // show every 3rd point for chart performance

function sampleHistory(history: SensorReading[], every: number) {
  return history
    .filter((_, i) => i % every === 0)
    .map((r) => ({
      time: formatTimestamp(r.timestamp),
      temp: parseFloat(r.internalTemp.toFixed(2)),
      humidity: parseFloat(r.humidity.toFixed(1)),
      compressor: r.compressorOn ? 1 : 0,
      doorOpen: r.doorOpen ? 1 : 0,
    }));
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-white/95 backdrop-blur px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-600">{p.name}:</span>
          <span className="font-medium text-slate-900">
            {p.dataKey === "temp" ? `${p.value}°C` : `${p.value}%`}
          </span>
        </div>
      ))}
    </div>
  );
};

export function TempHumidityChart() {
  const history = useColdStore((s) => s.history);
  const targetTemp = useColdStore((s) => s.targetTemp);
  const data = sampleHistory(history, SAMPLE_EVERY);

  // Find door open events to mark
  const doorEvents = history
    .filter((r, i) => r.doorOpen && (i === 0 || !history[i - 1]?.doorOpen))
    .map((r) => formatTimestamp(r.timestamp));

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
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
            yAxisId="temp"
            orientation="left"
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
            domain={[targetTemp - 8, targetTemp + 8]}
            tickFormatter={(v) => `${v}°`}
          />
          <YAxis
            yAxisId="hum"
            orientation="right"
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
            domain={[30, 100]}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
            iconType="circle"
          />

          {/* Target temp band */}
          <ReferenceLine
            yAxisId="temp"
            y={targetTemp + 2.5}
            stroke="#ef4444"
            strokeDasharray="4 4"
            strokeWidth={1}
            label={{ value: "Hi limit", position: "right", fontSize: 9, fill: "#ef4444" }}
          />
          <ReferenceLine
            yAxisId="temp"
            y={targetTemp - 2.5}
            stroke="#ef4444"
            strokeDasharray="4 4"
            strokeWidth={1}
            label={{ value: "Lo limit", position: "right", fontSize: 9, fill: "#ef4444" }}
          />
          <ReferenceLine
            yAxisId="temp"
            y={targetTemp}
            stroke="#6366f1"
            strokeDasharray="6 3"
            strokeWidth={1.5}
            label={{ value: "Setpoint", position: "right", fontSize: 9, fill: "#6366f1" }}
          />

          {/* Door open markers */}
          {doorEvents.slice(0, 5).map((t) => (
            <ReferenceLine
              key={t}
              yAxisId="temp"
              x={t}
              stroke="#f59e0b"
              strokeWidth={1.5}
              strokeDasharray="2 4"
            />
          ))}

          <Area
            yAxisId="temp"
            type="monotone"
            dataKey="temp"
            name="Temp (°C)"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="url(#tempGrad)"
            dot={false}
            activeDot={{ r: 3, fill: "#3b82f6" }}
          />
          <Line
            yAxisId="hum"
            type="monotone"
            dataKey="humidity"
            name="Humidity (%)"
            stroke="#06b6d4"
            strokeWidth={1.5}
            dot={false}
            strokeDasharray="4 2"
            activeDot={{ r: 3, fill: "#06b6d4" }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
