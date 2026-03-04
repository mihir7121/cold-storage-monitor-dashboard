import { create } from "zustand";
import { genId } from "@/lib/utils";
import {
  generateInitialHistory,
  initialReading,
  tickSimulator,
} from "@/lib/simulator";
import type {
  Alert,
  Booking,
  BookingFormData,
  CoolingIntensity,
  EventLogEntry,
  OptimizationMode,
  OptimizationRecommendation,
  OperatorLogEntry,
  Scenario,
  SensorReading,
  TransportUnit,
} from "@/types";

const INITIAL_TARGET_TEMP = -18;

const INITIAL_TRUCKS: TransportUnit[] = [
  { id: "t1", name: "Reefer Truck #1", status: "Available", capacity: 20, tempRange: [-25, 5], currentLocation: "Warehouse A" },
  { id: "t2", name: "Reefer Truck #2", status: "In Transit", capacity: 15, tempRange: [-25, 5], currentLocation: "En Route — Chennai", returnDate: Date.now() + 86400000 },
  { id: "t3", name: "Reefer Truck #3", status: "Available", capacity: 22, tempRange: [-25, 8], currentLocation: "Warehouse A" },
  { id: "t4", name: "Reefer Truck #4", status: "Maintenance", capacity: 18, tempRange: [-20, 5], currentLocation: "Service Bay" },
  { id: "t5", name: "Reefer Truck #5", status: "Available", capacity: 25, tempRange: [-30, 5], currentLocation: "Warehouse B" },
  { id: "t6", name: "Reefer Truck #6", status: "In Transit", capacity: 12, tempRange: [-20, 8], currentLocation: "En Route — Mumbai", returnDate: Date.now() + 172800000 },
  { id: "t7", name: "Reefer Truck #7", status: "Available", capacity: 20, tempRange: [-25, 5], currentLocation: "Warehouse B" },
  { id: "t8", name: "Reefer Truck #8", status: "Available", capacity: 16, tempRange: [-25, 5], currentLocation: "Warehouse A" },
];

const RECOMMENDATIONS_POOL: Omit<OptimizationRecommendation, "id" | "generatedAt">[] = [
  { title: "Setpoint Shift Opportunity", description: "Shift setpoint +0.5°C during 02:00–06:00 low-load window to reduce cycling frequency.", estimatedSavings: 4.2, priority: "medium" },
  { title: "Pre-cool Before Peak Hours", description: "Pre-cool unit to −19°C before 10:00 to reduce compressor load during peak demand.", estimatedSavings: 6.8, priority: "high" },
  { title: "Reduce Door Dwell Time", description: "Average door open time is 34s. Reducing to <20s could save energy and prevent humidity spikes.", estimatedSavings: 2.1, priority: "low" },
  { title: "Eco Mode During Off-Hours", description: "Enable Eco mode between 23:00–05:00. Estimated 8% reduction in nightly energy consumption.", estimatedSavings: 8.3, priority: "high" },
  { title: "Compressor Cycle Optimization", description: "Current 42 cycles/day is above optimal (30). Widen deadband by 0.3°C to reduce wear.", estimatedSavings: 3.5, priority: "medium" },
  { title: "Humidity Setpoint Review", description: "Humidity averaging 67% — target 60–65% for optimal product quality and energy balance.", estimatedSavings: 1.8, priority: "low" },
];

export interface ColdStoreState {
  // Facility / unit selection
  facility: string;
  unit: string;
  facilities: string[];
  units: string[];

  // Simulation control
  isLive: boolean;
  scenario: Scenario;
  tickCount: number;
  isPowered: boolean;
  coolingIntensity: CoolingIntensity;
  targetTemp: number;
  doorOpenThreshold: number;

  // Sensor data
  reading: SensorReading;
  history: SensorReading[];

  // Internal sim tracking
  doorOpenDuration: number;
  tempOutOfBandSeconds: number;
  doorAlertActive: boolean;
  tempAlertActive: boolean;
  powerAlertActive: boolean;
  compressorAlertActive: boolean;
  powerKWhToday: number;
  compressorCycles: number;
  compressorWasOn: boolean;

  // Logs
  alerts: Alert[];
  eventLog: EventLogEntry[];
  operatorLog: OperatorLogEntry[];

  // Transport
  trucks: TransportUnit[];
  bookings: Booking[];

