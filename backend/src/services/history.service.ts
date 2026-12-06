import { prisma } from "../config/database";

export async function getHistory(limit = 100) {
  const [events, signals] = await Promise.all([
    prisma.telemetryEvent.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        vehicle: true,
        junction: true,
      },
    }),

    prisma.signalHistory.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        junction: true,
      },
    }),
  ]);

  return {
    events,
    signals,
  };
}