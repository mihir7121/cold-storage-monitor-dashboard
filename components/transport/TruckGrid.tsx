"use client";

import { motion } from "framer-motion";
import { Truck, Wrench, ArrowRight, Thermometer, Package } from "lucide-react";
import { useColdStore } from "@/store";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { TransportUnit } from "@/types";

function statusBadge(status: TransportUnit["status"]) {
  switch (status) {
    case "Available": return <Badge variant="success">{status}</Badge>;
    case "In Transit": return <Badge variant="warning">{status}</Badge>;
    case "Maintenance": return <Badge variant="muted">{status}</Badge>;
  }
}

function TruckCard({ truck }: { truck: TransportUnit }) {
  const isAvailable = truck.status === "Available";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border bg-white p-4 shadow-sm space-y-3 transition-all ${
        isAvailable ? "hover:border-blue-200 hover:shadow-md cursor-pointer" : "opacity-80"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${
            isAvailable ? "bg-blue-100" : truck.status === "In Transit" ? "bg-amber-100" : "bg-slate-100"
          }`}>
            {truck.status === "Maintenance" ? (
              <Wrench className="h-4 w-4 text-slate-500" />
            ) : (
              <Truck className={`h-4 w-4 ${isAvailable ? "text-blue-600" : "text-amber-600"}`} />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">{truck.name}</p>
            <p className="text-xs text-slate-500">{truck.currentLocation}</p>
          </div>
        </div>
        {statusBadge(truck.status)}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-slate-50 px-2.5 py-1.5">
          <p className="text-[10px] text-slate-400">Capacity</p>
          <div className="flex items-center gap-1 mt-0.5">
            <Package className="h-3 w-3 text-slate-500" />
            <span className="text-xs font-semibold text-slate-700">{truck.capacity}t</span>
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 px-2.5 py-1.5">
          <p className="text-[10px] text-slate-400">Temp Range</p>
          <div className="flex items-center gap-1 mt-0.5">
            <Thermometer className="h-3 w-3 text-blue-400" />
            <span className="text-xs font-semibold text-slate-700">
              {truck.tempRange[0]}° to {truck.tempRange[1]}°C
            </span>
          </div>
        </div>
      </div>

      {truck.status === "In Transit" && truck.returnDate && (
        <div className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 rounded-lg px-2.5 py-1.5">
          <ArrowRight className="h-3 w-3" />
          Returns: {formatDate(truck.returnDate)}
        </div>
      )}
      {truck.status === "Maintenance" && (
        <p className="text-xs text-slate-400 bg-slate-50 rounded-lg px-2.5 py-1.5">
          Under scheduled maintenance
        </p>
      )}
    </motion.div>
  );
}

export function TruckGrid() {
  const trucks = useColdStore((s) => s.trucks);

  const available = trucks.filter((t) => t.status === "Available").length;
  const inTransit = trucks.filter((t) => t.status === "In Transit").length;
  const maintenance = trucks.filter((t) => t.status === "Maintenance").length;

  return (
    <div className="space-y-4">
      {/* Summary pills */}
      <div className="flex gap-3">
        <div className="flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {available} Available
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          {inTransit} In Transit
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
          {maintenance} Maintenance
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {trucks.map((truck) => (
          <TruckCard key={truck.id} truck={truck} />
        ))}
      </div>
    </div>
  );
}
