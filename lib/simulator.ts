/**
 * Cold storage simulation logic.
 * All functions are pure — they take state and return new state.
 */

import { SeededRNG } from "./rng";
import { clamp, genId } from "./utils";
import type {
  Alert,
  AlertType,
  CoolingIntensity,
  EventLogEntry,
  OperatorLogEntry,
  Scenario,
  SensorReading,
} from "@/types";

export interface SimState {
  tickCount: number;
  isLive: boolean;
  isPowered: boolean;
  scenario: Scenario;
  targetTemp: number;
  coolingIntensity: CoolingIntensity;
  doorOpenThreshold: number;

  // Current reading
  reading: SensorReading;
  // Ring-buffer of last 15 min (900 ticks at 1s)
  history: SensorReading[];

  // Derived simulation tracking
  doorOpenDuration: number;
  tempOutOfBandSeconds: number;
  doorAlertActive: boolean;
  tempAlertActive: boolean;
  powerAlertActive: boolean;
  compressorAlertActive: boolean;

  // Today's accumulators
  powerKWhToday: number;
  compressorCycles: number;
  compressorWasOn: boolean;

  // Logs
  alerts: Alert[];
  eventLog: EventLogEntry[];
  operatorLog: OperatorLogEntry[];
}

// Cooling rates in °C/sec
const COOLING_RATES: Record<CoolingIntensity, number> = {
  Low: 0.012,
  Med: 0.022,
  High: 0.035,
};

const HEAT_LEAK_NORMAL = 0.004; // °C/sec baseline
const HEAT_LEAK_DOOR_OPEN = 0.018;
const HEAT_LEAK_HEAT_WAVE = 0.009;
const COMPRESSOR_BASE_KW = 8.5;
const BASE_LOAD_KW = 2.4;

