
export type SignalColor = "RED" | "YELLOW" | "GREEN";

export type SignalDirection =
  | "NORTH"
  | "SOUTH"
  | "EAST"
  | "WEST";

export interface ControllerSignals {
  north: SignalColor;
  south: SignalColor;
  east: SignalColor;
  west: SignalColor;
}

export interface ControllerResponse {
  acknowledged: boolean;
  status: "ONLINE" | "OFFLINE" | "TIMEOUT";
  signals: ControllerSignals;
  message: string;
}

export class SimulatedController {
  private online = true;
  private simulateMismatch = false;

  private signals: ControllerSignals = {
    north: "RED",
    south: "RED",
    east: "RED",
    west: "RED",
  };

  setOnline(online: boolean): void {
    this.online = online;
  }
  setSimulateMismatch(enabled: boolean): void {
  this.simulateMismatch = enabled;
}

  getStatus(): "ONLINE" | "OFFLINE" {
    return this.online ? "ONLINE" : "OFFLINE";
  }

  getSignals(): ControllerSignals {
    return { ...this.signals };
  }

 
async sendSignals(
  signals: ControllerSignals
): Promise<ControllerResponse> {
  if (!this.online) {
    return {
      acknowledged: false,
      status: "OFFLINE",
      signals: this.getSignals(),
      message: "Controller is offline.",
    };
  }

  // Simulate a controller that acknowledges but reports
  // different actual signals.
  if (this.simulateMismatch) {
    return {
      acknowledged: true,
      status: "ONLINE",
      signals: this.getSignals(),
      message: "Simulated signal mismatch.",
    };
  }

  this.signals = { ...signals };

  return {
    acknowledged: true,
    status: "ONLINE",
    signals: this.getSignals(),
    message: "Signals acknowledged by simulated controller.",
  };
}


  async reset(): Promise<ControllerResponse> {
    return this.sendSignals({
      north: "RED",
      south: "RED",
      east: "RED",
      west: "RED",
    });
  }
}

// Each junction receives its own simulated controller.
const junctionControllers = new Map<string, SimulatedController>();

export function getSimulatedController(
  junctionId: string
): SimulatedController {
  let controller = junctionControllers.get(junctionId);

  if (!controller) {
    controller = new SimulatedController();
    junctionControllers.set(junctionId, controller);
  }

  return controller;
}

// Legacy default controller for existing general controller endpoints.
export const simulatedController = new SimulatedController();
