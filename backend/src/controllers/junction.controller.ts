
import { Request, Response } from "express";
import {
  createJunction,
  getAllJunctions,
  getJunctionById,
} from "../services/junction.service";

// Create a new junction
export async function createJunctionController(
  req: Request,
  res: Response
) {
  try {
    const { name, location } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Junction name is required.",
      });
    }

    const junction = await createJunction({
      name: name.trim(),
      location,
    });

    return res.status(201).json({
      success: true,
      message: "Junction created successfully.",
      data: junction,
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "A junction with this name already exists.",
      });
    }

    console.error("Create junction error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create junction.",
    });
  }
}

// Get all junctions
export async function getAllJunctionsController(
  _req: Request,
  res: Response
) {
  try {
    const junctions = await getAllJunctions();

    return res.status(200).json({
      success: true,
      count: junctions.length,
      data: junctions,
    });
  } catch (error) {
    console.error("Get junctions error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve junctions.",
    });
  }
}

// Get one junction by ID
export async function getJunctionByIdController(
  req: Request,
  res: Response
) {
  try {
    const junctionId = req.params.id;

if (typeof junctionId !== "string") {
  return res.status(400).json({
    success: false,
    message: "Invalid junction ID.",
  });
}

const junction = await getJunctionById(junctionId);

    if (!junction) {
      return res.status(404).json({
        success: false,
        message: "Junction not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: junction,
    });
  } catch (error) {
    console.error("Get junction error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve junction.",
    });
  }
}
