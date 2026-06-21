import type { Request, Response, NextFunction } from "express";
import { UserService } from "../services/userService";
import { sendSuccess } from "../utils/response";

export class AuthController {
  // POST /api/auth/register
  public static async register(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { email, password } = req.body;
      const result = await UserService.register(email, password);
      sendSuccess(res, result, "User registered successfully", 201);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/auth/login
  public static async login(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { email, password } = req.body;
      const result = await UserService.login(email, password);
      sendSuccess(res, result, "Login successful", 200);
    } catch (error) {
      next(error);
    }
  }
}
