import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../middleware/auth";
import { LinkService } from "../services/linkService";
import { sendSuccess } from "../utils/response";
import { BadRequestError } from "../utils/errors";

export class LinkController {
  // POST /api/links
  public static async createLink(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { originalUrl, customAlias } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        throw new BadRequestError("User is not authenticated");
      }

      const link = await LinkService.createLink(originalUrl, customAlias, userId);
      sendSuccess(res, link, "Short link created successfully", 201);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/links
  public static async getUserLinks(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id;

      if (!userId) {
        throw new BadRequestError("User is not authenticated");
      }

      // Parse and validate sorting parameters
      let sortBy: "createdAt" | "clicks" = "createdAt";
      const querySort = req.query["sortBy"];
      if (querySort === "createdAt" || querySort === "clicks") {
        sortBy = querySort;
      }

      let order: "asc" | "desc" = "desc";
      const queryOrder = req.query["order"];
      if (queryOrder === "asc" || queryOrder === "desc") {
        order = queryOrder;
      }

      const links = await LinkService.getUserLinks(userId, sortBy, order);
      sendSuccess(res, links, "User links retrieved successfully", 200);
    } catch (error) {
      next(error);
    }
  }
}
