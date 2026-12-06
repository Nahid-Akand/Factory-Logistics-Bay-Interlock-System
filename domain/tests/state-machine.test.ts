import { describe, it, expect } from "vitest";
import { SignalStateMachine } from "../state-machine/state-machine";

describe("Signal State Machine", () => {
  it("should start in ALL_RED", () => {
    const machine = new SignalStateMachine();

    expect(machine.getState().currentPhase).toBe("ALL_RED");
  });

  it("should not transition before the phase duration expires", () => {
    const machine = new SignalStateMachine();
    const startTime = machine.getState().startedAt;

    const result = machine.transition(startTime + 1000);

    expect(result.changed).toBe(false);
    expect(result.state.currentPhase).toBe("ALL_RED");
  });

  it("should transition from ALL_RED to GREEN after 2 seconds", () => {
    const machine = new SignalStateMachine();
    const startTime = machine.getState().startedAt;

    const result = machine.transition(startTime + 2000);

    expect(result.changed).toBe(true);
    expect(result.state.currentPhase).toBe("GREEN");
  });

  it("should transition from GREEN to YELLOW after the green duration", () => {
    const machine = new SignalStateMachine();
    const startTime = machine.getState().startedAt;

    machine.transition(startTime + 2000);
    const result = machine.transition(startTime + 12000);

    expect(result.state.currentPhase).toBe("YELLOW");
  });

  it("should transition from YELLOW to ALL_RED after 5 seconds", () => {
    const machine = new SignalStateMachine();
    const startTime = machine.getState().startedAt;

    machine.transition(startTime + 2000);
    machine.transition(startTime + 12000);

    const result = machine.transition(startTime + 17000);

    expect(result.state.currentPhase).toBe("ALL_RED");
  });
  it("should use the operator requested direction for the next GREEN phase", () => {
  const machine = new SignalStateMachine();
  const startTime = machine.getState().startedAt;

  machine.requestDirection("EAST_WEST");

  machine.transition(startTime + 2000);

  expect(machine.getState().activeDirection).toBe("EAST_WEST");
  expect(machine.getState().requestedDirection).toBe(null);
});
});