"use client";

import { motion } from "framer-motion";
import {
  Thermometer,
  Droplets,
  Zap,
  ZapOff,
  CloudSun,
  Activity,
  PlugZap,
} from "lucide-react";
import { useColdStore } from "@/store";
import { formatTemp, formatHumidity, formatPower, formatEnergy } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { TempHumidityChart } from "@/components/dashboard/TempHumidityChart";
import { PowerChart } from "@/components/dashboard/PowerChart";
import { CompressorTimeline } from "@/components/dashboard/CompressorTimeline";
import { DoorStatusCard } from "@/components/dashboard/DoorStatusCard";
import { EventLog } from "@/components/dashboard/EventLog";
import { ActiveAlerts } from "@/components/dashboard/ActiveAlerts";
import { ControllerCard } from "@/components/dashboard/ControllerCard";
import { IoTCard } from "@/components/dashboard/IoTCard";
import { ScenarioControls } from "@/components/dashboard/ScenarioControls";

const stagger = {
  container: { animate: { transition: { staggerChildren: 0.05 } } },
  item: { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } },
};

export default function DashboardPage() {
  const reading = useColdStore((s) => s.reading);
  const history = useColdStore((s) => s.history);
  const targetTemp = useColdStore((s) => s.targetTemp);
  const powerKWhToday = useColdStore((s) => s.powerKWhToday);
  const compressorCycles = useColdStore((s) => s.compressorCycles);

  // 5-min delta (300 ticks ago)
  const fiveMinAgo = history[Math.max(0, history.length - 301)];
  const tempDelta = fiveMinAgo
    ? (reading.internalTemp - fiveMinAgo.internalTemp).toFixed(1)
    : null;

  const tempStatus =
    Math.abs(reading.internalTemp - targetTemp) > 2.5
      ? "critical"
      : Math.abs(reading.internalTemp - targetTemp) > 1.5
      ? "warning"
      : "normal";

  return (
    <div className="p-6 space-y-6 max-w-[1600px]">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Live Monitoring</h1>
          <p className="text-sm text-slate-500 mt-0.5">Real-time telemetry — updates every second</p>
        </div>
        <ScenarioControls />
      </div>

      {/* Metric cards row */}
      <motion.div
        variants={stagger.container}
        initial="initial"
        animate="animate"
        className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6"
      >
        <motion.div variants={stagger.item} className="xl:col-span-1 col-span-1">
          <MetricCard
            label="Internal Temp"
            value={reading.internalTemp.toFixed(1)}
            unit="°C"
            delta={tempDelta !== null ? `${parseFloat(tempDelta) >= 0 ? "+" : ""}${tempDelta}°C` : undefined}
            deltaDirection={
              tempDelta === null ? "neutral"
                : parseFloat(tempDelta) > 0.1 ? "up"
                : parseFloat(tempDelta) < -0.1 ? "down"
                : "neutral"
            }
            deltaLabel="5 min"
            icon={<Thermometer className="h-5 w-5" />}
            accent="bg-blue-500"
            status={tempStatus}
            badge={`Setpoint: ${targetTemp}°C`}
          />
        </motion.div>

        <motion.div variants={stagger.item} className="xl:col-span-1 col-span-1">
          <MetricCard
            label="Humidity"
            value={reading.humidity.toFixed(1)}
            unit="%"
            icon={<Droplets className="h-5 w-5" />}
            accent="bg-cyan-500"
            status={reading.humidity > 80 ? "warning" : "normal"}
          />
        </motion.div>

        <motion.div variants={stagger.item} className="xl:col-span-1 col-span-1">
          <MetricCard
            label="Power Draw"
            value={reading.powerKW.toFixed(2)}
            unit="kW"
            icon={<PlugZap className="h-5 w-5" />}
            accent="bg-amber-500"
            badge={`Today: ${formatEnergy(powerKWhToday)}`}
          />
        </motion.div>

        <motion.div variants={stagger.item} className="xl:col-span-1 col-span-1">
          <MetricCard
            label="Compressor"
            value={reading.compressorOn ? "ON" : "OFF"}
            icon={
              reading.compressorOn ? (
                <Zap className="h-5 w-5" />
              ) : (
                <ZapOff className="h-5 w-5" />
              )
            }
            accent={reading.compressorOn ? "bg-indigo-500" : "bg-slate-300"}
            badge={`${compressorCycles} cycles today`}
          />
        </motion.div>

        <motion.div variants={stagger.item} className="xl:col-span-1 col-span-1">
          <MetricCard
            label="Outside Temp"
            value={reading.outsideTemp.toFixed(1)}
            unit="°C"
            icon={<CloudSun className="h-5 w-5" />}
            accent="bg-orange-400"
          />
        </motion.div>

        <motion.div variants={stagger.item} className="xl:col-span-1 col-span-1">
          <MetricCard
            label="Energy Today"
            value={powerKWhToday.toFixed(1)}
            unit="kWh"
            icon={<Activity className="h-5 w-5" />}
            accent="bg-emerald-500"
          />
        </motion.div>
      </motion.div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Temp + Humidity chart — wider */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Temperature & Humidity — Last 15 min</CardTitle>
          </CardHeader>
          <CardContent>
            <TempHumidityChart />
            <div className="mt-4">
              <CompressorTimeline />
            </div>
          </CardContent>
        </Card>

        {/* Power chart + Door status */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Power Consumption (kW)</CardTitle>
            </CardHeader>
            <CardContent>
              <PowerChart />
            </CardContent>
          </Card>
          <DoorStatusCard />
        </div>
      </div>

      {/* Bottom row: Active Alerts + Event Log + Controllers */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Active alerts */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Active Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <ActiveAlerts />
          </CardContent>
        </Card>

        {/* Event Log */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Event Log</CardTitle>
          </CardHeader>
          <CardContent>
            <EventLog />
          </CardContent>
        </Card>

        {/* Controller cards */}
        <div className="space-y-4">
          <ControllerCard />
          <IoTCard />
        </div>
      </div>
    </div>
  );
}
