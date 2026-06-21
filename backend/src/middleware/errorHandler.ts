import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";
import { sendError } from "../utils/response";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode, err.errors);
    return;
  }

  // Log unexpected errors
  console.error("Unhandled Error Details:", err);

  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  sendError(res, message, status);
};
