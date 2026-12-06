import { getVehiclePriority, VehicleType } from "./priority";

export interface VehicleQueueItem {
  vehicleId: string;
  vehicleType: VehicleType;
  direction: "NORTH" | "SOUTH" | "EAST" | "WEST";
  arrivalTime: number;
}

export function calculateVehicleScore(
  vehicle: VehicleQueueItem,
  currentTime: number
): number {
  const priority = getVehiclePriority(vehicle.vehicleType);

  const waitingTime = Math.max(
    0,
    (currentTime - vehicle.arrivalTime) / 1000
  );

  const waitingBonus = Math.min(waitingTime / 60, 100);

  return priority * 100 - waitingBonus;
}