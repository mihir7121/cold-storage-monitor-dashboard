"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { OctagonX, AlertTriangle } from "lucide-react";
import { useColdStore } from "@/store";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export function EmergencyShutdown() {
  const [open, setOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const emergencyShutdown = useColdStore((s) => s.emergencyShutdown);

  function handleConfirm() {
    emergencyShutdown();
    setOpen(false);
    setConfirmed(true);
    toast.error("EMERGENCY SHUTDOWN EXECUTED", {
      description: "All systems halted. Contact maintenance immediately.",
      duration: 10000,
    });
  }

  return (
    <>
      <div className="rounded-xl border-2 border-red-200 bg-red-50 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100">
            <OctagonX className="h-5 w-5 text-red-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-red-800">Emergency Shutdown</p>
            <p className="text-xs text-red-600 mt-0.5">
              Immediately cuts all power to the unit. This action requires manual restart by a technician.
            </p>
          </div>
        </div>

        {confirmed ? (
          <div className="rounded-lg bg-red-100 px-3 py-2 text-xs font-medium text-red-700 flex items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5" />
            Emergency shutdown executed at {new Date().toLocaleTimeString()}
          </div>
        ) : (
          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              variant="destructive"
              size="lg"
              className="w-full bg-red-600 hover:bg-red-700 gap-2 font-bold"
              onClick={() => setOpen(true)}
            >
              <OctagonX className="h-5 w-5" />
              EMERGENCY SHUTDOWN
            </Button>
          </motion.div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100">
                <OctagonX className="h-6 w-6 text-red-600" />
              </div>
              <DialogTitle className="text-red-700">Confirm Emergency Shutdown</DialogTitle>
            </div>
            <DialogDescription className="space-y-2 text-sm">
              <p>
                This will <span className="font-semibold text-slate-800">immediately cut all power</span> to
                the cold storage unit, including the compressor and monitoring systems.
              </p>
              <ul className="list-disc pl-4 text-slate-600 space-y-1">
                <li>Product temperature will rise immediately</li>
                <li>Manual restart required by a certified technician</li>
                <li>All running processes will be terminated</li>
                <li>This action is logged and cannot be undone remotely</li>
              </ul>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 mt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="bg-red-600 hover:bg-red-700 font-bold"
              onClick={handleConfirm}
            >
              CONFIRM SHUTDOWN
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
