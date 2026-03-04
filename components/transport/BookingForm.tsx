"use client";

import { useState } from "react";
import { CalendarClock, MapPin, Thermometer, Package, Truck } from "lucide-react";
import { useColdStore } from "@/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import type { BookingFormData } from "@/types";

const LOCATIONS = [
  "Warehouse A — Bay 1", "Warehouse A — Bay 2", "Warehouse B — Bay 3",
  "Warehouse B — Bay 4", "Chennai Cold Hub", "Mumbai Depot",
  "Delhi Distribution Centre", "Bangalore Store #7",
];

const now = new Date();
now.setMinutes(Math.ceil(now.getMinutes() / 15) * 15, 0, 0);

export function BookingForm() {
  const trucks = useColdStore((s) => s.trucks);
  const addBooking = useColdStore((s) => s.addBooking);

  const [form, setForm] = useState<BookingFormData>({
    truckId: "",
    pickupLocation: "",
    dropoffLocation: "",
    dateTime: now.toISOString().slice(0, 16),
    requiredTemp: -18,
    loadPercent: 80,
  });

  const availableTrucks = trucks.filter((t) => t.status === "Available");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.truckId) { toast.error("Please select a transport unit."); return; }
    if (!form.pickupLocation || !form.dropoffLocation) {
      toast.error("Please specify pickup and dropoff locations."); return;
    }
    addBooking(form);
    toast.success("Booking confirmed!", {
      description: `${trucks.find((t) => t.id === form.truckId)?.name} booked successfully.`,
    });
    setForm({
      truckId: "",
      pickupLocation: "",
      dropoffLocation: "",
      dateTime: now.toISOString().slice(0, 16),
      requiredTemp: -18,
      loadPercent: 80,
    });
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-blue-500" />
          New Booking
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Transport unit */}
            <div className="space-y-1.5">
              <Label className="text-xs">Transport Unit</Label>
              <Select value={form.truckId} onValueChange={(v) => setForm({ ...form, truckId: v })}>
                <SelectTrigger>
                  <div className="flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-slate-400" />
                    <SelectValue placeholder="Select available unit" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {availableTrucks.length === 0 ? (
                    <SelectItem value="none" disabled>No units available</SelectItem>
                  ) : (
                    availableTrucks.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name} — {t.capacity}t ({t.tempRange[0]}° to {t.tempRange[1]}°C)
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Date/time */}
            <div className="space-y-1.5">
              <Label className="text-xs">Pickup Date & Time</Label>
              <Input
                type="datetime-local"
                value={form.dateTime}
                onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
              />
            </div>

            {/* Pickup */}
            <div className="space-y-1.5">
              <Label className="text-xs">Pickup Location</Label>
              <Select value={form.pickupLocation} onValueChange={(v) => setForm({ ...form, pickupLocation: v })}>
                <SelectTrigger>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <SelectValue placeholder="Select location" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {LOCATIONS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {/* Dropoff */}
            <div className="space-y-1.5">
              <Label className="text-xs">Dropoff Location</Label>
              <Select value={form.dropoffLocation} onValueChange={(v) => setForm({ ...form, dropoffLocation: v })}>
                <SelectTrigger>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-green-400" />
                    <SelectValue placeholder="Select destination" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {LOCATIONS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {/* Required temp */}
            <div className="space-y-1.5">
              <Label className="text-xs">Required Temperature (°C)</Label>
              <div className="flex items-center gap-2">
                <Thermometer className="h-4 w-4 text-blue-400 shrink-0" />
                <Input
                  type="number"
                  min={-30}
                  max={10}
                  value={form.requiredTemp}
                  onChange={(e) => setForm({ ...form, requiredTemp: parseFloat(e.target.value) || -18 })}
                  className="tabular-nums"
                />
              </div>
            </div>

            {/* Load % */}
            <div className="space-y-1.5">
              <Label className="text-xs">Load Percentage (%)</Label>
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-slate-400 shrink-0" />
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={form.loadPercent}
                  onChange={(e) => setForm({ ...form, loadPercent: parseInt(e.target.value) || 80 })}
                />
              </div>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={availableTrucks.length === 0}>
            Confirm Booking
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
