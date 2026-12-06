
import { prisma } from "../config/database";

export interface TelemetryInput {
  event_id: string;
  vehicle_id: string;
  vehicle_type: "EMERGENCY" | "TRUCK" | "FORKLIFT" | "EMPLOYEE_VEHICLE";
  event_type: "VEHICLE_ARRIVED" | "VEHICLE_CLEARED";
  direction: "NORTH" | "SOUTH" | "EAST" | "WEST";
  sequence_no: number;
  timestamp: string;
  junction_id: string;
}

export async function createTelemetryEvent(data: TelemetryInput) {
  // Check duplicate event ID.
  const existingEvent = await prisma.telemetryEvent.findUnique({
    where: { eventId: data.event_id },
  });

  if (existingEvent) {
    return {
      duplicate: true,
      event: existingEvent,
    };
  }

  // Check whether the vehicle exists.
  const vehicle = await prisma.vehicle.upsert({
    where: { vehicleCode: data.vehicle_id },
    update: {},
    create: {
      vehicleCode: data.vehicle_id,
      type: data.vehicle_type,
    },
  });

  // Check whether the junction exists.
  const junction = await prisma.junction.findUnique({
    where: { id: data.junction_id },
  });

  if (!junction) {
    throw new Error("Junction not found.");
  }

  // Process the arrival or clearance in one transaction.
  return prisma.$transaction(async (tx) => {
    const previousEvent = await tx.telemetryEvent.findFirst({
      where: {
        vehicleId: vehicle.id,
      },
      orderBy: {
        sequenceNo: "desc",
      },
    });

    if (
      previousEvent &&
      data.sequence_no <= previousEvent.sequenceNo
    ) {
      throw new Error("Invalid or out-of-order sequence number.");
    }

    if (data.event_type === "VEHICLE_ARRIVED") {
      const existingQueueEntry = await tx.queueEntry.findUnique({
        where: {
          vehicleId_junctionId: {
            vehicleId: vehicle.id,
            junctionId: junction.id,
          },
        },
      });

      if (existingQueueEntry) {
        throw new Error("Vehicle is already in this junction queue.");
      }
    }

    if (data.event_type === "VEHICLE_CLEARED") {
      const existingQueueEntry = await tx.queueEntry.findUnique({
        where: {
          vehicleId_junctionId: {
            vehicleId: vehicle.id,
            junctionId: junction.id,
          },
        },
      });

      if (!existingQueueEntry) {
        throw new Error("Vehicle is not in this junction queue.");
      }
    }

    // Save the telemetry event.
    const event = await tx.telemetryEvent.create({
      data: {
        eventId: data.event_id,
        sequenceNo: data.sequence_no,
        eventType: data.event_type,
        direction: data.direction,
        timestamp: new Date(data.timestamp),
        vehicleId: vehicle.id,
        junctionId: junction.id,
      },
    });

    // Add vehicle to queue.
    if (data.event_type === "VEHICLE_ARRIVED") {
      await tx.queueEntry.create({
        data: {
          vehicleId: vehicle.id,
          junctionId: junction.id,
          direction: data.direction,
          arrivalTime: new Date(data.timestamp),
        },
      });
    }

    // Remove vehicle from queue.
    if (data.event_type === "VEHICLE_CLEARED") {
      await tx.queueEntry.delete({
        where: {
          vehicleId_junctionId: {
            vehicleId: vehicle.id,
            junctionId: junction.id,
          },
        },
      });
    }

    return {
      duplicate: false,
      event,
    };
  });
}

export async function getJunctionQueue(junctionId: string) {
  return prisma.queueEntry.findMany({
    where: {
      junctionId,
    },
    include: {
      vehicle: true,
    },
    orderBy: {
      arrivalTime: "asc",
    },
  });
}
