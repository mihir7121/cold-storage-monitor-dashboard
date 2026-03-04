"use client";

import { ClipboardList, User } from "lucide-react";
import { useColdStore } from "@/store";
import { formatDate } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

export function OperatorLog() {
  const operatorLog = useColdStore((s) => s.operatorLog);

  return (
    <div className="rounded-xl border bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <ClipboardList className="h-4 w-4 text-slate-500" />
        <p className="text-sm font-semibold text-slate-800">Operator Actions Log</p>
      </div>
      <ScrollArea className="h-56 px-4 py-2">
        {operatorLog.length === 0 ? (
          <div className="flex h-40 items-center justify-center">
            <p className="text-xs text-slate-400">No operator actions yet</p>
          </div>
        ) : (
          <div className="space-y-0">
            {operatorLog.map((entry) => (
              <div key={entry.id} className="flex items-start gap-3 py-2.5 border-b border-slate-50 last:border-0">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 mt-0.5">
                  <User className="h-3 w-3 text-slate-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800">{entry.action}</p>
                  {entry.details && (
                    <p className="text-xs text-slate-500 mt-0.5">{entry.details}</p>
                  )}
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {entry.operator} · {formatDate(entry.timestamp)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
