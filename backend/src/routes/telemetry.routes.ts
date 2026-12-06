
import { Router } from "express";

import {
  createTelemetryController,
  getJunctionQueueController,
} from "../controllers/telemetry.controller";

const router = Router();

// Record vehicle arrival and clearance events
router.post("/events", createTelemetryController);

// Get waiting vehicles for a junction
router.get("/queue/:junctionId", getJunctionQueueController);

export default router;
