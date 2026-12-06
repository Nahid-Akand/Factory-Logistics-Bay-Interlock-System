
import { Router } from "express";

import {
  getControllerStatus,
  getControllerSignals,
  sendControllerSignals,
  setControllerOnline,
  setControllerMismatch,
  resetController,
  getJunctionSignalState,
  advanceJunctionSignalPhase,
  getJunctionSignalTracking,
} from "../controllers/controller.controller";



const router = Router();
router.get(
  "/junctions/:junctionId/tracking",
  getJunctionSignalTracking
);



router.get("/status", getControllerStatus);
router.get("/signals", getControllerSignals);

router.post("/signals", sendControllerSignals);
router.post("/online", setControllerOnline);
router.post("/mismatch", setControllerMismatch);
router.post("/reset", resetController);

// Junction-specific signal state machine routes
router.get("/junctions/:junctionId/state", getJunctionSignalState);
router.post("/junctions/:junctionId/advance", advanceJunctionSignalPhase);

export default router;
