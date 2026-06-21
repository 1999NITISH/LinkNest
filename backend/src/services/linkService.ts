import prisma from "../config/prisma";
import { ConflictError, NotFoundError } from "../utils/errors";
import type { Link } from "@prisma/client";

const CHARACTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function generateRandomCode(length: number = 6): string {
  let result = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * CHARACTERS.length);
    result += CHARACTERS.charAt(randomIndex);
  }
  return result;
}

export interface LinkWithClickCount {
  id: string;
  originalUrl: string;
  shortCode: string;
  createdAt: Date;
  clickCount: number;
}

export class LinkService {
  // Generate a unique short code that does not exist in the DB
  private static async generateUniqueShortCode(): Promise<string> {
    const maxRetries = 10;
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      const code = generateRandomCode(6);
      const existing = await prisma.link.findUnique({
        where: { shortCode: code },
      });
      if (!existing) {
        return code;
      }
    }
    throw new Error("Failed to generate a unique short code after multiple attempts");
  }

  // Create a new short link
  public static async createLink(
    originalUrl: string,
    customAlias: string | undefined,
    userId: string
  ): Promise<Link> {
    let shortCode = "";

    if (customAlias) {
      const trimmedAlias = customAlias.trim();
      const existing = await prisma.link.findUnique({
        where: { shortCode: trimmedAlias },
      });
      if (existing) {
        throw new ConflictError("Custom alias is already in use");
      }
      shortCode = trimmedAlias;
    } else {
      shortCode = await this.generateUniqueShortCode();
    }

    return await prisma.link.create({
      data: {
        originalUrl,
        shortCode,
        userId,
      },
    });
  }

  // Find a link by its short code (for redirecting)
  public static async getLinkByShortCode(shortCode: string): Promise<Link | null> {
    return await prisma.link.findUnique({
      where: { shortCode },
    });
  }

  // Get all links of a user with click count and sorting support
  public static async getUserLinks(
    userId: string,
    sortBy: "createdAt" | "clicks" = "createdAt",
    order: "asc" | "desc" = "desc"
  ): Promise<LinkWithClickCount[]> {
    let orderBy: any = {};

    if (sortBy === "clicks") {
      orderBy = {
        clicks: {
          _count: order,
        },
      };
    } else {
      orderBy = {
        createdAt: order,
      };
    }

    const links = await prisma.link.findMany({
      where: { userId },
      include: {
        _count: {
          select: { clicks: true },
        },
      },
      orderBy,
    });

    return links.map((link) => ({
      id: link.id,
      originalUrl: link.originalUrl,
      shortCode: link.shortCode,
      createdAt: link.createdAt,
      clickCount: link._count.clicks,
    }));
  }
}
