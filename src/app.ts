import express, { type Application, type Request, type Response } from "express";
import cors from "cors";
import { initDB } from "./db";
import { notFoundHandler } from "./middleware/notFound.middleware";
import { errorHandler } from "./middleware/error.middleware";
import { authRoutes } from "./modules/auth/auth.route";
import { eventRoutes } from "./modules/event/event.route";
import { bookingRoutes } from "./modules/booking/booking.route";

const app: Application = express();

// Core middlewares
app.use(cors());
app.use(express.json());

// Ensure DB tables are initialized once on Vercel serverless cold start
let dbInitPromise: Promise<void> | null = null;
if (process.env.VERCEL) {
  app.use(async (_req, _res, next) => {
    if (!dbInitPromise) {
      dbInitPromise = initDB().catch((err) => {
        dbInitPromise = null;
        throw err;
      });
    }
    await dbInitPromise;
    next();
  });
}

// Health check route
app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
    data: null,
  });
});

// Modular API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

// 404 handler (must come after all routes)
app.use(notFoundHandler);

// Global error-handling middleware (must be the very last middleware)
app.use(errorHandler);

export default app;
