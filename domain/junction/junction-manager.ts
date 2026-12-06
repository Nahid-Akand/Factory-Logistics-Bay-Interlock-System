export interface JunctionConfig {
  id: string;
  name: string;
  location?: string;
}

export class JunctionManager {
  private junctions = new Map<string, JunctionConfig>();

  addJunction(junction: JunctionConfig): void {
    if (this.junctions.has(junction.id)) {
      throw new Error("Junction already exists.");
    }

    this.junctions.set(junction.id, junction);
  }

  getJunction(id: string): JunctionConfig | undefined {
    return this.junctions.get(id);
  }

  getAllJunctions(): JunctionConfig[] {
    return Array.from(this.junctions.values());
  }

  removeJunction(id: string): boolean {
    return this.junctions.delete(id);
  }
}