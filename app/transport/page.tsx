"use client";

import { Truck } from "lucide-react";
import { TruckGrid } from "@/components/transport/TruckGrid";
import { BookingForm } from "@/components/transport/BookingForm";
import { BookingsTable } from "@/components/transport/BookingsTable";
import { Separator } from "@/components/ui/separator";

export default function TransportPage() {
  return (
    <div className="p-6 space-y-8 max-w-[1600px]">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Transport</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage reefer transport units and book cold-chain shipments
        </p>
      </div>

      <section>
        <div className="flex items-center gap-2 mb-4">
          <Truck className="h-4 w-4 text-blue-500" />
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
            Fleet Availability
          </h2>
        </div>
        <TruckGrid />
      </section>

      <Separator />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <BookingForm />
        </div>
        <div className="lg:col-span-3 space-y-3">
          <h3 className="text-sm font-semibold text-slate-700">Active & Recent Bookings</h3>
          <BookingsTable />
        </div>
      </div>
    </div>
  );
}
