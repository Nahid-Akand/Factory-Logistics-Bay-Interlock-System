export type SystemMode =
  | "AUTOMATIC"
  | "MANUAL"
  | "DEGRADED"
  | "FAIL_SAFE";

export type SignalColor = "RED" | "YELLOW" | "GREEN";

export interface ControllerStatus {
  isOnline: boolean;
  isTimedOut: boolean;
}

export interface SignalComparison {
  desired: SignalColor;
  actual: SignalColor;
}

export function determineSystemMode(
  controller: ControllerStatus,
  signal: SignalComparison
): SystemMode {
  if (!controller.isOnline || controller.isTimedOut) {
    return "FAIL_SAFE";
  }

  if (signal.desired !== signal.actual) {
    return "DEGRADED";
  }

  return "AUTOMATIC";
}

export function getFailSafeSignals() {
  return {
    north: "RED" as SignalColor,
    south: "RED" as SignalColor,
    east: "RED" as SignalColor,
    west: "RED" as SignalColor,
  };
}