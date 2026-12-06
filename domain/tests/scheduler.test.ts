import { describe, it, expect } from "vitest";
import { selectNextVehicle } from "../scheduler/scheduler";
import { VehicleQueueItem } from "../scheduler/scoring";

describe("Vehicle Scheduler", () => {
  const now = Date.now();

  const queue: VehicleQueueItem[] = [
    {
      vehicleId: "FORKLIFT-001",
      vehicleType: "FORKLIFT",
      direction: "NORTH",
      arrivalTime: now - 1000,
    },
    {
      vehicleId: "EMERGENCY-001",
      vehicleType: "EMERGENCY",
      direction: "EAST",
      arrivalTime: now - 1000,
    },
    {
      vehicleId: "TRUCK-001",
      vehicleType: "TRUCK",
      direction: "SOUTH",
      arrivalTime: now - 1000,
    },
  ];

  it("should select an emergency vehicle first", () => {
    const result = selectNextVehicle(queue, now);

    expect(result?.vehicleType).toBe("EMERGENCY");
  });

  it("should return null for an empty queue", () => {
    const result = selectNextVehicle([], now);

    expect(result).toBeNull();
  });

  it("should not modify the original queue", () => {
    const originalLength = queue.length;

    selectNextVehicle(queue, now);

    expect(queue.length).toBe(originalLength);
  });
});