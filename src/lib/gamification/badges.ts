import type { Badge, BadgeMetric, Prisma, PrismaClient } from "@prisma/client";
import { calculateStreak } from "./rules";

type DbClient = PrismaClient | Prisma.TransactionClient;

async function computeMetricValue(
  db: DbClient,
  userId: string,
  metric: BadgeMetric
): Promise<number> {
  switch (metric) {
    case "REPORTS_SUBMITTED":
      return db.bugReport.count({
        where: { reporterId: userId },
      });

    case "GAMES_PUBLISHED":
      return db.game.count({
        where: { authorId: userId },
      });

    case "CRITICAL_REPORTS_APPROVED":
      return db.bugReport.count({
        where: {
          reporterId: userId,
          status: "APPROVED",
          finalSeverity: "CRITICAL",
        },
      });

    case "REPORTS_APPROVED":
      return db.bugReport.count({
        where: {
          reporterId: userId,
          status: "APPROVED",
        },
      });

    case "DISTINCT_GAMES_REPORTED": {
      const grouped = await db.bugReport.groupBy({
        by: ["gameId"],
        where: { reporterId: userId },
      });
      return grouped.length;
    }

    case "STREAK_DAYS": {
      const reports = await db.bugReport.findMany({
        where: { reporterId: userId },
        select: { createdAt: true },
      });
      return calculateStreak(reports.map((r) => r.createdAt));
    }

    case "REPORTS_REVIEWED":
      return db.bugReport.count({
        where: {
          reviewerId: userId,
          status: { in: ["APPROVED", "REJECTED"] },
        },
      });
  }
}

/**
 * Kullanıcının henüz kazanmadığı tüm rozetleri otomatik kontrol eder
 * ve hedefi karşılayanları UserBadge tablosuna ekler.
 */
export async function evaluateAndAwardBadges(
  db: DbClient,
  userId: string
): Promise<Badge[]> {
  const [allBadges, owned] = await Promise.all([
    db.badge.findMany(),
    db.userBadge.findMany({
      where: { userId },
      select: { badgeId: true },
    }),
  ]);

  const ownedIds = new Set(owned.map((item) => item.badgeId));
  const candidates = allBadges.filter((badge) => !ownedIds.has(badge.id));

  if (candidates.length === 0) {
    return [];
  }

  const metricCache = new Map<BadgeMetric, number>();
  const awarded: Badge[] = [];

  for (const badge of candidates) {
    let value = metricCache.get(badge.metric);
    if (value === undefined) {
      value = await computeMetricValue(db, userId, badge.metric);
      metricCache.set(badge.metric, value);
    }

    if (value >= badge.target) {
      await db.userBadge.create({
        data: {
          userId,
          badgeId: badge.id,
          seen: false,
        },
      });
      awarded.push(badge);
    }
  }

  return awarded;
}
