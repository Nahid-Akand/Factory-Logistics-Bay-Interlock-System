
import { Router } from "express";

import {
  createJunctionController,
  getAllJunctionsController,
  getJunctionByIdController,
} from "../controllers/junction.controller";

const router = Router();

// GET: Retrieve all junctions
router.get("/", getAllJunctionsController);

// POST: Create a new junction
router.post("/", createJunctionController);

// GET: Retrieve one junction by ID
router.get("/:id", getJunctionByIdController);

export default router;
