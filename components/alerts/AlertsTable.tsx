"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle, AlertCircle, Info, Check, Filter,
} from "lucide-react";
import { useColdStore } from "@/store";
import { formatDate } from "@/lib/utils";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import type { Alert, AlertSeverity, AlertStatus, AlertType } from "@/types";

function SeverityIcon({ severity }: { severity: AlertSeverity }) {
  switch (severity) {
    case "critical": return <AlertTriangle className="h-4 w-4 text-red-500" />;
    case "warning": return <AlertCircle className="h-4 w-4 text-amber-500" />;
    case "info": return <Info className="h-4 w-4 text-blue-500" />;
  }
}

function severityBadge(s: AlertSeverity) {
  switch (s) {
    case "critical": return <Badge variant="error">Critical</Badge>;
    case "warning": return <Badge variant="warning">Warning</Badge>;
    case "info": return <Badge variant="info">Info</Badge>;
  }
}

function statusBadge(s: AlertStatus) {
  switch (s) {
    case "active": return <Badge variant="error" className="animate-pulse-soft">Active</Badge>;
    case "acknowledged": return <Badge variant="warning">ACK'd</Badge>;
    case "resolved": return <Badge variant="success">Resolved</Badge>;
  }
}

const TYPE_LABELS: Record<AlertType, string> = {
  "temp-deviation": "Temp Deviation",
  "power-failure": "Power Failure",
  "door-open": "Door Open",
  "compressor-malfunction": "Compressor Fault",
  "sensor-fault": "Sensor Fault",
};

export function AlertsTable() {
  const alerts = useColdStore((s) => s.alerts);
  const acknowledgeAlert = useColdStore((s) => s.acknowledgeAlert);

  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = alerts.filter((a) => {
    if (severityFilter !== "all" && a.severity !== severityFilter) return false;
    if (typeFilter !== "all" && a.type !== typeFilter) return false;
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    return true;
  });

  const activeCount = alerts.filter((a) => a.status === "active").length;
  const criticalCount = alerts.filter((a) => a.severity === "critical" && a.status === "active").length;

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500">Total Alerts</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">{alerts.length}</p>
        </div>
        <div className={`rounded-xl border p-4 shadow-sm ${criticalCount > 0 ? "border-red-200 bg-red-50" : "bg-white"}`}>
          <p className="text-xs text-slate-500">Active Critical</p>
          <p className={`text-2xl font-bold tabular-nums ${criticalCount > 0 ? "text-red-600" : "text-slate-900"}`}>
            {criticalCount}
          </p>
        </div>
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500">Active</p>
          <p className={`text-2xl font-bold tabular-nums ${activeCount > 0 ? "text-amber-600" : "text-slate-900"}`}>
            {activeCount}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="h-3.5 w-3.5 text-slate-400" />
        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger className="h-8 w-36 text-xs">
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severities</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="warning">Warning</SelectItem>
            <SelectItem value="info">Info</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="h-8 w-44 text-xs">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="temp-deviation">Temp Deviation</SelectItem>
            <SelectItem value="power-failure">Power Failure</SelectItem>
            <SelectItem value="door-open">Door Open</SelectItem>
            <SelectItem value="compressor-malfunction">Compressor Fault</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="h-8 w-36 text-xs">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="acknowledged">Acknowledged</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-xs text-slate-400 ml-auto">
          {filtered.length} of {alerts.length} alerts
        </span>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="flex h-40 items-center justify-center rounded-xl border border-dashed">
          <p className="text-sm text-slate-400">No alerts match current filters</p>
        </div>
      ) : (
        <div className="rounded-xl border bg-white overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="w-8"></TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Triggered</TableHead>
                <TableHead className="w-20"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence>
                {filtered.map((alert) => (
                  <motion.tr
                    key={alert.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={`border-b transition-colors hover:bg-muted/50 ${
                      alert.status === "active" && alert.severity === "critical"
                        ? "bg-red-50/40"
                        : ""
                    }`}
                  >
                    <TableCell>
                      <SeverityIcon severity={alert.severity} />
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {TYPE_LABELS[alert.type]}
                    </TableCell>
                    <TableCell className="text-xs text-slate-600 max-w-xs">
                      {alert.message}
                    </TableCell>
                    <TableCell>{severityBadge(alert.severity)}</TableCell>
                    <TableCell>{statusBadge(alert.status)}</TableCell>
                    <TableCell className="text-xs text-slate-500 tabular-nums">
                      {formatDate(alert.timestamp)}
                    </TableCell>
                    <TableCell>
                      {alert.status === "active" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-[10px] gap-1"
                          onClick={() => acknowledgeAlert(alert.id)}
                        >
                          <Check className="h-3 w-3" />
                          ACK
                        </Button>
                      )}
                    </TableCell>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
