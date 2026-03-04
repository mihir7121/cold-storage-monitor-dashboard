"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  BarChart3,
  Truck,
  Bell,
  Settings2,
  Thermometer,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useColdStore } from "@/store";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/transport", label: "Transport", icon: Truck },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/control", label: "Control", icon: Settings2 },
];

export function Sidebar() {
  const pathname = usePathname();
  const alerts = useColdStore((s) => s.alerts);
  const activeAlerts = alerts.filter((a) => a.status === "active");
  const criticalCount = activeAlerts.filter((a) => a.severity === "critical").length;

  return (
    <aside className="flex h-screen w-60 flex-col bg-slate-900 text-slate-100 shadow-xl shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/20 ring-1 ring-blue-500/30">
          <Thermometer className="h-5 w-5 text-blue-400" />
        </div>
        <div>
          <p className="text-sm font-bold tracking-tight">ColdStore Ops</p>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest">v2.4.1</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5 px-3 py-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          const isAlerts = href === "/alerts";

          return (
            <Link key={href} href={href}>
              <motion.div
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.97 }}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-blue-500/15 text-blue-400"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                )}
              >
                {active && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-blue-400"
                  />
                )}
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
                {isAlerts && criticalCount > 0 && (
                  <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                    {criticalCount}
                  </span>
                )}
                {!isAlerts && (
                  <ChevronRight
                    className={cn(
                      "ml-auto h-3.5 w-3.5 transition-opacity",
                      active ? "opacity-60" : "opacity-0 group-hover:opacity-30"
                    )}
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-800 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-slate-200">
            OP
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-300">Operator</p>
            <p className="text-[10px] text-slate-500">Cold Storage Admin</p>
          </div>
          <div className="ml-auto h-2 w-2 rounded-full bg-emerald-400" />
        </div>
      </div>
    </aside>
  );
}
