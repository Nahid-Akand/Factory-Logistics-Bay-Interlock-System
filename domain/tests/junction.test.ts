import { describe, it, expect } from "vitest";
import { JunctionManager } from "../junction/junction-manager";

describe("Junction Manager", () => {
  it("should add a junction", () => {
    const manager = new JunctionManager();

    manager.addJunction({
      id: "junction-a",
      name: "Junction A",
    });

    expect(manager.getJunction("junction-a")?.name).toBe(
      "Junction A"
    );
  });

  it("should reject duplicate junction IDs", () => {
    const manager = new JunctionManager();

    manager.addJunction({
      id: "junction-a",
      name: "Junction A",
    });

    expect(() =>
      manager.addJunction({
        id: "junction-a",
        name: "Junction B",
      })
    ).toThrow("Junction already exists.");
  });

  it("should return all junctions", () => {
    const manager = new JunctionManager();

    manager.addJunction({ id: "a", name: "Junction A" });
    manager.addJunction({ id: "b", name: "Junction B" });

    expect(manager.getAllJunctions()).toHaveLength(2);
  });

  it("should remove a junction", () => {
    const manager = new JunctionManager();

    manager.addJunction({ id: "a", name: "Junction A" });

    expect(manager.removeJunction("a")).toBe(true);
    expect(manager.getJunction("a")).toBeUndefined();
  });
});