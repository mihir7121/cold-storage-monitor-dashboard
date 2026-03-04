"use client";

import { useEffect, useRef } from "react";
import { useColdStore } from "@/store";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { Toaster, toast } from "sonner";

export function AppShell({ children }: { children: React.ReactNode }) {
  const tick = useColdStore((s) => s.tick);
  const isLive = useColdStore((s) => s.isLive);
  const alerts = useColdStore((s) => s.alerts);
  const shownAlertIds = useRef<Set<string>>(new Set());

  // Simulation interval
  useEffect(() => {
    if (!isLive) return;
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [isLive, tick]);

  // Toast for new critical alerts
  useEffect(() => {
    const active = alerts.filter(
      (a) => a.status === "active" && a.severity === "critical"
    );
    for (const alert of active) {
      if (!shownAlertIds.current.has(alert.id)) {
        shownAlertIds.current.add(alert.id);
        toast.error(alert.message, {
          description: new Date(alert.timestamp).toLocaleTimeString(),
          duration: 6000,
          id: alert.id,
        });
      }
    }
  }, [alerts]);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
      <Toaster
        richColors
        position="top-right"
        toastOptions={{
          classNames: {
            error: "border-red-200 bg-red-50",
          },
        }}
      />
    </div>
  );
}
