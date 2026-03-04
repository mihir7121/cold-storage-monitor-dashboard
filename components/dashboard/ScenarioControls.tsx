"use client";

import { Flame, Wind, Zap, Wrench, DoorOpen } from "lucide-react";
import { useColdStore } from "@/store";
import { cn } from "@/lib/utils";
import type { Scenario } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const scenarios: { value: Scenario; label: string; description: string }[] = [
  { value: "normal", label: "Normal", description: "Standard operating conditions" },
  { value: "door-open", label: "Door Left Open", description: "Forces door open — temp rises" },
  { value: "power-failure", label: "Power Failure", description: "All power cut — no cooling" },
  { value: "compressor-malfunction", label: "Compressor Fault", description: "Erratic compressor cycling" },
  { value: "heat-wave", label: "Heat Wave", description: "High ambient temp, extra load" },
];

export function ScenarioControls() {
  const scenario = useColdStore((s) => s.scenario);
  const setScenario = useColdStore((s) => s.setScenario);

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-slate-500 shrink-0">Scenario:</span>
      <Select value={scenario} onValueChange={(v) => setScenario(v as Scenario)}>
        <SelectTrigger className={cn(
          "h-8 w-52 text-xs font-medium",
          scenario !== "normal" && "border-amber-300 bg-amber-50 text-amber-800"
        )}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {scenarios.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              <div className="flex flex-col">
                <span className="font-medium">{s.label}</span>
                <span className="text-[10px] text-slate-400">{s.description}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
