import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";

interface PgError {
  code?: string;
}

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // 1. Custom application errors (AppError)
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  // 2. Zod validation errors (if thrown directly)
  if (err instanceof ZodError) {
    const errors = err.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));

    res.status(400).json({
      success: false,
      message: "Validation Error",
      errors,
    });
    return;
  }

  // 3. Invalid JSON body syntax error from express.json()
  if (err instanceof SyntaxError && "status" in err && err.status === 400) {
    res.status(400).json({
      success: false,
      message: "Invalid JSON format in request body",
    });
    return;
  }

  // 4. PostgreSQL error codes (never expose raw SQL details)
  const pgErr = err as PgError;
  if (pgErr?.code === "23505") {
    res.status(409).json({
      success: false,
      message: "Resource already exists",
    });
    return;
  }

  if (pgErr?.code === "22P02" || pgErr?.code === "23514" || pgErr?.code === "23503") {
    res.status(400).json({
      success: false,
      message: "Invalid input data",
    });
    return;
  }

  // 5. Fallback for unexpected server errors (no stack trace leaked)
  console.error("Unexpected Error:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};
