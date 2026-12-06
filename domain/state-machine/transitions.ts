export type SignalPhase = "GREEN" | "YELLOW" | "ALL_RED";

export const PHASE_DURATION = {
  GREEN: 10,
  YELLOW: 5,
  ALL_RED: 2,
};

export function getNextPhase(
  currentPhase: SignalPhase
): SignalPhase {
  switch (currentPhase) {
    case "GREEN":
      return "YELLOW";

    case "YELLOW":
      return "ALL_RED";

    case "ALL_RED":
      return "GREEN";
  }
}

export function canTransition(
  currentPhase: SignalPhase,
  nextPhase: SignalPhase
): boolean {
  return getNextPhase(currentPhase) === nextPhase;
}