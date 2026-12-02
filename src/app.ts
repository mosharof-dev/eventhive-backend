import express, { type Application, type Request, type Response } from "express";
import cors from "cors";

const app: Application = express();

// Core middlewares
app.use(cors());
app.use(express.json());

// Health check route
app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
    data: null,
  });
});

// Modular API routes will be mounted here:
// app.use("/api/v1/auth", authRoutes);
// app.use("/api/v1/events", eventRoutes);
// app.use("/api/v1/bookings", bookingRoutes);

export default app;
