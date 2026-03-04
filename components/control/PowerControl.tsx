"use client";

import { motion } from "framer-motion";
import { Power, Zap, Wind } from "lucide-react";
import { useColdStore } from "@/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { CoolingIntensity } from "@/types";

const intensities: { value: CoolingIntensity; label: string; desc: string; color: string }[] = [
  { value: "Low", label: "Low", desc: "Gentle cooling, energy-efficient", color: "bg-teal-100 text-teal-700 border-teal-200 hover:bg-teal-50" },
  { value: "Med", label: "Medium", desc: "Balanced performance", color: "bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-50" },
  { value: "High", label: "High", desc: "Maximum cooling power", color: "bg-indigo-100 text-indigo-700 border-indigo-200 hover:bg-indigo-50" },
];

export function PowerControl() {
  const isPowered = useColdStore((s) => s.isPowered);
  const coolingIntensity = useColdStore((s) => s.coolingIntensity);
  const setPower = useColdStore((s) => s.setPower);
  const setCoolingIntensity = useColdStore((s) => s.setCoolingIntensity);
  const logOperatorAction = useColdStore((s) => s.logOperatorAction);
  const toggleLive = useColdStore((s) => s.toggleLive);
  const isLive = useColdStore((s) => s.isLive);

  function handlePowerToggle() {
    const newState = !isPowered;
    setPower(newState);
    if (newState && !isLive) toggleLive(); // resume sim on power-on
    logOperatorAction(
      newState ? "Power ON" : "Power OFF",
      `Unit master power turned ${newState ? "on" : "off"}`
    );
    toast[newState ? "success" : "warning"](
      `Unit ${newState ? "powered on" : "powered off"}`,
      { description: newState ? "Simulation resumed" : "Cooling halted" }
    );
  }

  function handleIntensityChange(intensity: CoolingIntensity) {
    setCoolingIntensity(intensity);
    logOperatorAction("Cooling Intensity", `Set to ${intensity}`);
    toast.info(`Cooling intensity: ${intensity}`);
  }

  return (
    <div className="space-y-4">
      {/* Master power */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Power className="h-4 w-4 text-slate-500" />
            Master Power
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-5">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handlePowerToggle}
              className={cn(
                "flex h-20 w-20 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 shadow-sm transition-all font-semibold text-sm",
                isPowered
                  ? "border-emerald-400 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  : "border-slate-300 bg-slate-100 text-slate-500 hover:bg-slate-200"
              )}
            >
              <motion.div
                animate={isPowered ? { rotate: [0, 10, -10, 0] } : {}}
                transition={{ duration: 0.4 }}
              >
                <Power className={cn("h-7 w-7", isPowered ? "text-emerald-600" : "text-slate-400")} />
              </motion.div>
              {isPowered ? "ON" : "OFF"}
            </motion.button>

            <div>
              <p className="text-sm font-medium text-slate-700">
                Unit is currently{" "}
                <span className={isPowered ? "text-emerald-600" : "text-slate-400"}>
                  {isPowered ? "running" : "offline"}
                </span>
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {isPowered
                  ? "Click to power off the unit"
                  : "Click to restore power"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cooling intensity */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Wind className="h-4 w-4 text-cyan-500" />
            Cooling Intensity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            {intensities.map(({ value, label, desc, color }) => (
              <motion.button
                key={value}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleIntensityChange(value)}
                disabled={!isPowered}
                className={cn(
                  "flex flex-col gap-1.5 rounded-xl border p-3 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed",
                  coolingIntensity === value
                    ? "border-blue-400 bg-blue-50 shadow-sm ring-1 ring-blue-400/30"
                    : "border-slate-200 bg-white hover:border-slate-300"
                )}
              >
                <div className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold",
                  coolingIntensity === value ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-500"
                )}>
                  <Zap className="h-3.5 w-3.5" />
                </div>
                <p className="text-sm font-semibold text-slate-800">{label}</p>
                <p className="text-[10px] text-slate-400 leading-snug">{desc}</p>
              </motion.button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
