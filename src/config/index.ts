import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const getEnv = (key: string, fallback?: string): string => {
  const value = process.env[key] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const config = {
  port: Number(process.env.PORT) || 5000,
  node_env: process.env.NODE_ENV || "development",
  database_url: getEnv("DATABASE_URL"),
  jwt_secret: getEnv("JWT_SECRET"),
  jwt_expires_in: process.env.JWT_EXPIRES_IN || "7d",
};

export default config;
