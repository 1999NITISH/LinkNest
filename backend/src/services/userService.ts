import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma";
import { ConflictError, UnauthorizedError, NotFoundError } from "../utils/errors";
import type { User } from "@prisma/client";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    createdAt: Date;
  };
  token: string;
}

export class UserService {
  // Generate JWT token for user
  private static generateToken(user: User): string {
    return jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: "7d" } // Token valid for 7 days
    );
  }

  // Register a new user
  public static async register(email: string, password: String): Promise<AuthResponse> {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictError("Email is already registered");
    }

    // Hash the password with bcrypt
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password.toString(), saltRounds);

    // Create user in database
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
      },
      token,
    };
  }

  // Login existing user
  public static async login(email: string, password: String): Promise<AuthResponse> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedError("Invalid email or password");
    }

    // Verify password match
    const isPasswordValid = await bcrypt.compare(password.toString(), user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
      },
      token,
    };
  }
}
