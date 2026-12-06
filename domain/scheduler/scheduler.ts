import {
  VehicleQueueItem,
  calculateVehicleScore,
} from "./scoring";

export function selectNextVehicle(
  queue: VehicleQueueItem[],
  currentTime: number = Date.now()
): VehicleQueueItem | null {
  if (queue.length === 0) {
    return null;
  }

  return [...queue].sort((a, b) => {
    const scoreA = calculateVehicleScore(a, currentTime);
    const scoreB = calculateVehicleScore(b, currentTime);

    if (scoreA !== scoreB) {
      return scoreA - scoreB;
    }

    return a.arrivalTime - b.arrivalTime;
  })[0];
}