export function tickSimulator(state: SimState): Partial<SimState> {
  const rng = new SeededRNG(state.tickCount * 2654435761);

  let {
    reading,
    doorOpenDuration,
    tempOutOfBandSeconds,
    doorAlertActive,
    tempAlertActive,
    powerAlertActive,
    compressorAlertActive,
    powerKWhToday,
    compressorCycles,
    compressorWasOn,
    scenario,
    isPowered,
    targetTemp,
    coolingIntensity,
    doorOpenThreshold,
  } = state;

  const newAlerts = [...state.alerts];
  const newEventLog = [...state.eventLog];

  // ── Scenario overrides ──────────────────────────────────────
  let forceDoorOpen = false;
  let compressorCanWork = true;
  let effectivePowered = isPowered;

  if (scenario === "door-open") {
    forceDoorOpen = true;
  }
  if (scenario === "power-failure") {
    effectivePowered = false;
    compressorCanWork = false;
  }
  if (scenario === "compressor-malfunction") {
    // 60% chance compressor is stuck off each tick
    compressorCanWork = rng.bool(0.4);
  }

  const isHeatWave = scenario === "heat-wave";

  // ── Door state ───────────────────────────────────────────────
  const doorOpen = forceDoorOpen || reading.doorOpen;
  const newDoorOpenDuration = doorOpen ? doorOpenDuration + 1 : 0;

  // Log door open / close transitions
  if (doorOpen !== reading.doorOpen) {
    newEventLog.unshift({
      id: genId(),
      type: doorOpen ? "door-open" : "door-close",
      message: doorOpen ? "Door opened" : "Door closed",
      timestamp: Date.now(),
    });
  }

  // Door open alert
  let newDoorAlertActive = doorAlertActive;
  if (newDoorOpenDuration > doorOpenThreshold && !doorAlertActive) {
    newDoorAlertActive = true;
    newAlerts.unshift(createAlert("door-open", "warning",
      `Door has been open for over ${Math.round(doorOpenThreshold)}s — check sealing.`));
    newEventLog.unshift({ id: genId(), type: "alert-triggered", message: "Alert: Door left open", timestamp: Date.now() });
  }
  if (!doorOpen) newDoorAlertActive = false;

  // ── Compressor logic ─────────────────────────────────────────
  let compressorOn = reading.compressorOn;

  if (effectivePowered && compressorCanWork) {
    if (!compressorOn && reading.internalTemp > targetTemp + 0.5) {
      compressorOn = true;
    } else if (compressorOn && reading.internalTemp < targetTemp - 0.5) {
      compressorOn = false;
    }
  } else {
    compressorOn = false;
  }

  // Count compressor cycles
  const newCompressorCycles = (!compressorWasOn && compressorOn)
    ? compressorCycles + 1
    : compressorCycles;
  const newCompressorWasOn = compressorOn;

  // Log compressor transitions
  if (compressorOn !== reading.compressorOn) {
    newEventLog.unshift({
      id: genId(),
      type: compressorOn ? "compressor-on" : "compressor-off",
      message: compressorOn
        ? `Compressor ON (${reading.internalTemp.toFixed(1)}°C)`
        : `Compressor OFF (${reading.internalTemp.toFixed(1)}°C)`,
      timestamp: Date.now(),
    });
  }

  // Compressor malfunction alert
  let newCompressorAlertActive = compressorAlertActive;
  if (scenario === "compressor-malfunction" && !compressorAlertActive) {
    newCompressorAlertActive = true;
    newAlerts.unshift(createAlert("compressor-malfunction", "critical",
      "Compressor malfunction detected — erratic operation. Inspect immediately."));
  }
  if (scenario !== "compressor-malfunction") newCompressorAlertActive = false;

  // ── Temperature ──────────────────────────────────────────────
  const heatLeak = doorOpen
    ? HEAT_LEAK_DOOR_OPEN
    : isHeatWave
    ? HEAT_LEAK_HEAT_WAVE + HEAT_LEAK_NORMAL
    : HEAT_LEAK_NORMAL;

  const coolingRate = COOLING_RATES[coolingIntensity];

  const tempNoise = (rng.next() - 0.5) * 0.02;
  const tempDelta = compressorOn
    ? -(coolingRate - heatLeak) + tempNoise
    : heatLeak + tempNoise;

  let newInternalTemp = reading.internalTemp + tempDelta;
  newInternalTemp = clamp(newInternalTemp, -30, 30);

  // Temperature deviation alert (band is ±2.5°C)
  const tempBand = 2.5;
  const outOfBand =
    newInternalTemp < targetTemp - tempBand ||
    newInternalTemp > targetTemp + tempBand;

  const newTempOutOfBandSeconds = outOfBand ? tempOutOfBandSeconds + 1 : 0;
  let newTempAlertActive = tempAlertActive;

  if (newTempOutOfBandSeconds > 60 && !tempAlertActive) {
    newTempAlertActive = true;
    newAlerts.unshift(createAlert("temp-deviation", "critical",
      `Internal temp ${newInternalTemp.toFixed(1)}°C — outside allowed band (${(targetTemp - tempBand).toFixed(1)}–${(targetTemp + tempBand).toFixed(1)}°C) for >60s.`));
  }
  if (!outOfBand) newTempAlertActive = false;

  // ── Humidity ─────────────────────────────────────────────────
  const humidityTarget = doorOpen ? 78 : isHeatWave ? 70 : 62;
  const newHumidity = clamp(
    reading.humidity + (humidityTarget - reading.humidity) * 0.002 + (rng.next() - 0.5) * 0.15,
    30, 98
  );

  // ── Outside temp ─────────────────────────────────────────────
  const outsideTempTarget = isHeatWave ? 39 : 22 + Math.sin(state.tickCount / 3600) * 5;
  const newOutsideTemp = clamp(
    reading.outsideTemp + (outsideTempTarget - reading.outsideTemp) * 0.002 + (rng.next() - 0.5) * 0.03,
    -10, 45
  );

  // ── Power ────────────────────────────────────────────────────
  const newPowerKW = effectivePowered
    ? BASE_LOAD_KW + (compressorOn ? COMPRESSOR_BASE_KW + (rng.next() - 0.5) * 0.4 : 0) + (rng.next() - 0.5) * 0.1
    : 0;

  const newPowerKWhToday = powerKWhToday + newPowerKW / 3600;

  // Power failure alert
  let newPowerAlertActive = powerAlertActive;
  if (!effectivePowered && scenario === "power-failure" && !powerAlertActive) {
    newPowerAlertActive = true;
    newAlerts.unshift(createAlert("power-failure", "critical",
      "Power failure detected — unit is running on emergency backup or offline."));
  }
  if (effectivePowered) newPowerAlertActive = false;

  // ── Build new reading ────────────────────────────────────────
  const newReading: SensorReading = {
    timestamp: Date.now(),
    internalTemp: newInternalTemp,
    humidity: newHumidity,
    powerKW: Math.max(0, newPowerKW),
    compressorOn,
    doorOpen,
    outsideTemp: newOutsideTemp,
  };

  const newHistory = [...state.history, newReading].slice(-900);

  // Keep only last 150 event log entries
  const trimmedEventLog = newEventLog.slice(0, 150);
  // Deduplicate / cap alerts at 200
  const trimmedAlerts = newAlerts.slice(0, 200);

  return {
    reading: newReading,
    history: newHistory,
    tickCount: state.tickCount + 1,
    doorOpenDuration: newDoorOpenDuration,
    tempOutOfBandSeconds: newTempOutOfBandSeconds,
    doorAlertActive: newDoorAlertActive,
    tempAlertActive: newTempAlertActive,
    powerAlertActive: newPowerAlertActive,
    compressorAlertActive: newCompressorAlertActive,
    powerKWhToday: newPowerKWhToday,
    compressorCycles: newCompressorCycles,
    compressorWasOn: newCompressorWasOn,
    alerts: trimmedAlerts,
    eventLog: trimmedEventLog,
  };
}

