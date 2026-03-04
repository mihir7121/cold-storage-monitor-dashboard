"use client";

import { motion } from "framer-motion";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  delta?: string;
  deltaDirection?: "up" | "down" | "neutral";
  deltaLabel?: string;
  icon: React.ReactNode;
  accent: string; // Tailwind color class for gradient
  status?: "normal" | "warning" | "critical";
  badge?: string;
  className?: string;
}

export function MetricCard({
  label,
  value,
  unit,
  delta,
  deltaDirection = "neutral",
  deltaLabel,
  icon,
  accent,
  status = "normal",
  badge,
  className,
}: MetricCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "relative overflow-hidden rounded-xl border bg-white p-5 shadow-sm",
        status === "warning" && "border-amber-200 bg-amber-50/30",
        status === "critical" && "border-red-200 bg-red-50/30",
        className
      )}
    >
      {/* Accent top border */}
      <div className={cn("absolute inset-x-0 top-0 h-0.5", accent)} />

      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-widest text-slate-500">
            {label}
          </p>
          <div className="flex items-baseline gap-1.5">
            <motion.span
              key={value}
              initial={{ opacity: 0.6, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.15 }}
              className="text-3xl font-bold tabular-nums text-slate-900"
            >
              {value}
            </motion.span>
            {unit && (
              <span className="text-sm font-medium text-slate-500">{unit}</span>
            )}
          </div>

          {delta !== undefined && (
            <div className="flex items-center gap-1 text-xs">
              {deltaDirection === "up" ? (
                <TrendingUp className="h-3 w-3 text-red-500" />
              ) : deltaDirection === "down" ? (
                <TrendingDown className="h-3 w-3 text-emerald-500" />
              ) : (
                <Minus className="h-3 w-3 text-slate-400" />
              )}
              <span
                className={cn(
                  "font-medium",
                  deltaDirection === "up" ? "text-red-500" :
                  deltaDirection === "down" ? "text-emerald-600" :
                  "text-slate-400"
                )}
              >
                {delta}
              </span>
              {deltaLabel && (
                <span className="text-slate-400">{deltaLabel}</span>
              )}
            </div>
          )}
        </div>

        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl",
            status === "critical"
              ? "bg-red-100 text-red-600"
              : status === "warning"
              ? "bg-amber-100 text-amber-600"
              : "bg-slate-100 text-slate-600"
          )}
        >
          {icon}
        </div>
      </div>

      {badge && (
        <div className="mt-3 pt-3 border-t border-slate-100">
          <span className="text-xs text-slate-500">{badge}</span>
        </div>
      )}
    </motion.div>
  );
}
