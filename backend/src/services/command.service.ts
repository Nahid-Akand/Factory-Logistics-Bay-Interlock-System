
import { prisma } from "../config/database";

import {
  requestSignalDirection,
  cancelSignalDirectionRequest,
} from "./controller.service";

export type OperatorCommand =
  | "MANUAL_GREEN_REQUEST"
  | "RETURN_TO_AUTOMATIC";

interface CommandInput {
  junctionId: string;
  command: OperatorCommand;
  direction?: "NORTH" | "SOUTH" | "EAST" | "WEST";
}

export async function executeCommand(data: CommandInput) {
  const junction = await prisma.junction.findUnique({
    where: {
      id: data.junctionId,
    },
  });

  if (!junction) {
    throw new Error("Junction not found.");
  }

  if (data.command === "MANUAL_GREEN_REQUEST") {
    if (!data.direction) {
      throw new Error("Direction is required for manual green.");
    }

    const requestedDirection =
      data.direction === "NORTH" || data.direction === "SOUTH"
        ? "NORTH_SOUTH"
        : "EAST_WEST";

    const result = requestSignalDirection(
      data.junctionId,
      requestedDirection
    );

    await prisma.junction.update({
      where: {
        id: data.junctionId,
      },
      data: {
        mode: "MANUAL",
      },
    });

    return {
      message: "Manual direction request queued.",
      junctionId: data.junctionId,
      mode: "MANUAL",
      requestedDirection: data.direction,
      state: result.state,
    };
  }

  cancelSignalDirectionRequest(data.junctionId);

  await prisma.junction.update({
    where: {
      id: data.junctionId,
    },
    data: {
      mode: "AUTOMATIC",
    },
  });

  return {
    message: "Junction returned to automatic mode.",
    junctionId: data.junctionId,
    mode: "AUTOMATIC",
  };
}
