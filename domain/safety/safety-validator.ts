type SignalColor = "RED" | "YELLOW" | "GREEN";

interface SignalState {
  north: SignalColor;
  south: SignalColor;
  east: SignalColor;
  west: SignalColor;
}

export function validateSignalSafety(
  signals: SignalState
): boolean {
  const northSouthGreen =
    signals.north === "GREEN" ||
    signals.south === "GREEN";

  const eastWestGreen =
    signals.east === "GREEN" ||
    signals.west === "GREEN";

  return !(northSouthGreen && eastWestGreen);
}