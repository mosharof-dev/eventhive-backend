import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { authService } from "./auth.service";

const signup = async (req: Request, res: Response): Promise<void> => {
  const user = await authService.signup(req.body);
  sendResponse(res, 201, "User registered successfully", user);
};

const login = async (req: Request, res: Response): Promise<void> => {
  const data = await authService.login(req.body);
  sendResponse(res, 200, "Login successful", data);
};

export const authController = {
  signup,
  login,
};
