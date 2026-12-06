import { describe, it, expect } from "vitest";

import { validateSignalSafety } from "../safety/safety-validator";

import {
  determineSystemMode,
  getFailSafeSignals,
} from "../safety/fail-safe";

describe("Safety Validation", () => {
  it("should allow NORTH/SOUTH green when EAST/WEST are red", () => {
    expect(
      validateSignalSafety({
        north: "GREEN",
        south: "RED",
        east: "RED",
        west: "RED",
      })
    ).toBe(true);
  });

  it("should reject conflicting green signals", () => {
    expect(
      validateSignalSafety({
        north: "GREEN",
        south: "RED",
        east: "GREEN",
        west: "RED",
      })
    ).toBe(false);
  });

  it("should enter FAIL_SAFE when controller is offline", () => {
    expect(
      determineSystemMode(
        { isOnline: false, isTimedOut: false },
        { desired: "GREEN", actual: "GREEN" }
      )
    ).toBe("FAIL_SAFE");
  });

  it("should enter DEGRADED when signals differ", () => {
    expect(
      determineSystemMode(
        { isOnline: true, isTimedOut: false },
        { desired: "GREEN", actual: "RED" }
      )
    ).toBe("DEGRADED");
  });

  it("should return all RED signals in fail-safe mode", () => {
    expect(getFailSafeSignals()).toEqual({
      north: "RED",
      south: "RED",
      east: "RED",
      west: "RED",
    });
  });
});