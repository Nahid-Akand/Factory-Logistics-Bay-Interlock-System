import {
  VehicleType,
  Direction,
} from "../types";

export type TelemetryEventType =
  | "VEHICLE_ARRIVED"
  | "VEHICLE_CLEARED";

export interface TelemetryEventInput {
  eventId: string;
  vehicleId: string;
  vehicleType: VehicleType;
  eventType: TelemetryEventType;
  direction: Direction;
  sequenceNo: number;
  timestamp: string;
  junctionId: string;
}

export function validateTelemetryEvent(
  event: TelemetryEventInput
): boolean {
  if (
    !event.eventId ||
    !event.vehicleId ||
    !event.junctionId
  ) {
    return false;
  }

  if (!Number.isInteger(event.sequenceNo) || event.sequenceNo < 1) {
    return false;
  }

  if (Number.isNaN(Date.parse(event.timestamp))) {
    return false;
  }

  const vehicleTypes: VehicleType[] = [
    "EMERGENCY",
    "TRUCK",
    "FORKLIFT",
    "EMPLOYEE_VEHICLE",
  ];

  const directions: Direction[] = [
    "NORTH",
    "SOUTH",
    "EAST",
    "WEST",
  ];

  if (!vehicleTypes.includes(event.vehicleType)) {
    return false;
  }

  if (!directions.includes(event.direction)) {
    return false;
  }

  if (
    event.eventType !== "VEHICLE_ARRIVED" &&
    event.eventType !== "VEHICLE_CLEARED"
  ) {
    return false;
  }

  return true;
}