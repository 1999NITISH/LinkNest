import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../middleware/auth";
import { ClickService } from "../services/clickService";
import { sendSuccess } from "../utils/response";
import { BadRequestError } from "../utils/errors";

export class AnalyticsController {
  // GET /api/analytics/:linkId
  public static async getLinkAnalytics(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id;
      const { linkId } = req.params;

      if (!userId) {
        throw new BadRequestError("User is not authenticated");
      }

      if (!linkId) {
        throw new BadRequestError("Link ID is required");
      }

      const analytics = await ClickService.getLinkAnalytics(linkId, userId);
      sendSuccess(res, analytics, "Link analytics retrieved successfully", 200);
    } catch (error) {
      next(error);
    }
  }
}
