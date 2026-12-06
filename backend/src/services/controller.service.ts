
import { SignalStateMachine } from "../../../domain/state-machine/state-machine";
import {
  getSimulatedController,
  ControllerSignals,
} from "../adapters/controller.adapter";
import { prisma } from "../config/database";

// Each junction has its own state machine.
const stateMachines = new Map<string, SignalStateMachine>();

// Track desired and actual signals separately for each junction.
const desiredSignals = new Map<string, ControllerSignals>();
const actualSignals = new Map<string, ControllerSignals>();

function getStateMachine(junctionId: string): SignalStateMachine {
  let machine = stateMachines.get(junctionId);

  if (!machine) {
    machine = new SignalStateMachine();
    stateMachines.set(junctionId, machine);
  }

  return machine;
}

function createSignalConfiguration(
  direction: "NORTH_SOUTH" | "EAST_WEST",
  phase: "GREEN" | "YELLOW" | "ALL_RED"
): ControllerSignals {
  if (phase === "ALL_RED") {
    return {
      north: "RED",
      south: "RED",
      east: "RED",
      west: "RED",
    };
  }

  return {
    north: direction === "NORTH_SOUTH" ? phase : "RED",
    south: direction === "NORTH_SOUTH" ? phase : "RED",
    east: direction === "EAST_WEST" ? phase : "RED",
    west: direction === "EAST_WEST" ? phase : "RED",
  };
}

function signalsMatch(
  desired: ControllerSignals,
  actual: ControllerSignals
): boolean {
  return (
    desired.north === actual.north &&
    desired.south === actual.south &&
    desired.east === actual.east &&
    desired.west === actual.west
  );
}

// Save desired and actual signal states for audit history.
async function saveSignalHistory(
  junctionId: string,
  desired: ControllerSignals,
  actual: ControllerSignals,
  reason: string
): Promise<void> {
  const directions = [
    { direction: "NORTH", desiredColor: desired.north, actualColor: actual.north },
    { direction: "SOUTH", desiredColor: desired.south, actualColor: actual.south },
    { direction: "EAST", desiredColor: desired.east, actualColor: actual.east },
    { direction: "WEST", desiredColor: desired.west, actualColor: actual.west },
  ] as const;

  try {
    await prisma.signalHistory.createMany({
      data: directions.map((signal) => ({
        junctionId,
        direction: signal.direction,
        desiredColor: signal.desiredColor,
        actualColor: signal.actualColor,
        reason,
      })),
    });
  } catch (error) {
    // Audit storage errors must not hide controller safety results.
    console.error("Failed to save signal history:", error);
  }
}

export function requestSignalDirection(
  junctionId: string,
  direction: "NORTH_SOUTH" | "EAST_WEST"
) {
  const machine = getStateMachine(junctionId);

  machine.requestDirection(direction);

  return {
    success: true,
    message: "Direction request queued.",
    junctionId,
    state: machine.getState(),
  };
}

export async function advanceSignalPhase(junctionId: string) {
  const machine = getStateMachine(junctionId);
  const controller = getSimulatedController(junctionId);

  const previousState = machine.getState();
  const result = machine.transition();

  if (!result.changed) {
    return {
      success: false,
      message: "Current phase duration has not expired.",
      junctionId,
      state: result.state,
    };
  }

  const signals = createSignalConfiguration(
    result.state.activeDirection,
    result.state.currentPhase
  );

  desiredSignals.set(junctionId, signals);

  const response = await controller.sendSignals(signals);
  const actual = response.signals;

  actualSignals.set(junctionId, actual);

  const reason = !response.acknowledged
    ? `FAIL_SAFE: ${response.message}`
    : !signalsMatch(signals, actual)
      ? "DEGRADED: Desired and actual signals do not match."
      : `SYNCHRONIZED: ${response.message}`;

  await saveSignalHistory(junctionId, signals, actual, reason);

  if (!response.acknowledged) {
    machine.restoreState(previousState);

    return {
      success: false,
      message: response.message,
      junctionId,
      controllerStatus: response.status,
      mode: "FAIL_SAFE",
      desired: signals,
      actual,
      state: machine.getState(),
    };
  }

  if (!signalsMatch(signals, actual)) {
    machine.restoreState(previousState);

    return {
      success: false,
      message: "Desired and actual signals do not match.",
      junctionId,
      mode: "DEGRADED",
      desired: signals,
      actual,
      state: machine.getState(),
    };
  }

  return {
    success: true,
    message: "Signal phase updated successfully.",
    junctionId,
    mode: "SYNCHRONIZED",
    desired: signals,
    actual,
    controller: response,
    state: result.state,
  };
}

export function getSignalTracking(junctionId: string) {
  const controller = getSimulatedController(junctionId);

  const desired = desiredSignals.get(junctionId) ?? {
    north: "RED",
    south: "RED",
    east: "RED",
    west: "RED",
  };

  const actual =
    actualSignals.get(junctionId) ?? controller.getSignals();

  return {
    junctionId,
    desired,
    actual,
    synchronized: signalsMatch(desired, actual),
  };
}

export function getSignalMachineState(junctionId: string) {
  return getStateMachine(junctionId).getState();
}

export function cancelSignalDirectionRequest(junctionId: string) {
  const machine = getStateMachine(junctionId);

  machine.cancelDirectionRequest();

  return {
    success: true,
    message: "Pending direction request cancelled.",
    junctionId,
    state: machine.getState(),
  };
}
