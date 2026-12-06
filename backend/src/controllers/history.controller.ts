import { Request, Response } from "express";
import { getHistory } from "../services/history.service";

export async function getHistoryController(
  req: Request,
  res: Response
) {
  try {
    const requestedLimit = Number(req.query.limit ?? 100);
    const limit = Number.isFinite(requestedLimit)
      ? Math.min(Math.max(Math.floor(requestedLimit), 1), 200)
      : 100;

    const data = await getHistory(limit);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("History error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve event history.",
    });
  }
}