export type VehicleType =
  | "EMERGENCY"
  | "TRUCK"
  | "FORKLIFT"
  | "EMPLOYEE_VEHICLE";

export const VEHICLE_PRIORITY: Record<VehicleType, number> = {
  EMERGENCY: 1,
  TRUCK: 2,
  FORKLIFT: 3,
  EMPLOYEE_VEHICLE: 4,
};

export function getVehiclePriority(vehicleType: VehicleType): number {
  return VEHICLE_PRIORITY[vehicleType];
}