import app from "./app";
import config from "./config";
import { initDB, pool } from "./db";

const startServer = async () => {
  try {
    await initDB();

    const server = app.listen(config.port, () => {
      console.log(`EventHive server is running on port ${config.port}`);
    });

    const shutdown = async () => {
      console.log("Shutting down server...");
      server.close(async () => {
        await pool.end();
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

if (!process.env.VERCEL) {
  startServer();
}

export default app;
