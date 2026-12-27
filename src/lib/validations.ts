import { BadgeMetric, Severity } from "@prisma/client";
import { z } from "zod";

export const GAME_GENRES = [
  "Aksiyon",
  "Bulmaca",
  "Macera",
  "Platform",
  "RPG",
  "Simülasyon",
  "Strateji",
  "Yarış",
  "Diğer",
] as const;

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ad en az 2 karakter olmalıdır.")
    .max(60, "Ad en fazla 60 karakter olabilir."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Geçerli bir e-posta adresi girin."),
  password: z
    .string()
    .min(6, "Parola en az 6 karakter olmalıdır.")
    .max(72, "Parola en fazla 72 karakter olabilir."),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Geçerli bir e-posta adresi girin."),
  password: z.string().min(1, "Parola boş bırakılamaz."),
});

export const createGameSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Oyun adı en az 2 karakter olmalıdır.")
    .max(80, "Oyun adı en fazla 80 karakter olabilir."),
  genre: z.enum(GAME_GENRES, {
    errorMap: () => ({ message: "Geçerli bir oyun türü seçin." }),
  }),
  description: z
    .string()
    .trim()
    .min(15, "Açıklama en az 15 karakter olmalıdır.")
    .max(1000, "Açıklama en fazla 1000 karakter olabilir."),
  playUrl: z
    .string()
    .trim()
    .url("Geçerli bir oyun bağlantısı (https://...) girin.")
    .refine(
      (url) => url.startsWith("https://") || url.startsWith("http://"),
      "Bağlantı http:// veya https:// ile başlamalıdır."
    ),
});

export const createBugReportSchema = z.object({
  gameId: z.string().min(1, "Oyun kimliği geçersiz."),
  title: z
    .string()
    .trim()
    .min(5, "Rapor başlığı en az 5 karakter olmalıdır.")
    .max(120, "Rapor başlığı en fazla 120 karakter olabilir."),
  steps: z
    .string()
    .trim()
    .min(15, "Tekrar adımları en az 15 karakter olmalıdır.")
    .max(2000, "Tekrar adımları en fazla 2000 karakter olabilir."),
  suggestedSeverity: z.nativeEnum(Severity, {
    errorMap: () => ({ message: "Geçerli bir önem derecesi seçin." }),
  }),
});

export const approveReportSchema = z.object({
  reportId: z.string().min(1, "Rapor kimliği geçersiz."),
  finalSeverity: z.nativeEnum(Severity, {
    errorMap: () => ({ message: "Geçerli bir önem derecesi seçin." }),
  }),
});

export const rejectReportSchema = z.object({
  reportId: z.string().min(1, "Rapor kimliği geçersiz."),
  rejectionReason: z
    .string()
    .trim()
    .min(5, "Ret nedeni en az 5 karakter olmalıdır.")
    .max(300, "Ret nedeni en fazla 300 karakter olabilir."),
});

export const badgeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Rozet adı en az 2 karakter olmalıdır.")
    .max(50, "Rozet adı en fazla 50 karakter olabilir."),
  description: z
    .string()
    .trim()
    .min(5, "Rozet açıklaması en az 5 karakter olmalıdır.")
    .max(200, "Rozet açıklaması en fazla 200 karakter olabilir."),
  icon: z
    .string()
    .trim()
    .min(1, "Simge boş bırakılamaz.")
    .max(8, "Simge en fazla 8 karakter olabilir."),
  metric: z.nativeEnum(BadgeMetric, {
    errorMap: () => ({ message: "Geçerli bir rozet ölçütü seçin." }),
  }),
  target: z.coerce
    .number()
    .int("Hedef sayı tam sayı olmalıdır.")
    .min(1, "Hedef sayı en az 1 olmalıdır.")
    .max(10000, "Hedef sayı en fazla 10000 olabilir."),
});

export const updateBadgeSchema = badgeSchema.extend({
  id: z.string().min(1, "Rozet kimliği geçersiz."),
});

export const leaderboardRangeSchema = z.enum(["week", "all"]).default("week");
