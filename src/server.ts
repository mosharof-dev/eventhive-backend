import app from "./app";
import config from "./config";

const startServer = async (): Promise<void> => {
  try {
    // Phase 2: Database initialization (initDB) will run here before listening
    app.listen(config.port, () => {
      console.log(`EventHive server is running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
