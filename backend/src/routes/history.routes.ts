import { Router } from "express";
import { getHistoryController } from "../controllers/history.controller";

const router = Router();

router.get("/", getHistoryController);

export default router;