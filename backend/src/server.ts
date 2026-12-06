
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { prisma } from "./config/database";
import junctionRoutes from "./routes/junction.routes";
import telemetryRoutes from "./routes/telemetry.routes";
import commandRoutes from "./routes/command.routes";
import controllerRoutes from "./routes/controller.routes";
import historyRoutes from "./routes/history.routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/history", historyRoutes);

// API home
app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Factory Interlock System API is running!",
  });
});

// Database health check
app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      success: true,
      status: "OK",
      service: "Factory Interlock Backend",
      database: "Connected",
    });
  } catch (error) {
    console.error("Database connection failed:", error);

    res.status(500).json({
      success: false,
      status: "ERROR",
      database: "Disconnected",
    });
  }
});

// Junction API routes
app.use("/api/junctions", junctionRoutes);
app.use("/api/telemetry", telemetryRoutes);
app.use("/api/commands", commandRoutes);
app.use("/api/controller", controllerRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
