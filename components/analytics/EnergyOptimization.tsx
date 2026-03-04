"use client";

import { useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Leaf, Zap, Shield, Minus, ArrowUp, ArrowDown, RefreshCw } from "lucide-react";
import { useColdStore } from "@/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { OptimizationMode } from "@/types";

const modes: { value: OptimizationMode; label: string; icon: React.ReactNode; desc: string }[] = [
  { value: "Off", label: "Off", icon: <Minus className="h-4 w-4" />, desc: "No optimization applied" },
  { value: "Eco", label: "Eco", icon: <Leaf className="h-4 w-4" />, desc: "Maximize energy savings" },
  { value: "Balanced", label: "Balanced", icon: <Zap className="h-4 w-4" />, desc: "Balance savings & performance" },
  { value: "Max Safety", label: "Max Safety", icon: <Shield className="h-4 w-4" />, desc: "Prioritize product safety" },
];

function generateProjectedData(mode: OptimizationMode, powerKWhToday: number) {
  const savingsMap: Record<OptimizationMode, number> = {
    Off: 0, Eco: 0.18, Balanced: 0.10, "Max Safety": 0.04,
  };
  const savings = savingsMap[mode];
  const now = new Date();
  const data = [];
  for (let i = 0; i < 7; i++) {
    const h = (now.getHours() + i + 1) % 24;
    const baseline = 2.5 + Math.sin(h / 24 * Math.PI * 2) * 0.8 + 2;
    data.push({
      hour: `${h}:00`,
      baseline: parseFloat(baseline.toFixed(2)),
      projected: parseFloat((baseline * (1 - savings)).toFixed(2)),
    });
  }
  return data;
}

export function EnergyOptimization() {
  const optimizationMode = useColdStore((s) => s.optimizationMode);
  const setOptimizationMode = useColdStore((s) => s.setOptimizationMode);
  const recommendations = useColdStore((s) => s.recommendations);
  const refreshRecommendations = useColdStore((s) => s.refreshRecommendations);
  const powerKWhToday = useColdStore((s) => s.powerKWhToday);

  const projectedData = generateProjectedData(optimizationMode, powerKWhToday);

  const totalSavings =
    optimizationMode === "Off" ? 0
    : optimizationMode === "Eco" ? 18
    : optimizationMode === "Balanced" ? 10
    : 4;

  // Refresh recommendations every minute
  useEffect(() => {
    const id = setInterval(refreshRecommendations, 60000);
    return () => clearInterval(id);
  }, [refreshRecommendations]);

  return (
    <div className="space-y-4">
      {/* Mode selector */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {modes.map(({ value, label, icon, desc }) => (
          <button
            key={value}
            onClick={() => setOptimizationMode(value)}
            className={cn(
              "flex flex-col gap-1.5 rounded-xl border p-3.5 text-left transition-all",
              optimizationMode === value
                ? "border-blue-300 bg-blue-50 shadow-sm"
                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
            )}
          >
            <div className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg",
              optimizationMode === value ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-500"
            )}>
              {icon}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">{label}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{desc}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Recommendations */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Recommendations</CardTitle>
              <Button variant="ghost" size="sm" onClick={refreshRecommendations} className="h-7 gap-1 text-xs">
                <RefreshCw className="h-3 w-3" />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {recommendations.map((rec) => (
              <div key={rec.id} className="rounded-lg border bg-slate-50/50 p-3 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-800">{rec.title}</p>
                  <Badge
                    variant={rec.priority === "high" ? "error" : rec.priority === "medium" ? "warning" : "muted"}
                    className="text-[10px] shrink-0"
                  >
                    {rec.priority}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{rec.description}</p>
                <div className="flex items-center gap-1 text-xs">
                  <ArrowDown className="h-3 w-3 text-emerald-500" />
                  <span className="font-medium text-emerald-600">
                    Est. {rec.estimatedSavings}% savings
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Projected energy chart */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Projected Energy — Next 6h</CardTitle>
              {totalSavings > 0 && (
                <Badge variant="success" className="text-xs gap-1">
                  <ArrowDown className="h-3 w-3" />
                  {totalSavings}% vs baseline
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={projectedData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}kW`} />
                  <Tooltip contentStyle={{ fontSize: 11 }} formatter={(v: any, name: string) => [`${v} kW`, name === "baseline" ? "Baseline" : "Projected"]} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="baseline" name="Baseline" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="4 3" dot={false} />
                  <Line type="monotone" dataKey="projected" name="Projected" stroke="#3b82f6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
