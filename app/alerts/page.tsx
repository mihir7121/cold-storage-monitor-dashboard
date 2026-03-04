"use client";

import { Bell } from "lucide-react";
import { AlertsTable } from "@/components/alerts/AlertsTable";
import { ActiveAlerts } from "@/components/dashboard/ActiveAlerts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AlertsPage() {
  return (
    <div className="p-6 space-y-6 max-w-[1600px]">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Alerts</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Active alerts, notifications, and history
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Bell className="h-4 w-4 text-red-500" />
                Active Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ActiveAlerts />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <AlertsTable />
        </div>
      </div>
    </div>
  );
}
