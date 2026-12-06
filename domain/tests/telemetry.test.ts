import { describe, it, expect } from "vitest";
import { validateTelemetryEvent } from "../telemetry/telemetry.processor";

describe("Telemetry Processor", () => {
  const validEvent = {
    eventId: "EVT-001",
    vehicleId: "TRUCK-001",
    vehicleType: "TRUCK" as const,
    eventType: "VEHICLE_ARRIVED" as const,
    direction: "NORTH" as const,
    sequenceNo: 1,
    timestamp: "2026-12-06T10:00:00.000Z",
    junctionId: "junction-a",
  };

  it("should accept a valid telemetry event", () => {
    expect(validateTelemetryEvent(validEvent)).toBe(true);
  });

  it("should reject an empty event ID", () => {
    expect(
      validateTelemetryEvent({ ...validEvent, eventId: "" })
    ).toBe(false);
  });

  it("should reject an invalid vehicle type", () => {
    expect(
      validateTelemetryEvent({
        ...validEvent,
        vehicleType: "BUS" as "TRUCK",
      })
    ).toBe(false);
  });

  it("should reject an invalid sequence number", () => {
    expect(
      validateTelemetryEvent({ ...validEvent, sequenceNo: 0 })
    ).toBe(false);
  });

  it("should reject an invalid timestamp", () => {
    expect(
      validateTelemetryEvent({
        ...validEvent,
        timestamp: "invalid-date",
      })
    ).toBe(false);
  });
});