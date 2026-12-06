import { SignalPhase } from "./transitions";

export type Direction = "NORTH_SOUTH" | "EAST_WEST";

export type SignalState = SignalPhase | "RED";

export interface IntersectionSignals {
  northSouth: SignalState;
  eastWest: SignalState;
}

export function validateIntersectionSignals(
  signals: IntersectionSignals
): boolean {
  if (
    signals.northSouth === "GREEN" &&
    signals.eastWest === "GREEN"
  ) {
    return false;
  }

  if (
    signals.northSouth === "GREEN" &&
    signals.eastWest === "YELLOW"
  ) {
    return false;
  }

  if (
    signals.eastWest === "GREEN" &&
    signals.northSouth === "YELLOW"
  ) {
    return false;
  }

  return true;
}