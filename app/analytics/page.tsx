"use client";

import { BarChart3 } from "lucide-react";
import { CycleStats } from "@/components/analytics/CycleStats";
import { DailyReportCards } from "@/components/analytics/DailyReportCards";
import { EnergyOptimization } from "@/components/analytics/EnergyOptimization";
import { Separator } from "@/components/ui/separator";

export default function AnalyticsPage() {
  return (
    <div className="p-6 space-y-8 max-w-[1600px]">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <p className="text-sm text-slate-500 mt-0.5">Storage cycles, daily reports, and energy analysis</p>
      </div>

      {/* Cycle stats */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-4 w-4 text-blue-500" />
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
            Storage Cycle Analytics
          </h2>
        </div>
        <CycleStats />
      </section>

      <Separator />

      {/* Daily reports */}
      <section>
        <DailyReportCards />
      </section>

      <Separator />

      {/* Energy optimization */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
            Energy Optimization
          </h2>
        </div>
        <EnergyOptimization />
      </section>
    </div>
  );
}
