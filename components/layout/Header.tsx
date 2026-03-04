"use client";

import { Building2, ChevronDown, Cpu, Pause, Play, Zap } from "lucide-react";
import { useColdStore, deriveStatus } from "@/store";
import { cn, statusPillVariant } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function Header() {
  const facility = useColdStore((s) => s.facility);
  const unit = useColdStore((s) => s.unit);
  const facilities = useColdStore((s) => s.facilities);
  const units = useColdStore((s) => s.units);
  const setFacility = useColdStore((s) => s.setFacility);
  const setUnit = useColdStore((s) => s.setUnit);
  const isLive = useColdStore((s) => s.isLive);
  const toggleLive = useColdStore((s) => s.toggleLive);
  const reading = useColdStore((s) => s.reading);
  const alerts = useColdStore((s) => s.alerts);
  const targetTemp = useColdStore((s) => s.targetTemp);

  const status = deriveStatus(reading, alerts, targetTemp);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-white/80 backdrop-blur px-6 shadow-sm">
      {/* Facility selector */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors">
            <Building2 className="h-4 w-4 text-slate-500" />
            <span>{facility}</span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <DropdownMenuLabel className="text-xs">Select Facility</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {facilities.map((f) => (
            <DropdownMenuItem
              key={f}
              className={cn(f === facility && "bg-accent")}
              onClick={() => setFacility(f)}
            >
              {f}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <span className="text-slate-300">/</span>

      {/* Unit selector */}
      <Select value={unit} onValueChange={setUnit}>
        <SelectTrigger className="h-8 w-[130px] border-none bg-slate-100 text-sm font-medium shadow-none focus:ring-0">
          <div className="flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 text-slate-500" />
            <SelectValue />
          </div>
        </SelectTrigger>
        <SelectContent>
          {units.map((u) => (
            <SelectItem key={u} value={u}>{u}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Status pill */}
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
          statusPillVariant(status)
        )}
      >
        <span className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "Healthy" ? "bg-emerald-500 animate-pulse-soft" :
          status === "Warning" ? "bg-amber-500 animate-pulse" :
          "bg-red-500 animate-pulse"
        )} />
        {status}
      </span>

      <div className="flex-1" />

      {/* Live / Pause toggle */}
      <Button
        variant={isLive ? "default" : "outline"}
        size="sm"
        onClick={toggleLive}
        className="gap-1.5"
      >
        {isLive ? (
          <>
            <Zap className="h-3.5 w-3.5" />
            Live
          </>
        ) : (
          <>
            <Pause className="h-3.5 w-3.5" />
            Paused
          </>
        )}
      </Button>
    </header>
  );
}
