import type { Request, Response, NextFunction } from "express";
import { BadRequestError } from "../utils/errors";

// Utility function to check email validity
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Utility function to check URL validity
const isValidUrl = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const validateRegister = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { email, password } = req.body;
  const errors: Record<string, string> = {};

  if (!email) {
    errors.email = "Email is required";
  } else if (!isValidEmail(email)) {
    errors.email = "Invalid email format";
  }

  if (!password) {
    errors.password = "Password is required";
  } else if (typeof password !== "string" || password.length < 6) {
    errors.password = "Password must be at least 6 characters long";
  }

  if (Object.keys(errors).length > 0) {
    throw new BadRequestError("Validation failed", errors);
  }

  next();
};

export const validateLogin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { email, password } = req.body;
  const errors: Record<string, string> = {};

  if (!email) {
    errors.email = "Email is required";
  } else if (!isValidEmail(email)) {
    errors.email = "Invalid email format";
  }

  if (!password) {
    errors.password = "Password is required";
  }

  if (Object.keys(errors).length > 0) {
    throw new BadRequestError("Validation failed", errors);
  }

  next();
};

export const validateLinkCreate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { originalUrl, customAlias } = req.body;
  const errors: Record<string, string> = {};

  if (!originalUrl) {
    errors.originalUrl = "Original URL is required";
  } else if (!isValidUrl(originalUrl)) {
    errors.originalUrl = "Invalid URL format. Must start with http:// or https://";
  }

  if (customAlias) {
    if (typeof customAlias !== "string") {
      errors.customAlias = "Custom alias must be a string";
    } else {
      const trimmedAlias = customAlias.trim();
      if (trimmedAlias.length < 3 || trimmedAlias.length > 30) {
        errors.customAlias = "Custom alias must be between 3 and 30 characters long";
      } else {
        const aliasRegex = /^[a-zA-Z0-9-_]+$/;
        if (!aliasRegex.test(trimmedAlias)) {
          errors.customAlias = "Custom alias can only contain alphanumeric characters, hyphens, and underscores";
        }
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new BadRequestError("Validation failed", errors);
  }

  next();
};