  // Optimization
  optimizationMode: OptimizationMode;
  recommendations: OptimizationRecommendation[];

  // Actions
  tick: () => void;
  toggleLive: () => void;
  setScenario: (s: Scenario) => void;
  setTargetTemp: (t: number) => void;
  setCoolingIntensity: (i: CoolingIntensity) => void;
  setPower: (on: boolean) => void;
  toggleDoor: () => void;
  emergencyShutdown: () => void;
  acknowledgeAlert: (id: string) => void;
  addBooking: (data: BookingFormData) => void;
  setOptimizationMode: (m: OptimizationMode) => void;
  setFacility: (f: string) => void;
  setUnit: (u: string) => void;
  refreshRecommendations: () => void;
  logOperatorAction: (action: string, details?: string) => void;
}

const initHistory = generateInitialHistory(INITIAL_TARGET_TEMP, 300);
const initReading = initHistory[initHistory.length - 1] ?? initialReading(INITIAL_TARGET_TEMP);

export const useColdStore = create<ColdStoreState>((set, get) => ({
  facility: "Warehouse A",
  unit: "Unit #12",
  facilities: ["Warehouse A", "Warehouse B", "Warehouse C"],
  units: ["Unit #12", "Unit #13", "Unit #14", "Unit #15"],

  isLive: true,
  scenario: "normal",
  tickCount: 300,
  isPowered: true,
  coolingIntensity: "Med",
  targetTemp: INITIAL_TARGET_TEMP,
  doorOpenThreshold: 90,

  reading: initReading,
  history: initHistory,

  doorOpenDuration: 0,
  tempOutOfBandSeconds: 0,
  doorAlertActive: false,
  tempAlertActive: false,
  powerAlertActive: false,
  compressorAlertActive: false,
  powerKWhToday: 48.2,
  compressorCycles: 12,
  compressorWasOn: initReading.compressorOn,

  alerts: [],
  eventLog: [],
  operatorLog: [],

  trucks: INITIAL_TRUCKS,
  bookings: [
    {
      id: genId(), truckId: "t2", truckName: "Reefer Truck #2",
      pickupLocation: "Warehouse A", dropoffLocation: "Chennai Cold Hub",
      dateTime: Date.now() - 3600000, requiredTemp: -18, loadPercent: 85,
      status: "In Progress", createdAt: Date.now() - 86400000,
    },
    {
      id: genId(), truckId: "t6", truckName: "Reefer Truck #6",
      pickupLocation: "Warehouse B", dropoffLocation: "Mumbai Depot",
      dateTime: Date.now() - 7200000, requiredTemp: -15, loadPercent: 70,
      status: "In Progress", createdAt: Date.now() - 86400000,
    },
  ],

  optimizationMode: "Balanced",
  recommendations: RECOMMENDATIONS_POOL.slice(0, 3).map((r) => ({
    ...r, id: genId(), generatedAt: Date.now(),
  })),

  // ── Core simulation tick ──────────────────────────────────────
  tick: () => {
    const state = get();
    if (!state.isLive) return;

    const updates = tickSimulator({
      tickCount: state.tickCount,
      isLive: state.isLive,
      isPowered: state.isPowered,
      scenario: state.scenario,
      targetTemp: state.targetTemp,
      coolingIntensity: state.coolingIntensity,
      doorOpenThreshold: state.doorOpenThreshold,
      reading: state.reading,
      history: state.history,
      doorOpenDuration: state.doorOpenDuration,
      tempOutOfBandSeconds: state.tempOutOfBandSeconds,
      doorAlertActive: state.doorAlertActive,
      tempAlertActive: state.tempAlertActive,
      powerAlertActive: state.powerAlertActive,
      compressorAlertActive: state.compressorAlertActive,
      powerKWhToday: state.powerKWhToday,
      compressorCycles: state.compressorCycles,
      compressorWasOn: state.compressorWasOn,
      alerts: state.alerts,
      eventLog: state.eventLog,
      operatorLog: state.operatorLog,
    });

    set(updates);
  },

  toggleLive: () => set((s) => ({ isLive: !s.isLive })),

  setScenario: (scenario) => {
    set((s) => ({
      scenario,
      eventLog: [
        {
          id: genId(), type: "scenario-change",
          message: `Scenario changed to: ${scenario}`,
          timestamp: Date.now(),
        },
        ...s.eventLog,
      ],
    }));
  },

  setTargetTemp: (targetTemp) => set({ targetTemp }),

  setCoolingIntensity: (coolingIntensity) => set({ coolingIntensity }),

  setPower: (on) => {
    set((s) => ({
      isPowered: on,
      eventLog: [
        {
          id: genId(),
          type: on ? "power-on" : "power-off",
          message: on ? "Unit powered ON" : "Unit powered OFF",
          timestamp: Date.now(),
        },
        ...s.eventLog,
      ],
    }));
  },

  toggleDoor: () => {
    set((s) => {
      const doorOpen = !s.reading.doorOpen;
      return {
        reading: { ...s.reading, doorOpen },
        doorOpenDuration: doorOpen ? s.doorOpenDuration : 0,
        eventLog: [
          {
            id: genId(),
            type: doorOpen ? "door-open" : "door-close",
            message: doorOpen ? "Door opened (manual)" : "Door closed (manual)",
            timestamp: Date.now(),
          },
          ...s.eventLog,
        ],
      };
    });
  },

  emergencyShutdown: () => {
    set((s) => ({
      isPowered: false,
      isLive: false,
      reading: { ...s.reading, compressorOn: false, powerKW: 0 },
      operatorLog: [
        {
          id: genId(),
          action: "Emergency Shutdown",
          operator: "Operator",
          details: "Emergency shutdown triggered from Remote Control panel.",
          timestamp: Date.now(),
        },
        ...s.operatorLog,
      ],
      eventLog: [
        {
          id: genId(), type: "power-off",
          message: "EMERGENCY SHUTDOWN executed",
          timestamp: Date.now(),
        },
        ...s.eventLog,
      ],
      alerts: [
        {
          id: genId(), type: "power-failure", severity: "critical",
          status: "active",
          message: "Emergency shutdown executed by operator.",
          timestamp: Date.now(),
        },
        ...s.alerts,
      ],
    }));
  },

  acknowledgeAlert: (id) => {
    set((s) => ({
      alerts: s.alerts.map((a) =>
        a.id === id
          ? { ...a, status: "acknowledged", acknowledgedAt: Date.now() }
          : a
      ),
    }));
  },

  addBooking: (data) => {
    const state = get();
    const truck = state.trucks.find((t) => t.id === data.truckId);
    if (!truck) return;

    const booking: Booking = {
      id: genId(),
      truckId: data.truckId,
      truckName: truck.name,
      pickupLocation: data.pickupLocation,
      dropoffLocation: data.dropoffLocation,
      dateTime: new Date(data.dateTime).getTime(),
      requiredTemp: data.requiredTemp,
      loadPercent: data.loadPercent,
      status: "Confirmed",
      createdAt: Date.now(),
    };

    set((s) => ({
      bookings: [booking, ...s.bookings],
      trucks: s.trucks.map((t) =>
        t.id === data.truckId ? { ...t, status: "In Transit" } : t
      ),
    }));
  },

  setOptimizationMode: (optimizationMode) => set({ optimizationMode }),

  setFacility: (facility) => set({ facility }),

  setUnit: (unit) => set({ unit }),

  refreshRecommendations: () => {
    const pool = [...RECOMMENDATIONS_POOL].sort(() => Math.random() - 0.5);
    set({
      recommendations: pool.slice(0, 3).map((r) => ({
        ...r, id: genId(), generatedAt: Date.now(),
      })),
    });
  },

  logOperatorAction: (action, details) => {
    set((s) => ({
      operatorLog: [
        {
          id: genId(),
          action,
          operator: "Operator",
          details,
          timestamp: Date.now(),
        },
        ...s.operatorLog,
      ],
    }));
  },
}));

/** Derived status pill */
export function deriveStatus(
  reading: SensorReading,
  alerts: Alert[],
  targetTemp: number
): "Healthy" | "Warning" | "Critical" {
  const activeAlerts = alerts.filter((a) => a.status === "active");
  if (activeAlerts.some((a) => a.severity === "critical")) return "Critical";
  if (activeAlerts.some((a) => a.severity === "warning")) return "Warning";
  if (reading.doorOpen) return "Warning";
  if (Math.abs(reading.internalTemp - targetTemp) > 1.5) return "Warning";
  return "Healthy";
}
