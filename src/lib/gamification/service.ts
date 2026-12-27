import type { Prisma, PrismaClient, XpReason } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  calculateLevel,
  calculateStreak,
  getTurkeyWeekStart,
  XP_REASON_LABELS,
} from "./rules";

type DbClient = PrismaClient | Prisma.TransactionClient;

export async function getUserTotalXp(userId: string, db: DbClient = prisma): Promise<number> {
  const agg = await db.xpLog.aggregate({
    where: { userId },
    _sum: { amount: true },
  });
  return agg._sum.amount ?? 0;
}

export async function getUserWeeklyXp(userId: string, db: DbClient = prisma): Promise<number> {
  const weekStart = getTurkeyWeekStart();
  const agg = await db.xpLog.aggregate({
    where: {
      userId,
      createdAt: { gte: weekStart },
    },
    _sum: { amount: true },
  });
  return agg._sum.amount ?? 0;
}

export async function getUserStreak(userId: string, db: DbClient = prisma): Promise<number> {
  const reports = await db.bugReport.findMany({
    where: { reporterId: userId },
    select: { createdAt: true },
  });
  return calculateStreak(reports.map((r) => r.createdAt));
}

export interface NotificationItem {
  id: string;
  kind: "xp" | "badge" | "level";
  title: string;
  description: string;
  icon: string;
}

export async function getUnseenNotifications(userId: string): Promise<NotificationItem[]> {
  const [unseenXp, unseenBadges, totalXp] = await Promise.all([
    prisma.xpLog.findMany({
      where: { userId, seen: false },
      orderBy: { createdAt: "asc" },
    }),
    prisma.userBadge.findMany({
      where: { userId, seen: false },
      include: { badge: true },
      orderBy: { earnedAt: "asc" },
    }),
    getUserTotalXp(userId),
  ]);

  if (unseenXp.length === 0 && unseenBadges.length === 0) {
    return [];
  }

  const notifications: NotificationItem[] = [];

  const unseenXpSum = unseenXp.reduce((sum, item) => sum + item.amount, 0);
  const previousLevel = calculateLevel(Math.max(0, totalXp - unseenXpSum));
  const currentLevel = calculateLevel(totalXp);

  if (currentLevel.level > previousLevel.level) {
    notifications.push({
      id: `level-${currentLevel.level}`,
      kind: "level",
      title: `Seviye Atladın: ${currentLevel.name}!`,
      description: `Seviye ${currentLevel.level} oldun (${totalXp} XP).`,
      icon: "⬆️",
    });
  }

  for (const ub of unseenBadges) {
    notifications.push({
      id: `badge-${ub.id}`,
      kind: "badge",
      title: `Yeni Rozet: ${ub.badge.name}`,
      description: ub.badge.description,
      icon: ub.badge.icon,
    });
  }

  for (const xp of unseenXp) {
    notifications.push({
      id: `xp-${xp.id}`,
      kind: "xp",
      title: `+${xp.amount} XP Kazandın`,
      description: XP_REASON_LABELS[xp.reason as XpReason],
      icon: "⚡",
    });
  }

  return notifications;
}

export async function markNotificationsSeen(userId: string): Promise<void> {
  await prisma.$transaction([
    prisma.xpLog.updateMany({
      where: { userId, seen: false },
      data: { seen: true },
    }),
    prisma.userBadge.updateMany({
      where: { userId, seen: false },
      data: { seen: true },
    }),
  ]);
}
