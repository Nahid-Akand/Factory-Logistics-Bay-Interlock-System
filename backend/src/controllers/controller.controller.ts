
import { Request, Response } from "express";

import {
  simulatedController,
  getSimulatedController,
  ControllerSignals,
} from "../adapters/controller.adapter";

import { prisma } from "../config/database";

import {
  advanceSignalPhase,
  getSignalMachineState,
  getSignalTracking,
} from "../services/controller.service";

// Get the controller selected by junctionId.
// Without a junctionId, use the legacy default controller.
function getController(junctionId?: string) {
  return junctionId
    ? getSimulatedController(junctionId)
    : simulatedController;
}

// Get controller status
export function getControllerStatus(
  req: Request,
  res: Response
) {
  const junctionId =
    typeof req.query.junctionId === "string"
      ? req.query.junctionId
      : undefined;

  const controller = getController(junctionId);

  return res.status(200).json({
    success: true,
    junctionId: junctionId ?? null,
    status: controller.getStatus(),
  });
}

// Get actual signal states
export function getControllerSignals(
  req: Request,
  res: Response
) {
  const junctionId =
    typeof req.query.junctionId === "string"
      ? req.query.junctionId
      : undefined;

  const controller = getController(junctionId);

  return res.status(200).json({
    success: true,
    junctionId: junctionId ?? null,
    data: controller.getSignals(),
  });
}

// Send signal commands to a selected simulated controller
export async function sendControllerSignals(
  req: Request,
  res: Response
) {
  try {
    const body = req.body ?? {};

    const junctionId =
      typeof body.junctionId === "string"
        ? body.junctionId
        : undefined;

    const signals = (
      body.signals ?? body
    ) as ControllerSignals;

    const directions = ["north", "south", "east", "west"];
    const colors = ["RED", "YELLOW", "GREEN"];

    if (
      !signals ||
      directions.some(
        (direction) =>
          !colors.includes(
            signals[direction as keyof ControllerSignals]
          )
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid signal configuration.",
      });
    }

    const northSouthGreen =
      signals.north === "GREEN" ||
      signals.south === "GREEN";

    const eastWestGreen =
      signals.east === "GREEN" ||
      signals.west === "GREEN";

    if (northSouthGreen && eastWestGreen) {
      return res.status(400).json({
        success: false,
        message: "Conflicting GREEN signals are not allowed.",
      });
    }

    if (junctionId) {
      const junction = await prisma.junction.findUnique({
        where: { id: junctionId },
      });

      if (!junction) {
        return res.status(404).json({
          success: false,
          message: "Junction not found.",
        });
      }
    }

    const controller = getController(junctionId);
    const result = await controller.sendSignals(signals);

    return res.status(result.acknowledged ? 200 : 503).json({
      success: result.acknowledged,
      junctionId: junctionId ?? null,
      data: result,
    });
  } catch (error) {
    console.error("Controller signal error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to communicate with controller.",
    });
  }
}

// Simulate controller online/offline status
export async function setControllerOnline(
  req: Request,
  res: Response
) {
  const { online, junctionId } = req.body ?? {};

  if (typeof online !== "boolean") {
    return res.status(400).json({
      success: false,
      message: "The online field must be true or false.",
    });
  }

  if (
    junctionId !== undefined &&
    (typeof junctionId !== "string" || !junctionId.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid junction ID.",
    });
  }

  if (junctionId) {
    const junction = await prisma.junction.findUnique({
      where: { id: junctionId },
    });

    if (!junction) {
      return res.status(404).json({
        success: false,
        message: "Junction not found.",
      });
    }
  }

  const controller = getController(junctionId);

  controller.setOnline(online);

  return res.status(200).json({
    success: true,
    junctionId: junctionId ?? null,
    status: controller.getStatus(),
  });
}

// Enable or disable simulated signal mismatch.
export async function setControllerMismatch(
  req: Request,
  res: Response
) {
  const { junctionId, enabled } = req.body ?? {};

  if (
    typeof junctionId !== "string" ||
    !junctionId.trim() ||
    typeof enabled !== "boolean"
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid junctionId and enabled fields are required.",
    });
  }

  const junction = await prisma.junction.findUnique({
    where: { id: junctionId },
  });

  if (!junction) {
    return res.status(404).json({
      success: false,
      message: "Junction not found.",
    });
  }

  const controller = getSimulatedController(junctionId);
  controller.setSimulateMismatch(enabled);

  return res.status(200).json({
    success: true,
    junctionId,
    simulateMismatch: enabled,
  });
}

// Reset simulated signals
export async function resetController(
  req: Request,
  res: Response
) {
  const junctionId =
    typeof req.query.junctionId === "string"
      ? req.query.junctionId
      : undefined;

  if (junctionId) {
    const junction = await prisma.junction.findUnique({
      where: { id: junctionId },
    });

    if (!junction) {
      return res.status(404).json({
        success: false,
        message: "Junction not found.",
      });
    }
  }

  const controller = getController(junctionId);
  const result = await controller.reset();

  return res.status(result.acknowledged ? 200 : 503).json({
    success: result.acknowledged,
    junctionId: junctionId ?? null,
    data: result,
  });
}

// Get a junction's state machine state
export async function getJunctionSignalState(
  req: Request,
  res: Response
) {
  const { junctionId } = req.params;

  if (typeof junctionId !== "string") {
    return res.status(400).json({
      success: false,
      message: "Invalid junction ID.",
    });
  }

  const junction = await prisma.junction.findUnique({
    where: { id: junctionId },
  });

  if (!junction) {
    return res.status(404).json({
      success: false,
      message: "Junction not found.",
    });
  }

  return res.status(200).json({
    success: true,
    junctionId,
    data: getSignalMachineState(junctionId),
  });
}

// Advance a junction's signal phase

export async function advanceJunctionSignalPhase(
  req: Request,
  res: Response
) {
  try {
    const { junctionId } = req.params;

    if (typeof junctionId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid junction ID.",
      });
    }

    const junction = await prisma.junction.findUnique({
      where: { id: junctionId },
    });

    if (!junction) {
      return res.status(404).json({
        success: false,
        message: "Junction not found.",
      });
    }

    if (
      junction.mode === "DEGRADED" ||
      junction.mode === "FAIL_SAFE"
    ) {
      return res.status(409).json({
        success: false,
        message: "Signal advancement is blocked in the current mode.",
      });
    }

    const result = await advanceSignalPhase(junctionId);

    // Persist controller failure or signal mismatch.
    if (
      result.mode === "DEGRADED" ||
      result.mode === "FAIL_SAFE"
    ) {
      await prisma.junction.update({
        where: { id: junctionId },
        data: { mode: result.mode },
      });
    }

    return res.status(result.success ? 200 : 409).json(result);
  } catch (error) {
    console.error("Signal phase error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to advance signal phase.",
    });
  }
}

// Get desired and actual signals for a junction.
export async function getJunctionSignalTracking(
  req: Request,
  res: Response
) {
  const { junctionId } = req.params;

  if (typeof junctionId !== "string") {
    return res.status(400).json({
      success: false,
      message: "Invalid junction ID.",
    });
  }

  const junction = await prisma.junction.findUnique({
    where: { id: junctionId },
  });

  if (!junction) {
    return res.status(404).json({
      success: false,
      message: "Junction not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: getSignalTracking(junctionId),
  });
}
