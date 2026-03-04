"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, AlertCircle, Info, CheckCircle } from "lucide-react";
import { useColdStore } from "@/store";
import { formatTimestamp } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Alert } from "@/types";

function AlertIcon({ severity }: { severity: Alert["severity"] }) {
  switch (severity) {
    case "critical": return <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />;
    case "warning": return <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />;
    case "info": return <Info className="h-4 w-4 text-blue-500 shrink-0" />;
  }
}

export function ActiveAlerts() {
  const alerts = useColdStore((s) => s.alerts);
  const acknowledgeAlert = useColdStore((s) => s.acknowledgeAlert);

  const active = alerts.filter((a) => a.status === "active");

  if (active.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"
      >
        <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
        <div>
          <p className="text-sm font-medium text-emerald-800">All systems nominal</p>
          <p className="text-xs text-emerald-600">No active alerts</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-2">
      <AnimatePresence>
        {active.slice(0, 5).map((alert) => (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className={`flex items-start gap-3 rounded-xl border p-3.5 ${
              alert.severity === "critical"
                ? "border-red-200 bg-red-50"
                : alert.severity === "warning"
                ? "border-amber-200 bg-amber-50"
                : "border-blue-200 bg-blue-50"
            }`}
          >
            <AlertIcon severity={alert.severity} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-800 leading-snug">
                {alert.type.replace(/-/g, " ").toUpperCase()}
              </p>
              <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                {alert.message}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                {formatTimestamp(alert.timestamp)}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-[10px] shrink-0"
              onClick={() => acknowledgeAlert(alert.id)}
            >
              ACK
            </Button>
          </motion.div>
        ))}
      </AnimatePresence>
      {active.length > 5 && (
        <p className="text-xs text-slate-500 text-center">
          +{active.length - 5} more alerts
        </p>
      )}
    </div>
  );
}
