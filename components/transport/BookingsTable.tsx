"use client";

import { useColdStore } from "@/store";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import type { Booking } from "@/types";

function statusBadge(status: Booking["status"]) {
  switch (status) {
    case "Confirmed": return <Badge variant="info">Confirmed</Badge>;
    case "In Progress": return <Badge variant="warning">In Progress</Badge>;
    case "Completed": return <Badge variant="success">Completed</Badge>;
    case "Cancelled": return <Badge variant="muted">Cancelled</Badge>;
  }
}

export function BookingsTable() {
  const bookings = useColdStore((s) => s.bookings);

  if (bookings.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center rounded-xl border border-dashed">
        <p className="text-sm text-slate-400">No bookings yet — create one above</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-white overflow-hidden shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50">
            <TableHead>Unit</TableHead>
            <TableHead>Route</TableHead>
            <TableHead>Date & Time</TableHead>
            <TableHead>Temp</TableHead>
            <TableHead>Load</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.map((b) => (
            <TableRow key={b.id}>
              <TableCell className="font-medium text-sm">{b.truckName}</TableCell>
              <TableCell>
                <div className="text-xs">
                  <p className="text-slate-700 font-medium">{b.pickupLocation}</p>
                  <p className="text-slate-400">→ {b.dropoffLocation}</p>
                </div>
              </TableCell>
              <TableCell className="text-xs text-slate-600 tabular-nums">
                {formatDate(b.dateTime)}
              </TableCell>
              <TableCell className="text-xs font-medium tabular-nums">
                {b.requiredTemp}°C
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-16 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{ width: `${b.loadPercent}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-600">{b.loadPercent}%</span>
                </div>
              </TableCell>
              <TableCell>{statusBadge(b.status)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
