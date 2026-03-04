"use client";

import { motion, AnimatePresence } from "framer-motion";
import { DoorOpen, DoorClosed, Clock } from "lucide-react";
import { useColdStore } from "@/store";
import { formatDuration } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function DoorStatusCard() {
  const reading = useColdStore((s) => s.reading);
  const doorOpenDuration = useColdStore((s) => s.doorOpenDuration);
  const doorOpenThreshold = useColdStore((s) => s.doorOpenThreshold);
  const toggleDoor = useColdStore((s) => s.toggleDoor);
  const isOpen = reading.doorOpen;
  const overThreshold = isOpen && doorOpenDuration > doorOpenThreshold;

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-widest text-slate-500">
          Door Status
        </p>
        <Button
          variant="ghost"
          size="sm"
          className="text-xs h-7 px-2.5"
          onClick={toggleDoor}
        >
          {isOpen ? "Close door" : "Open door"}
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={isOpen ? "open" : "closed"}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: "spring", duration: 0.3 }}
            className={`flex h-16 w-16 items-center justify-center rounded-2xl ${
              isOpen
                ? overThreshold
                  ? "bg-red-100 text-red-600"
                  : "bg-amber-100 text-amber-600"
                : "bg-emerald-100 text-emerald-600"
            }`}
          >
            {isOpen ? (
              <DoorOpen className="h-8 w-8" />
            ) : (
              <DoorClosed className="h-8 w-8" />
            )}
          </motion.div>
        </AnimatePresence>

        <div>
          <p className={`text-xl font-bold ${
            isOpen
              ? overThreshold ? "text-red-600" : "text-amber-600"
              : "text-emerald-600"
          }`}>
            {isOpen ? "Open" : "Closed"}
          </p>

          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="flex items-center gap-1 mt-0.5 text-xs text-slate-500"
            >
              <Clock className="h-3 w-3" />
              <span>Open for {formatDuration(doorOpenDuration)}</span>
              {overThreshold && (
                <span className="ml-1 text-red-500 font-medium">— ALERT</span>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`rounded-lg px-3 py-2 text-xs ${
            overThreshold
              ? "bg-red-50 text-red-600 border border-red-200"
              : "bg-amber-50 text-amber-700 border border-amber-200"
          }`}
        >
          {overThreshold
            ? `⚠ Door open >${Math.round(doorOpenThreshold)}s — temperature rising rapidly`
            : `Door seal check recommended if open >90s`}
        </motion.div>
      )}
    </div>
  );
}
