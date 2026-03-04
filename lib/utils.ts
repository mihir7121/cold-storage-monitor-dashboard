import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTemp(temp: number): string {
  return `${temp.toFixed(1)}°C`;
}

export function formatHumidity(h: number): string {
  return `${h.toFixed(1)}%`;
}

export function formatPower(kw: number): string {
  return `${kw.toFixed(2)} kW`;
}

export function formatEnergy(kwh: number): string {
  return `${kwh.toFixed(2)} kWh`;
}

export function formatTimestamp(ts: number): string {
  return format(new Date(ts), "HH:mm:ss");
}

export function formatDate(ts: number): string {
  return format(new Date(ts), "MMM d, yyyy HH:mm");
}

export function formatShortTime(ts: number): string {
  return format(new Date(ts), "HH:mm");
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m < 60) return `${m}m ${s}s`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return `${h}h ${rem}m`;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/** Generate an ID */
export function genId(): string {
  return Math.random().toString(36).slice(2, 10);
}

/** Download data as a JSON file */
export function downloadJSON(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Map a severity to a Tailwind color */
export function severityColor(
  severity: "info" | "warning" | "critical"
): string {
  switch (severity) {
    case "critical":
      return "red";
    case "warning":
      return "amber";
    case "info":
      return "blue";
  }
}

export function statusPillVariant(
  status: "Healthy" | "Warning" | "Critical"
): string {
  switch (status) {
    case "Healthy":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "Warning":
      return "bg-amber-100 text-amber-700 border-amber-200";
    case "Critical":
      return "bg-red-100 text-red-700 border-red-200";
  }
}
