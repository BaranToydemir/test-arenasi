import type { BadgeMetric, Severity, XpReason } from "@prisma/client";

export const XP_RULES = {
  GAME_PUBLISHED: 20,
  REPORT_SUBMITTED: 10,
  DAILY_FIRST_REPORT: 5,
  REPORT_APPROVED_LOW: 20,
  REPORT_APPROVED_MEDIUM: 40,
  REPORT_APPROVED_CRITICAL: 80,
  REPORT_REVIEWED: 5,
} as const;

export const DAILY_LIMITS = {
  GAMES_PER_DAY: 1,
  REPORTS_PER_DAY: 5,
  REPORTS_PER_GAME_PER_DAY: 2,
  REVIEW_XP_PER_DAY: 5,
} as const;

export interface LevelDefinition {
  level: number;
  name: string;
  minXp: number;
}

export const LEVELS: readonly LevelDefinition[] = [
  { level: 1, name: "Çaylak", minXp: 0 },
  { level: 2, name: "Testçi", minXp: 75 },
  { level: 3, name: "Hata Avcısı", minXp: 250 },
  { level: 4, name: "Kıdemli Avcı", minXp: 600 },
  { level: 5, name: "Arena Ustası", minXp: 1200 },
] as const;

export interface LevelProgress {
  level: number;
  name: string;
  currentXp: number;
  minXp: number;
  nextLevelXp: number | null;
  nextLevelName: string | null;
  remainingXp: number;
  progressPercent: number;
  isMaxLevel: boolean;
}

export function calculateLevel(totalXp: number): LevelProgress {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let currentIndex = 0;

  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (safeXp >= LEVELS[i].minXp) {
      currentIndex = i;
      break;
    }
  }

  const current = LEVELS[currentIndex];
  const next = LEVELS[currentIndex + 1] ?? null;

  if (!next) {
    return {
      level: current.level,
      name: current.name,
      currentXp: safeXp,
      minXp: current.minXp,
      nextLevelXp: null,
      nextLevelName: null,
      remainingXp: 0,
      progressPercent: 100,
      isMaxLevel: true,
    };
  }

  const span = next.minXp - current.minXp;
  const gainedInLevel = safeXp - current.minXp;
  const progressPercent = Math.min(100, Math.max(0, Math.round((gainedInLevel / span) * 100)));

  return {
    level: current.level,
    name: current.name,
    currentXp: safeXp,
    minXp: current.minXp,
    nextLevelXp: next.minXp,
    nextLevelName: next.name,
    remainingXp: Math.max(0, next.minXp - safeXp),
    progressPercent,
    isMaxLevel: false,
  };
}

export function getApprovalXp(severity: Severity): { amount: number; reason: XpReason } {
  switch (severity) {
    case "LOW":
      return { amount: XP_RULES.REPORT_APPROVED_LOW, reason: "REPORT_APPROVED_LOW" };
    case "MEDIUM":
      return { amount: XP_RULES.REPORT_APPROVED_MEDIUM, reason: "REPORT_APPROVED_MEDIUM" };
    case "CRITICAL":
      return { amount: XP_RULES.REPORT_APPROVED_CRITICAL, reason: "REPORT_APPROVED_CRITICAL" };
  }
}

// Türkiye saati kalıcı olarak UTC+3 (Europe/Istanbul)
const TURKEY_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function getTurkeyDateKey(date: Date): string {
  const shifted = new Date(date.getTime() + TURKEY_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const day = String(shifted.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTurkeyDayBounds(date: Date = new Date()): { start: Date; end: Date } {
  const shifted = new Date(date.getTime() + TURKEY_OFFSET_MS);
  const startUtcMs =
    Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()) -
    TURKEY_OFFSET_MS;
  return {
    start: new Date(startUtcMs),
    end: new Date(startUtcMs + DAY_MS),
  };
}

export function getTurkeyWeekStart(date: Date = new Date()): Date {
  const shifted = new Date(date.getTime() + TURKEY_OFFSET_MS);
  const dayOfWeek = shifted.getUTCDay(); // 0=Pazar, 1=Pazartesi, ..., 6=Cumartesi
  const daysSinceMonday = (dayOfWeek + 6) % 7;
  const mondayStartUtcMs =
    Date.UTC(
      shifted.getUTCFullYear(),
      shifted.getUTCMonth(),
      shifted.getUTCDate() - daysSinceMonday
    ) - TURKEY_OFFSET_MS;
  return new Date(mondayStartUtcMs);
}

/**
 * Rapor gönderilen art arda gün sayısını (Türkiye saatine göre) hesaplar.
 * Bugün veya dün rapor gönderilmediyse seri sıfırlanmıştır (0).
 */
export function calculateStreak(reportDates: Date[], now: Date = new Date()): number {
  if (reportDates.length === 0) return 0;

  const uniqueKeys = new Set(reportDates.map((d) => getTurkeyDateKey(d)));
  const todayKey = getTurkeyDateKey(now);
  const yesterdayKey = getTurkeyDateKey(new Date(now.getTime() - DAY_MS));

  let cursorDate: Date;
  if (uniqueKeys.has(todayKey)) {
    cursorDate = now;
  } else if (uniqueKeys.has(yesterdayKey)) {
    cursorDate = new Date(now.getTime() - DAY_MS);
  } else {
    return 0;
  }

  let streak = 0;
  while (uniqueKeys.has(getTurkeyDateKey(cursorDate))) {
    streak += 1;
    cursorDate = new Date(cursorDate.getTime() - DAY_MS);
  }

  return streak;
}

export const XP_REASON_LABELS: Record<XpReason, string> = {
  GAME_PUBLISHED: "Oyun paylaşıldı",
  REPORT_SUBMITTED: "Hata raporu gönderildi",
  DAILY_FIRST_REPORT: "Günün ilk raporu bonusu",
  REPORT_APPROVED_LOW: "Küçük hata raporu onaylandı",
  REPORT_APPROVED_MEDIUM: "Orta hata raporu onaylandı",
  REPORT_APPROVED_CRITICAL: "Kritik hata raporu onaylandı",
  REPORT_REVIEWED: "Gelen rapor incelendi",
};

export const SEVERITY_LABELS: Record<Severity, string> = {
  LOW: "Küçük",
  MEDIUM: "Orta",
  CRITICAL: "Kritik",
};

export const BADGE_METRIC_LABELS: Record<BadgeMetric, string> = {
  REPORTS_SUBMITTED: "Gönderilen rapor sayısı",
  GAMES_PUBLISHED: "Paylaşılan oyun sayısı",
  CRITICAL_REPORTS_APPROVED: "Onaylanan kritik rapor sayısı",
  REPORTS_APPROVED: "Onaylanan toplam rapor sayısı",
  DISTINCT_GAMES_REPORTED: "Rapor yazılan farklı oyun sayısı",
  STREAK_DAYS: "Art arda rapor gönderilen gün (seri)",
  REPORTS_REVIEWED: "İncelenen gelen rapor sayısı",
};
