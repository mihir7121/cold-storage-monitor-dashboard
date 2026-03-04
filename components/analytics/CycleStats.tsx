"use client";

import { motion } from "framer-motion";
import { Clock, Repeat2, Target, Droplets, TrendingUp } from "lucide-react";
import { useColdStore } from "@/store";

interface StatItemProps {
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  color: string;
}

function StatItem({ label, value, sub, icon, color }: StatItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-start gap-3 rounded-xl border bg-white p-4 shadow-sm"
    >
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="text-xl font-bold text-slate-900 tabular-nums">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

export function CycleStats() {
  const history = useColdStore((s) => s.history);
  const compressorCycles = useColdStore((s) => s.compressorCycles);
  const targetTemp = useColdStore((s) => s.targetTemp);
  const powerKWhToday = useColdStore((s) => s.powerKWhToday);

  // Runtime hours: count ticks where compressor was on
  const compressorOnTicks = history.filter((r) => r.compressorOn).length;
  const runtimeHours = (compressorOnTicks / 3600).toFixed(2);

  // Average temp
  const avgTemp =
    history.length > 0
      ? (history.reduce((s, r) => s + r.internalTemp, 0) / history.length).toFixed(2)
      : targetTemp.toFixed(2);

  // Max deviation
  const maxDev =
    history.length > 0
      ? Math.max(...history.map((r) => Math.abs(r.internalTemp - targetTemp))).toFixed(2)
      : "0.00";

  // Time in band (±2.5°C)
  const inBand = history.filter(
    (r) => Math.abs(r.internalTemp - targetTemp) <= 2.5
  ).length;
  const timeInBandPct =
    history.length > 0
      ? ((inBand / history.length) * 100).toFixed(1)
      : "100.0";

  // Humidity stability index (100 - std dev * 5, clamped to 0-100)
  const humMean =
    history.length > 0
      ? history.reduce((s, r) => s + r.humidity, 0) / history.length
      : 62;
  const humStdDev =
    history.length > 0
      ? Math.sqrt(
          history.reduce((s, r) => s + Math.pow(r.humidity - humMean, 2), 0) /
            history.length
        )
      : 0;
  const humStabilityIndex = Math.max(0, Math.min(100, 100 - humStdDev * 6)).toFixed(1);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      <StatItem
        label="Runtime Hours"
        value={`${runtimeHours}h`}
        sub="compressor on"
        icon={<Clock className="h-4 w-4 text-blue-600" />}
        color="bg-blue-100"
      />
      <StatItem
        label="Compressor Cycles"
        value={`${compressorCycles}`}
        sub="today"
        icon={<Repeat2 className="h-4 w-4 text-indigo-600" />}
        color="bg-indigo-100"
      />
      <StatItem
        label="Avg Temperature"
        value={`${avgTemp}°C`}
        sub={`setpoint: ${targetTemp}°C`}
        icon={<Target className="h-4 w-4 text-teal-600" />}
        color="bg-teal-100"
      />
      <StatItem
        label="Time In Band"
        value={`${timeInBandPct}%`}
        sub={`max dev: ±${maxDev}°C`}
        icon={<TrendingUp className="h-4 w-4 text-emerald-600" />}
        color="bg-emerald-100"
      />
      <StatItem
        label="Humidity Stability"
        value={`${humStabilityIndex}`}
        sub="index (0–100)"
        icon={<Droplets className="h-4 w-4 text-cyan-600" />}
        color="bg-cyan-100"
      />
    </div>
  );
}
