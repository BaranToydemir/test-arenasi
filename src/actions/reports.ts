"use server";

import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/actions/auth";
import { requireUser } from "@/lib/auth";
import {
  DAILY_LIMITS,
  evaluateAndAwardBadges,
  getApprovalXp,
  getTurkeyDayBounds,
  XP_RULES,
} from "@/lib/gamification";
import { prisma } from "@/lib/prisma";
import {
  approveReportSchema,
  createBugReportSchema,
  rejectReportSchema,
} from "@/lib/validations";

export async function createBugReportAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireUser();

  const parsed = createBugReportSchema.safeParse({
    gameId: formData.get("gameId"),
    title: formData.get("title"),
    steps: formData.get("steps"),
    suggestedSeverity: formData.get("suggestedSeverity"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Rapor bilgileri geçersiz." };
  }

  const game = await prisma.game.findUnique({
    where: { id: parsed.data.gameId },
    select: { id: true, authorId: true, isPublished: true },
  });

  if (!game || !game.isPublished) {
    return { error: "Bu oyun bulunamadı veya yayından kaldırılmış." };
  }

  if (game.authorId === user.id) {
    return { error: "Kendi oyununa hata raporu yazamazsın." };
  }

  const { start, end } = getTurkeyDayBounds();

  const [todayTotalReports, todayGameReports] = await Promise.all([
    prisma.bugReport.count({
      where: {
        reporterId: user.id,
        createdAt: { gte: start, lt: end },
      },
    }),
    prisma.bugReport.count({
      where: {
        reporterId: user.id,
        gameId: game.id,
        createdAt: { gte: start, lt: end },
      },
    }),
  ]);

  if (todayTotalReports >= DAILY_LIMITS.REPORTS_PER_DAY) {
    return {
      error: `Günlük hata raporu sınırına ulaştın (günde en fazla ${DAILY_LIMITS.REPORTS_PER_DAY} rapor).`,
    };
  }

  if (todayGameReports >= DAILY_LIMITS.REPORTS_PER_GAME_PER_DAY) {
    return {
      error: `Aynı oyuna günde en fazla ${DAILY_LIMITS.REPORTS_PER_GAME_PER_DAY} rapor gönderebilirsin.`,
    };
  }

  const isDailyFirst = todayTotalReports === 0;

  await prisma.$transaction(async (tx) => {
    const report = await tx.bugReport.create({
      data: {
        gameId: game.id,
        reporterId: user.id,
        title: parsed.data.title,
        steps: parsed.data.steps,
        suggestedSeverity: parsed.data.suggestedSeverity,
      },
    });

    await tx.xpLog.create({
      data: {
        userId: user.id,
        amount: XP_RULES.REPORT_SUBMITTED,
        reason: "REPORT_SUBMITTED",
        sourceId: report.id,
        seen: false,
      },
    });

    if (isDailyFirst) {
      await tx.xpLog.create({
        data: {
          userId: user.id,
          amount: XP_RULES.DAILY_FIRST_REPORT,
          reason: "DAILY_FIRST_REPORT",
          sourceId: report.id,
          seen: false,
        },
      });
    }

    await evaluateAndAwardBadges(tx, user.id);
  });

  revalidatePath(`/games/${game.id}`);
  revalidatePath("/reviews");
  revalidatePath("/profile");
  revalidatePath("/leaderboard");

  return {
    success: isDailyFirst
      ? "Raporun gönderildi! +10 XP ve +5 XP günün ilk raporu bonusu kazandın."
      : "Raporun gönderildi! +10 XP kazandın.",
  };
}

export async function approveBugReportAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireUser();

  const parsed = approveReportSchema.safeParse({
    reportId: formData.get("reportId"),
    finalSeverity: formData.get("finalSeverity"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Onay bilgileri geçersiz." };
  }

  const report = await prisma.bugReport.findUnique({
    where: { id: parsed.data.reportId },
    include: { game: { select: { id: true, authorId: true } } },
  });

  if (!report) {
    return { error: "Rapor bulunamadı." };
  }

  if (report.game.authorId !== user.id) {
    return { error: "Yalnızca kendi oyununa gelen raporları inceleyebilirsin." };
  }

  if (report.status !== "PENDING") {
    return { error: "Sonuçlanan bir rapor yeniden incelenemez." };
  }

  const { start, end } = getTurkeyDayBounds();
  const todayReviewXpCount = await prisma.xpLog.count({
    where: {
      userId: user.id,
      reason: "REPORT_REVIEWED",
      createdAt: { gte: start, lt: end },
    },
  });

  const grantReviewXp = todayReviewXpCount < DAILY_LIMITS.REVIEW_XP_PER_DAY;
  const approvalReward = getApprovalXp(parsed.data.finalSeverity);

  await prisma.$transaction(async (tx) => {
    // Eşzamanlı çift onayı önlemek için status=PENDING koşuluyla güncelle
    const updated = await tx.bugReport.updateMany({
      where: { id: report.id, status: "PENDING" },
      data: {
        status: "APPROVED",
        finalSeverity: parsed.data.finalSeverity,
        reviewerId: user.id,
        reviewedAt: new Date(),
      },
    });

    if (updated.count === 0) {
      throw new Error("ALREADY_REVIEWED");
    }

    await tx.xpLog.create({
      data: {
        userId: report.reporterId,
        amount: approvalReward.amount,
        reason: approvalReward.reason,
        sourceId: report.id,
        seen: false,
      },
    });

    if (grantReviewXp) {
      await tx.xpLog.create({
        data: {
          userId: user.id,
          amount: XP_RULES.REPORT_REVIEWED,
          reason: "REPORT_REVIEWED",
          sourceId: report.id,
          seen: false,
        },
      });
    }

    await evaluateAndAwardBadges(tx, report.reporterId);
    await evaluateAndAwardBadges(tx, user.id);
  });

  revalidatePath("/reviews");
  revalidatePath(`/games/${report.game.id}`);
  revalidatePath("/profile");
  revalidatePath("/leaderboard");

  return {
    success: grantReviewXp
      ? `Rapor onaylandı! Test eden +${approvalReward.amount} XP, sen +5 XP kazandın.`
      : `Rapor onaylandı! Test eden +${approvalReward.amount} XP kazandı (günlük inceleme XP sınırına ulaştın).`,
  };
}

export async function rejectBugReportAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireUser();

  const parsed = rejectReportSchema.safeParse({
    reportId: formData.get("reportId"),
    rejectionReason: formData.get("rejectionReason"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ret bilgileri geçersiz." };
  }

  const report = await prisma.bugReport.findUnique({
    where: { id: parsed.data.reportId },
    include: { game: { select: { id: true, authorId: true } } },
  });

  if (!report) {
    return { error: "Rapor bulunamadı." };
  }

  if (report.game.authorId !== user.id) {
    return { error: "Yalnızca kendi oyununa gelen raporları inceleyebilirsin." };
  }

  if (report.status !== "PENDING") {
    return { error: "Sonuçlanan bir rapor yeniden incelenemez." };
  }

  const { start, end } = getTurkeyDayBounds();
  const todayReviewXpCount = await prisma.xpLog.count({
    where: {
      userId: user.id,
      reason: "REPORT_REVIEWED",
      createdAt: { gte: start, lt: end },
    },
  });

  const grantReviewXp = todayReviewXpCount < DAILY_LIMITS.REVIEW_XP_PER_DAY;

  await prisma.$transaction(async (tx) => {
    const updated = await tx.bugReport.updateMany({
      where: { id: report.id, status: "PENDING" },
      data: {
        status: "REJECTED",
        rejectionReason: parsed.data.rejectionReason,
        reviewerId: user.id,
        reviewedAt: new Date(),
      },
    });

    if (updated.count === 0) {
      throw new Error("ALREADY_REVIEWED");
    }

    if (grantReviewXp) {
      await tx.xpLog.create({
        data: {
          userId: user.id,
          amount: XP_RULES.REPORT_REVIEWED,
          reason: "REPORT_REVIEWED",
          sourceId: report.id,
          seen: false,
        },
      });
    }

    await evaluateAndAwardBadges(tx, user.id);
  });

  revalidatePath("/reviews");
  revalidatePath(`/games/${report.game.id}`);
  revalidatePath("/profile");
  revalidatePath("/leaderboard");

  return {
    success: grantReviewXp
      ? "Rapor reddedildi ve +5 XP inceleme puanı kazandın."
      : "Rapor reddedildi (günlük inceleme XP sınırına ulaştın).",
  };
}
