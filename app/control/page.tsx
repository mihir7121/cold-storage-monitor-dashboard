"use client";

import { Settings2, Info } from "lucide-react";
import { TempControl } from "@/components/control/TempControl";
import { PowerControl } from "@/components/control/PowerControl";
import { EmergencyShutdown } from "@/components/control/EmergencyShutdown";
import { OperatorLog } from "@/components/control/OperatorLog";
import { ControllerCard } from "@/components/dashboard/ControllerCard";
import { IoTCard } from "@/components/dashboard/IoTCard";
import { ScenarioControls } from "@/components/dashboard/ScenarioControls";

export default function ControlPage() {
  return (
    <div className="p-6 space-y-6 max-w-[1600px]">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Remote Control</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Adjust setpoints, manage power, and run diagnostics
          </p>
        </div>
        <ScenarioControls />
      </div>

      {/* Warning banner */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
        <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-800">
          All control actions are logged and audited. Changes take effect immediately and will update simulation state.
          Only authorized operators should use the Remote Control panel.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Left: temp + power controls */}
        <div className="lg:col-span-2 space-y-4">
          <TempControl />
          <PowerControl />
        </div>

        {/* Right: emergency + hardware status */}
        <div className="space-y-4">
          <EmergencyShutdown />
          <ControllerCard />
          <IoTCard />
        </div>
      </div>

      {/* Operator log */}
      <OperatorLog />
    </div>
  );
}
