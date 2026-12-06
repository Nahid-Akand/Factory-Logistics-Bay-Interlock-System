import { Router } from "express";
import { executeCommandController } from "../controllers/command.controller";

const router = Router();

// Execute an operator command.
router.post("/", executeCommandController);

export default router;