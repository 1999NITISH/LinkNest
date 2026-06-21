import prisma from "../config/prisma";
import { NotFoundError, ForbiddenError } from "../utils/errors";

export interface AnalyticsResult {
  totalClicks: number;
  clicksPerDay: Array<{ date: string; count: number }>;
}

export class ClickService {
  // Record a click event
  public static async recordClick(
    linkId: string,
    userAgent: string | undefined,
    referrer: string | undefined
  ): Promise<void> {
    await prisma.click.create({
      data: {
        linkId,
        userAgent,
        referrer,
      },
    });
  }

  // Get total clicks and last 7 days daily clicks
  public static async getLinkAnalytics(
    linkId: string,
    userId: string
  ): Promise<AnalyticsResult> {
    // Verify link exists and belongs to the logged-in user
    const link = await prisma.link.findUnique({
      where: { id: linkId },
    });

    if (!link) {
      throw new NotFoundError("Link not found");
    }

    if (link.userId !== userId) {
      throw new ForbiddenError("You do not have permission to view analytics for this link");
    }

    // Get total clicks
    const totalClicks = await prisma.click.count({
      where: { linkId },
    });

    // Get clicks per day for the last 7 days (including today)
    // 7 days ago at 00:00:00 UTC
    const today = new Date();
    const startDate = new Date();
    startDate.setUTCDate(today.getUTCDate() - 6);
    startDate.setUTCHours(0, 0, 0, 0);

    const clicks = await prisma.click.findMany({
      where: {
        linkId,
        createdAt: {
          gte: startDate,
        },
      },
      select: {
        createdAt: true,
      },
    });

    // Helper to format date as YYYY-MM-DD in UTC
    const formatUtcDate = (date: Date): string => {
      const year = date.getUTCFullYear();
      const month = String(date.getUTCMonth() + 1).padStart(2, "0");
      const day = String(date.getUTCDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    // Initialize the last 7 days map
    const last7Days: string[] = [];
    const statsMap: Record<string, number> = {};

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setUTCDate(today.getUTCDate() - i);
      const dateStr = formatUtcDate(d);
      last7Days.push(dateStr);
      statsMap[dateStr] = 0;
    }

    // Populate click counts
    for (const click of clicks) {
      const clickDateStr = formatUtcDate(click.createdAt);
      if (statsMap[clickDateStr] !== undefined) {
        statsMap[clickDateStr]++;
      }
    }

    const clicksPerDay = last7Days.map((date) => ({
      date,
      count: statsMap[date] || 0,
    }));

    return {
      totalClicks,
      clicksPerDay,
    };
  }
}
