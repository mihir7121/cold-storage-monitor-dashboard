"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  DoorOpen,
  DoorClosed,
  Zap,
  ZapOff,
  Power,
  PowerOff,
  AlertTriangle,
  Settings,
  ArrowDownUp,
} from "lucide-react";
import { useColdStore } from "@/store";
import { formatTimestamp } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { EventLogEntry } from "@/types";

function EventIcon({ type }: { type: EventLogEntry["type"] }) {
  const cls = "h-3.5 w-3.5";
  switch (type) {
    case "door-open": return <DoorOpen className={`${cls} text-amber-500`} />;
    case "door-close": return <DoorClosed className={`${cls} text-emerald-500`} />;
    case "compressor-on": return <Zap className={`${cls} text-blue-500`} />;
    case "compressor-off": return <ZapOff className={`${cls} text-slate-400`} />;
    case "power-on": return <Power className={`${cls} text-emerald-500`} />;
    case "power-off": return <PowerOff className={`${cls} text-red-500`} />;
    case "alert-triggered": return <AlertTriangle className={`${cls} text-red-500`} />;
    case "scenario-change": return <Settings className={`${cls} text-purple-500`} />;
    default: return <ArrowDownUp className={`${cls} text-slate-400`} />;
  }
}

export function EventLog() {
  const eventLog = useColdStore((s) => s.eventLog);

  return (
    <ScrollArea className="h-52">
      <div className="space-y-0">
        <AnimatePresence initial={false}>
          {eventLog.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">
              No events yet
            </p>
          ) : (
            eventLog.slice(0, 40).map((entry, i) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, delay: i === 0 ? 0 : 0 }}
                className="flex items-start gap-2.5 py-2 border-b border-slate-50 last:border-0"
              >
                <div className="mt-0.5 shrink-0">
                  <EventIcon type={entry.type} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-700 leading-snug truncate">
                    {entry.message}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] text-slate-400 tabular-nums">
                  {formatTimestamp(entry.timestamp)}
                </span>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </ScrollArea>
  );
}
