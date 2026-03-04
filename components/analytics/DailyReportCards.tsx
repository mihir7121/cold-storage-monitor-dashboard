"use client";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Download, TrendingUp, Battery, Clock, Boxes } from "lucide-react";
import { useColdStore } from "@/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { downloadJSON, formatEnergy } from "@/lib/utils";
import { SeededRNG } from "@/lib/rng";

function generateHourlyEnergyData(powerKWhToday: number) {
  const rng = new SeededRNG(Date.now() % 10000);
  const now = new Date();
  const currentHour = now.getHours();
  const data = [];
  let accumulated = 0;
  for (let h = 0; h <= currentHour; h++) {
    const base = h < 6 ? 1.8 : h < 10 ? 3.2 : h < 14 ? 4.1 : h < 18 ? 3.6 : 2.8;
    const val = base + (rng.next() - 0.5) * 0.8;
    accumulated += val;
    data.push({ hour: `${h}:00`, kwh: parseFloat(val.toFixed(2)) });
  }
  return data;
}

function generateStorageUtilization() {
  const rng = new SeededRNG(12345);
  const data = [];
  let util = 78;
  for (let h = 0; h < 24; h++) {
    util = Math.max(50, Math.min(98, util + (rng.next() - 0.5) * 4));
    data.push({ hour: `${h}:00`, utilization: parseFloat(util.toFixed(1)) });
  }
  return data;
}

export function DailyReportCards() {
  const reading = useColdStore((s) => s.reading);
  const history = useColdStore((s) => s.history);
  const powerKWhToday = useColdStore((s) => s.powerKWhToday);
  const compressorCycles = useColdStore((s) => s.compressorCycles);
  const targetTemp = useColdStore((s) => s.targetTemp);

  const energyData = generateHourlyEnergyData(powerKWhToday);
  const utilData = generateStorageUtilization();
  const currentUtil = utilData[new Date().getHours()]?.utilization ?? 78;

  const compressorOnTicks = history.filter((r) => r.compressorOn).length;
  const runtimeHours = (compressorOnTicks / 3600).toFixed(2);

  const tempDataForChart = history
    .filter((_, i) => i % 30 === 0)
    .map((r) => ({
      time: new Date(r.timestamp).getHours() + ":" +
        String(new Date(r.timestamp).getMinutes()).padStart(2, "0"),
      temp: parseFloat(r.internalTemp.toFixed(2)),
    }));

  function handleDownload() {
    const report = {
      date: new Date().toISOString().split("T")[0],
      facility: "Warehouse A",
      unit: "Unit #12",
      summary: {
        runtimeHours: parseFloat(runtimeHours),
        compressorCycles,
        totalEnergyKWh: parseFloat(powerKWhToday.toFixed(2)),
        avgTemp: history.length
          ? parseFloat((history.reduce((s, r) => s + r.internalTemp, 0) / history.length).toFixed(2))
          : targetTemp,
        storageUtilization: currentUtil,
      },
      hourlyEnergy: energyData,
    };
    downloadJSON(report, `coldstore-report-${report.date}.json`);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-800">Daily Report</h3>
        <Button variant="outline" size="sm" onClick={handleDownload} className="gap-2">
          <Download className="h-3.5 w-3.5" />
          Download JSON
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-4">
        {/* Temperature graph */}
        <Card className="xl:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-500" />
              Temperature Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={tempDataForChart}>
                  <defs>
                    <linearGradient id="tempDaily" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="time" tick={{ fontSize: 9, fill: "#94a3b8" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis tick={{ fontSize: 9, fill: "#94a3b8" }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}°`} domain={[targetTemp - 5, targetTemp + 5]} />
                  <Tooltip formatter={(v: any) => [`${v}°C`, "Temp"]} contentStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="temp" stroke="#3b82f6" strokeWidth={2} fill="url(#tempDaily)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Energy */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Battery className="h-4 w-4 text-amber-500" />
              Energy Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-slate-900">
              {powerKWhToday.toFixed(1)} <span className="text-sm font-medium text-slate-500">kWh</span>
            </p>
            <div className="mt-3 h-28">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={energyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="hour" tick={{ fontSize: 9, fill: "#94a3b8" }} tickLine={false} axisLine={false} interval={3} />
                  <YAxis tick={{ fontSize: 9, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(v: any) => [`${v} kWh`, "Energy"]} contentStyle={{ fontSize: 11 }} />
                  <Bar dataKey="kwh" fill="#f59e0b" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Stats grid */}
        <div className="space-y-3">
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100">
                  <Clock className="h-4 w-4 text-indigo-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Runtime Hours</p>
                  <p className="text-xl font-bold tabular-nums">{runtimeHours}h</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100">
                  <Boxes className="h-4 w-4 text-teal-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Storage Utilization</p>
                  <p className="text-xl font-bold tabular-nums">{currentUtil}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
