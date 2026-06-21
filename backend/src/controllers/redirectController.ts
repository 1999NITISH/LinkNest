import type { Request, Response, NextFunction } from "express";
import { LinkService } from "../services/linkService";
import { ClickService } from "../services/clickService";
import { NotFoundError } from "../utils/errors";

export class RedirectController {
  // GET /:shortCode
  public static async handleRedirect(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { shortCode } = req.params;

      if (!shortCode) {
        throw new NotFoundError("Short code is missing");
      }

      const link = await LinkService.getLinkByShortCode(shortCode);

      if (!link) {
        throw new NotFoundError("Short link not found");
      }

      // Gather traffic metadata
      const userAgent = req.headers["user-agent"];
      const referrer = (req.headers["referer"] || req.headers["referrer"]) as string | undefined;

      // Track click event asynchronously (does not block client redirection)
      ClickService.recordClick(link.id, userAgent, referrer).catch((error) => {
        console.error(`[ClickTrackingError] Failed to log click for link ${link.id}:`, error);
      });

      // Redirect client to original URL using 302 (Found)
      // 302 is crucial so the browser doesn't cache the redirect, allowing us to capture subsequent clicks!
      res.redirect(link.originalUrl);
    } catch (error) {
      next(error);
    }
  }
}