function createAlert(
  type: AlertType,
  severity: Alert["severity"],
  message: string
): Alert {
  return {
    id: genId(),
    type,
    severity,
    status: "active",
    message,
    timestamp: Date.now(),
  };
}

/** Build initial sensor reading for a target temp */
export function initialReading(targetTemp: number): SensorReading {
  return {
    timestamp: Date.now(),
    internalTemp: targetTemp + 0.2,
    humidity: 62,
    powerKW: BASE_LOAD_KW + COMPRESSOR_BASE_KW,
    compressorOn: true,
    doorOpen: false,
    outsideTemp: 22,
  };
}

/** Generate initial history with a smooth pre-fill */
export function generateInitialHistory(targetTemp: number, points = 300): SensorReading[] {
  const rng = new SeededRNG(42);
  const now = Date.now();
  const readings: SensorReading[] = [];
  let temp = targetTemp + 0.2;
  let humidity = 62;
  let compressorOn = true;
  let outsideTemp = 22;

  for (let i = points; i >= 0; i--) {
    const tempNoise = (rng.next() - 0.5) * 0.02;
    const tempDelta = compressorOn
      ? -(COOLING_RATES.Med - HEAT_LEAK_NORMAL) + tempNoise
      : HEAT_LEAK_NORMAL + tempNoise;
    temp = clamp(temp + tempDelta, targetTemp - 3, targetTemp + 3);

    if (!compressorOn && temp > targetTemp + 0.5) compressorOn = true;
    if (compressorOn && temp < targetTemp - 0.5) compressorOn = false;

    humidity = clamp(humidity + (62 - humidity) * 0.002 + (rng.next() - 0.5) * 0.1, 55, 72);
    outsideTemp = clamp(outsideTemp + (rng.next() - 0.5) * 0.03, 18, 26);

    readings.push({
      timestamp: now - i * 1000,
      internalTemp: temp,
      humidity,
      powerKW: compressorOn ? BASE_LOAD_KW + COMPRESSOR_BASE_KW : BASE_LOAD_KW,
      compressorOn,
      doorOpen: false,
      outsideTemp,
    });
  }

  return readings;
}
