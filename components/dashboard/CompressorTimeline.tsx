"use client";

import { useColdStore } from "@/store";
import type { SensorReading } from "@/types";

function buildBands(history: SensorReading[]) {
  if (!history.length) return [];

  const bands: { start: number; end: number; on: boolean }[] = [];
  let currentState = history[0]!.compressorOn;
  let startIdx = 0;

  for (let i = 1; i < history.length; i++) {
    if (history[i]!.compressorOn !== currentState) {
      bands.push({ start: startIdx, end: i - 1, on: currentState });
      currentState = history[i]!.compressorOn;
      startIdx = i;
    }
  }
  bands.push({ start: startIdx, end: history.length - 1, on: currentState });
  return bands;
}

export function CompressorTimeline() {
  const history = useColdStore((s) => s.history);
  const total = history.length;
  const bands = buildBands(history);

  if (!total) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>{history[0] ? new Date(history[0].timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}</span>
        <span className="font-medium text-slate-700">Compressor Timeline</span>
        <span>Now</span>
      </div>
      <div className="relative h-6 w-full overflow-hidden rounded-md bg-slate-100">
        {bands.map((band, i) => {
          const left = (band.start / total) * 100;
          const width = ((band.end - band.start + 1) / total) * 100;
          return (
            <div
              key={i}
              className="absolute top-0 h-full transition-all"
              style={{
                left: `${left}%`,
                width: `${width}%`,
                background: band.on
                  ? "linear-gradient(to right, #3b82f6, #6366f1)"
                  : "transparent",
                opacity: band.on ? 0.7 : 1,
              }}
            />
          );
        })}
        {/* Door open overlay */}
        {history.map((r, i) =>
          r.doorOpen ? (
            <div
              key={`door-${i}`}
              className="absolute top-0 h-full w-px bg-amber-400 opacity-60"
              style={{ left: `${(i / total) * 100}%` }}
            />
          ) : null
        )}
      </div>
      <div className="flex gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-3 rounded-sm bg-blue-500/70" />
          <span>Compressor ON</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-3 rounded-sm bg-slate-200" />
          <span>Compressor OFF</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-0.5 bg-amber-400" />
          <span>Door event</span>
        </div>
      </div>
    </div>
  );
}
