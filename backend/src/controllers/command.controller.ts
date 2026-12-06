import { Request, Response } from "express";
import { executeCommand } from "../services/command.service";

export async function executeCommandController(
  req: Request,
  res: Response
) {
  try {
    const { junctionId, command, direction } = req.body;

    if (!junctionId || !command) {
      return res.status(400).json({
        success: false,
        message: "junctionId and command are required.",
      });
    }

    const validCommands = [
      "MANUAL_GREEN_REQUEST",
      "RETURN_TO_AUTOMATIC",
    ];

    if (!validCommands.includes(command)) {
      return res.status(400).json({
        success: false,
        message: "Invalid command.",
      });
    }

    const validDirections = [
      "NORTH",
      "SOUTH",
      "EAST",
      "WEST",
    ];

    if (
      command === "MANUAL_GREEN_REQUEST" &&
      !validDirections.includes(direction)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid direction is required.",
      });
    }

    const result = await executeCommand({
      junctionId,
      command,
      direction,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error.";

    if (message === "Junction not found.") {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    console.error("Command error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to execute command.",
    });
  }
}