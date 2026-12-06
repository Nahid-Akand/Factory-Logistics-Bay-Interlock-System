
import {
  SignalPhase,
  getNextPhase,
  PHASE_DURATION,
} from "./transitions";

import {
  IntersectionSignals,
  validateIntersectionSignals,
} from "./signal-rules";

export class SignalStateMachine {
  private currentPhase: SignalPhase = "ALL_RED";

  private startedAt: number = Date.now();

  private activeDirection: "NORTH_SOUTH" | "EAST_WEST" =
    "NORTH_SOUTH";

  private requestedDirection: "NORTH_SOUTH" | "EAST_WEST" | null =
    null;

  private hasStarted = false;

  requestDirection(
    direction: "NORTH_SOUTH" | "EAST_WEST"
  ): void {
    this.requestedDirection = direction;
  }

  cancelDirectionRequest(): void {
    this.requestedDirection = null;
  }

  restoreState(state: {
    currentPhase: SignalPhase;
    activeDirection: "NORTH_SOUTH" | "EAST_WEST";
    requestedDirection: "NORTH_SOUTH" | "EAST_WEST" | null;
    startedAt: number;
    hasStarted: boolean;
  }): void {
    this.currentPhase = state.currentPhase;
    this.activeDirection = state.activeDirection;
    this.requestedDirection = state.requestedDirection;
    this.startedAt = state.startedAt;
    this.hasStarted = state.hasStarted;
  }

  getState() {
    return {
      currentPhase: this.currentPhase,
      activeDirection: this.activeDirection,
      requestedDirection: this.requestedDirection,
      startedAt: this.startedAt,
      hasStarted: this.hasStarted,
    };
  }

  transition(currentTime: number = Date.now()) {
    const elapsedSeconds =
      (currentTime - this.startedAt) / 1000;

    const requiredDuration =
      this.currentPhase === "ALL_RED"
        ? PHASE_DURATION.ALL_RED
        : PHASE_DURATION[this.currentPhase];

    if (elapsedSeconds < requiredDuration) {
      return {
        changed: false,
        state: this.getState(),
      };
    }

    const nextPhase = getNextPhase(this.currentPhase);

    if (nextPhase === "GREEN") {
      if (this.requestedDirection) {
        this.activeDirection = this.requestedDirection;
        this.requestedDirection = null;
      } else if (this.hasStarted) {
        this.activeDirection =
          this.activeDirection === "NORTH_SOUTH"
            ? "EAST_WEST"
            : "NORTH_SOUTH";
      }

      this.hasStarted = true;
    }

    const signals: IntersectionSignals = {
      northSouth:
        this.activeDirection === "NORTH_SOUTH"
          ? nextPhase
          : "RED",
      eastWest:
        this.activeDirection === "EAST_WEST"
          ? nextPhase
          : "RED",
    };

    if (!validateIntersectionSignals(signals)) {
      throw new Error("Unsafe signal transition rejected.");
    }

    this.currentPhase = nextPhase;
    this.startedAt = currentTime;

    return {
      changed: true,
      state: this.getState(),
    };
  }
}
