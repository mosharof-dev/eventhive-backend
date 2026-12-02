import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import type { JwtUserPayload, UserRole } from "../types/express";
import { AppError } from "../utils/AppError";

// Step 1: Verify JWT token and attach user info to req.user
export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next(new AppError(401, "Unauthorized: Authorization token is required"));
  }

  const trimmed = authHeader.trim();

  // Accept both "Bearer <token>" and raw "<token>"
  let token = trimmed;
  if (trimmed.toLowerCase().startsWith("bearer ")) {
    token = trimmed.slice(7).trim();
  } else if (trimmed.toLowerCase() === "bearer") {
    token = "";
  }

  if (!token) {
    return next(new AppError(401, "Unauthorized: Invalid token format"));
  }

  try {
    const decoded = jwt.verify(token, config.jwt_secret) as JwtUserPayload;

    if (
      typeof decoded.id !== "number" ||
      (decoded.role !== "attendee" && decoded.role !== "organizer")
    ) {
      return next(new AppError(401, "Unauthorized: Invalid token payload"));
    }

    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  } catch {
    return next(new AppError(401, "Unauthorized: Invalid or expired token"));
  }
};

// Step 2: Check if req.user.role is allowed to access this route (RBAC)
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(401, "Unauthorized: Please log in first"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(403, "Forbidden: You do not have permission to perform this action")
      );
    }

    next();
  };
};
