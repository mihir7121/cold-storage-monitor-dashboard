"use client";

import { useState } from "react";
import { Thermometer, Check } from "lucide-react";
import { useColdStore } from "@/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { clamp } from "@/lib/utils";

const MIN_TEMP = -30;
const MAX_TEMP = 10;

export function TempControl() {
  const targetTemp = useColdStore((s) => s.targetTemp);
  const setTargetTemp = useColdStore((s) => s.setTargetTemp);
  const logOperatorAction = useColdStore((s) => s.logOperatorAction);
  const isPowered = useColdStore((s) => s.isPowered);

  const [pending, setPending] = useState(targetTemp);

  function handleApply() {
    const clamped = clamp(pending, MIN_TEMP, MAX_TEMP);
    setTargetTemp(clamped);
    logOperatorAction("Set Target Temperature", `Changed setpoint to ${clamped}°C`);
    toast.success(`Setpoint updated to ${clamped}°C`);
  }

  const changed = pending !== targetTemp;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Thermometer className="h-4 w-4 text-blue-500" />
          Temperature Setpoint
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Big display */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Current setpoint</p>
            <p className="text-4xl font-bold tabular-nums text-slate-900">{targetTemp}°C</p>
          </div>
          {changed && (
            <div>
              <p className="text-xs text-slate-500">Pending</p>
              <p className="text-4xl font-bold tabular-nums text-blue-500">{pending}°C</p>
            </div>
          )}
        </div>

        {/* Slider */}
        <div className="space-y-2">
          <Slider
            min={MIN_TEMP}
            max={MAX_TEMP}
            step={0.5}
            value={[pending]}
            onValueChange={([v]) => setPending(v!)}
            disabled={!isPowered}
            className="py-2"
          />
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>{MIN_TEMP}°C (min)</span>
            <span>{MAX_TEMP}°C (max)</span>
          </div>
        </div>

        {/* Numeric input */}
        <div className="flex items-center gap-3">
          <Input
            type="number"
            min={MIN_TEMP}
            max={MAX_TEMP}
            step={0.5}
            value={pending}
            onChange={(e) => setPending(clamp(parseFloat(e.target.value) || targetTemp, MIN_TEMP, MAX_TEMP))}
            disabled={!isPowered}
            className="w-28 tabular-nums font-medium"
          />
          <span className="text-sm text-slate-500">°C</span>
          <Button
            onClick={handleApply}
            disabled={!changed || !isPowered}
            className="ml-auto gap-1.5"
          >
            <Check className="h-4 w-4" />
            Apply
          </Button>
        </div>

        {!isPowered && (
          <p className="text-xs text-slate-400 text-center">
            Unit is offline — power on to change setpoint
          </p>
        )}
      </CardContent>
    </Card>
  );
}
