"use client";

import { motion } from "framer-motion";
import { Cpu, Activity, Clock, ArrowRight } from "lucide-react";
import { useColdStore } from "@/store";
import { formatTimestamp } from "@/lib/utils";

export function ControllerCard() {
  const reading = useColdStore((s) => s.reading);
  const isPowered = useColdStore((s) => s.isPowered);
  const tickCount = useColdStore((s) => s.tickCount);

  // Simulate latency (15-40ms, occasional spike)
  const latency = isPowered
    ? 15 + ((tickCount * 31337) % 26)
    : 0;
  const hasLatencySpike = latency > 35;
  const lastCommand = reading.compressorOn
    ? `COMP_ON @ ${formatTimestamp(reading.timestamp)}`
    : `COMP_OFF @ ${formatTimestamp(reading.timestamp)}`;

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100">
          <Cpu className="h-4 w-4 text-indigo-600" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">Refrigeration Controller</p>
          <p className="text-xs text-slate-500">Smart Relay / PLC v3.1</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <motion.span
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="h-2 w-2 rounded-full bg-emerald-400"
          />
          <span className="text-xs font-medium text-emerald-600">
            {isPowered ? "Online" : "Offline"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">Latency</p>
          <p className={`text-sm font-bold tabular-nums ${hasLatencySpike ? "text-amber-500" : "text-slate-800"}`}>
            {isPowered ? `${latency} ms` : "—"}
          </p>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">Status</p>
          <div className="flex items-center gap-1">
            <Activity className="h-3.5 w-3.5 text-blue-500" />
            <p className="text-sm font-bold text-slate-800">
              {isPowered ? "Active" : "Standby"}
            </p>
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">Cycles/hr</p>
          <p className="text-sm font-bold tabular-nums text-slate-800">
            {isPowered ? `${3 + (tickCount % 3)}` : "0"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Clock className="h-3 w-3" />
        <span className="truncate">Last cmd: {lastCommand}</span>
        <ArrowRight className="h-3 w-3 ml-auto shrink-0" />
      </div>
    </div>
  );
}
