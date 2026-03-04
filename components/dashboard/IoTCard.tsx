"use client";

import { motion } from "framer-motion";
import { Wifi, Radio, Heart, Clock } from "lucide-react";
import { useColdStore } from "@/store";
import { formatTimestamp, formatDuration } from "@/lib/utils";

function SignalBars({ strength }: { strength: number }) {
  // strength 0-4
  return (
    <div className="flex items-end gap-0.5 h-4">
      {[1, 2, 3, 4].map((bar) => (
        <div
          key={bar}
          className={`w-1 rounded-sm transition-all ${
            bar <= strength ? "bg-emerald-500" : "bg-slate-200"
          }`}
          style={{ height: `${25 * bar}%` }}
        />
      ))}
    </div>
  );
}

export function IoTCard() {
  const tickCount = useColdStore((s) => s.tickCount);
  const isPowered = useColdStore((s) => s.isPowered);
  const reading = useColdStore((s) => s.reading);

  // Simulated signal: 3-4 bars, occasionally drops
  const signalStrength = isPowered
    ? tickCount % 23 === 0 ? 2 : tickCount % 7 === 0 ? 3 : 4
    : 0;

  const connectionType = tickCount % 120 < 5 ? "4G" : "WiFi";
  const uptimeSecs = tickCount;

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100">
          <Radio className="h-4 w-4 text-teal-600" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">IoT Communication Module</p>
          <p className="text-xs text-slate-500">4G / WiFi Dual-Band</p>
        </div>
        <div className="ml-auto">
          <SignalBars strength={signalStrength} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">Network</p>
          <div className="flex items-center gap-1">
            <Wifi className="h-3.5 w-3.5 text-teal-500" />
            <p className="text-sm font-bold text-slate-800">{connectionType}</p>
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">Signal</p>
          <p className={`text-sm font-bold ${
            signalStrength >= 3 ? "text-emerald-600" :
            signalStrength >= 2 ? "text-amber-500" : "text-red-500"
          }`}>
            {signalStrength > 0 ? `${signalStrength * 25}%` : "No signal"}
          </p>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">Uptime</p>
          <p className="text-sm font-bold text-slate-800">
            {formatDuration(uptimeSecs)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <motion.div
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <Heart className="h-3 w-3 text-red-400" />
        </motion.div>
        <span>Last heartbeat: {formatTimestamp(reading.timestamp)}</span>
      </div>
    </div>
  );
}
