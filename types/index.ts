export type Scenario =
  | "normal"
  | "door-open"
  | "power-failure"
  | "compressor-malfunction"
  | "heat-wave";

export type CoolingIntensity = "Low" | "Med" | "High";
export type OptimizationMode = "Off" | "Eco" | "Balanced" | "Max Safety";
export type AlertSeverity = "info" | "warning" | "critical";
export type AlertType =
  | "temp-deviation"
  | "power-failure"
  | "door-open"
  | "compressor-malfunction"
  | "sensor-fault";
export type AlertStatus = "active" | "acknowledged" | "resolved";
export type TruckStatus = "Available" | "In Transit" | "Maintenance";

export interface SensorReading {
  timestamp: number;
  internalTemp: number; // °C
  humidity: number; // %
  powerKW: number; // kW live
  compressorOn: boolean;
  doorOpen: boolean;
  outsideTemp: number; // °C
}

export interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  status: AlertStatus;
  message: string;
  timestamp: number;
  acknowledgedAt?: number;
}

export interface EventLogEntry {
  id: string;
  type:
    | "door-open"
    | "door-close"
    | "compressor-on"
    | "compressor-off"
    | "power-on"
    | "power-off"
    | "alert-triggered"
    | "scenario-change"
    | "command-sent";
  message: string;
  timestamp: number;
}

export interface OperatorLogEntry {
  id: string;
  action: string;
  operator: string;
  timestamp: number;
  details?: string;
}

export interface TransportUnit {
  id: string;
  name: string;
  status: TruckStatus;
  capacity: number; // tons
  tempRange: [number, number]; // min, max °C supported
  currentLocation: string;
  returnDate?: number;
}

export interface Booking {
  id: string;
  truckId: string;
  truckName: string;
  pickupLocation: string;
  dropoffLocation: string;
  dateTime: number;
  requiredTemp: number;
  loadPercent: number;
  status: "Confirmed" | "In Progress" | "Completed" | "Cancelled";
  createdAt: number;
}

export interface BookingFormData {
  truckId: string;
  pickupLocation: string;
  dropoffLocation: string;
  dateTime: string;
  requiredTemp: number;
  loadPercent: number;
}

export interface OptimizationRecommendation {
  id: string;
  title: string;
  description: string;
  estimatedSavings: number;
  priority: "low" | "medium" | "high";
  generatedAt: number;
}

export interface EnergyDataPoint {
  hour: string;
  actual: number;
  baseline: number;
  projected?: number;
}

export interface ProjectedEnergyPoint {
  hour: string;
  projected: number;
  baseline: number;
}
