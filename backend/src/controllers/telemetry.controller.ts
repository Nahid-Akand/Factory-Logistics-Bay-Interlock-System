
import { Request, Response } from "express";

import {
  createTelemetryEvent,
  getJunctionQueue,
  TelemetryInput,
} from "../services/telemetry.service";

export async function createTelemetryController(
  req: Request,
  res: Response
) {
  try {
    const data = req.body as TelemetryInput;

    const requiredFields = [
      "event_id",
      "vehicle_id",
      "vehicle_type",
      "event_type",
      "direction",
      "sequence_no",
      "timestamp",
      "junction_id",
    ];

    const missingFields = requiredFields.filter(
      (field) => data[field as keyof TelemetryInput] === undefined
    );

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields.",
        missingFields,
      });
    }

    const result = await createTelemetryEvent(data);

    return res.status(result.duplicate ? 200 : 201).json({
      success: true,
      message: result.duplicate
        ? "Duplicate event ignored."
        : "Telemetry event recorded successfully.",
      duplicate: result.duplicate,
      data: result.event,
    });
  } catch (error) {
    console.error("Telemetry error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process telemetry event.",
    });
  }
}

export async function getJunctionQueueController(
  req: Request,
  res: Response
) {
  try {
    const junctionId = req.params.junctionId;

    if (typeof junctionId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid junction ID.",
      });
    }

    const queue = await getJunctionQueue(junctionId);

    return res.status(200).json({
      success: true,
      count: queue.length,
      data: queue,
    });
  } catch (error) {
    console.error("Get junction queue error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve junction queue.",
    });
  }
}
