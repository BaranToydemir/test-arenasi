"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionResult } from "@/actions/auth";
import { requireUser } from "@/lib/auth";
import {
  DAILY_LIMITS,
  evaluateAndAwardBadges,
  getTurkeyDayBounds,
  XP_RULES,
} from "@/lib/gamification";
import { prisma } from "@/lib/prisma";
import { createGameSchema } from "@/lib/validations";

export async function createGameAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireUser();

  const parsed = createGameSchema.safeParse({
    title: formData.get("title"),
    genre: formData.get("genre"),
    description: formData.get("description"),
    playUrl: formData.get("playUrl"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Oyun bilgileri geçersiz." };
  }

  const { start, end } = getTurkeyDayBounds();
  const todayCount = await prisma.game.count({
    where: {
      authorId: user.id,
      createdAt: { gte: start, lt: end },
    },
  });

  if (todayCount >= DAILY_LIMITS.GAMES_PER_DAY) {
    return {
      error: `Günlük oyun paylaşma sınırına ulaştın (günde en fazla ${DAILY_LIMITS.GAMES_PER_DAY} oyun).`,
    };
  }

  const createdGame = await prisma.$transaction(async (tx) => {
    const game = await tx.game.create({
      data: {
        title: parsed.data.title,
        genre: parsed.data.genre,
        description: parsed.data.description,
        playUrl: parsed.data.playUrl,
        authorId: user.id,
      },
    });

    await tx.xpLog.create({
      data: {
        userId: user.id,
        amount: XP_RULES.GAME_PUBLISHED,
        reason: "GAME_PUBLISHED",
        sourceId: game.id,
        seen: false,
      },
    });

    await evaluateAndAwardBadges(tx, user.id);

    return game;
  });

  revalidatePath("/games");
  revalidatePath("/profile");
  revalidatePath("/leaderboard");
  redirect(`/games/${createdGame.id}`);
}
