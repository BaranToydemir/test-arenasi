import { describe, expect, it } from "vitest";
import {
  calculateLevel,
  calculateStreak,
  getApprovalXp,
  getTurkeyDateKey,
  getTurkeyDayBounds,
  getTurkeyWeekStart,
} from "./rules";

describe("calculateLevel", () => {
  it("0 XP için Seviye 1 (Çaylak) döndürür", () => {
    const result = calculateLevel(0);
    expect(result.level).toBe(1);
    expect(result.name).toBe("Çaylak");
    expect(result.nextLevelXp).toBe(75);
    expect(result.remainingXp).toBe(75);
    expect(result.progressPercent).toBe(0);
    expect(result.isMaxLevel).toBe(false);
  });

  it("75 XP için Seviye 2 (Testçi) döndürür", () => {
    const result = calculateLevel(75);
    expect(result.level).toBe(2);
    expect(result.name).toBe("Testçi");
    expect(result.nextLevelXp).toBe(250);
    expect(result.remainingXp).toBe(175);
  });

  it("95 XP (demo senaryosu) için Seviye 2 ve doğru kalan XP hesaplar", () => {
    const result = calculateLevel(95);
    expect(result.level).toBe(2);
    expect(result.name).toBe("Testçi");
    expect(result.remainingXp).toBe(155);
  });

  it("250, 600 ve 1200 eşiklerini doğru tanır", () => {
    expect(calculateLevel(250).name).toBe("Hata Avcısı");
    expect(calculateLevel(600).name).toBe("Kıdemli Avcı");

    const max = calculateLevel(1200);
    expect(max.level).toBe(5);
    expect(max.name).toBe("Arena Ustası");
    expect(max.isMaxLevel).toBe(true);
    expect(max.progressPercent).toBe(100);
    expect(max.remainingXp).toBe(0);
  });

  it("negatif değerleri 0 olarak güvenli işler", () => {
    const result = calculateLevel(-50);
    expect(result.level).toBe(1);
    expect(result.currentXp).toBe(0);
  });
});

describe("getApprovalXp", () => {
  it("önem derecesine göre doğru XP ve neden döndürür", () => {
    expect(getApprovalXp("LOW")).toEqual({ amount: 20, reason: "REPORT_APPROVED_LOW" });
    expect(getApprovalXp("MEDIUM")).toEqual({ amount: 40, reason: "REPORT_APPROVED_MEDIUM" });
    expect(getApprovalXp("CRITICAL")).toEqual({ amount: 80, reason: "REPORT_APPROVED_CRITICAL" });
  });
});

describe("Türkiye saati (UTC+3) sınırları", () => {
  it("gece yarısını Türkiye saatine göre doğru gün anahtarına çevirir", () => {
    // 2026-12-23T21:30:00Z -> Türkiye'de 2026-12-24 00:30:00
    const date = new Date("2026-12-23T21:30:00.000Z");
    expect(getTurkeyDateKey(date)).toBe("2026-12-24");

    const bounds = getTurkeyDayBounds(date);
    expect(bounds.start.toISOString()).toBe("2026-12-23T21:00:00.000Z");
    expect(bounds.end.toISOString()).toBe("2026-12-24T21:00:00.000Z");
  });

  it("haftalık tablo başlangıcını Pazartesi 00:00 Türkiye saati olarak hesaplar", () => {
    // 2026-12-23 Çarşamba -> Pazartesi 2026-12-21 00:00 TR = 2026-12-20T21:00:00Z
    const wednesday = new Date("2026-12-23T12:00:00.000Z");
    expect(getTurkeyWeekStart(wednesday).toISOString()).toBe("2026-12-20T21:00:00.000Z");
  });
});

describe("calculateStreak", () => {
  const now = new Date("2026-12-23T15:00:00.000Z"); // 23 Aralık 18:00 TR

  it("rapor yoksa 0 döndürür", () => {
    expect(calculateStreak([], now)).toBe(0);
  });

  it("3 gün üst üste rapor varsa 3 döndürür", () => {
    const dates = [
      new Date("2026-12-23T10:00:00.000Z"),
      new Date("2026-12-23T12:00:00.000Z"), // aynı gün ikinci rapor
      new Date("2026-12-22T09:00:00.000Z"),
      new Date("2026-12-21T18:00:00.000Z"),
    ];
    expect(calculateStreak(dates, now)).toBe(3);
  });

  it("bugün henüz rapor yoksa ama dün varsa aktif seriyi korur", () => {
    const dates = [
      new Date("2026-12-22T10:00:00.000Z"),
      new Date("2026-12-21T10:00:00.000Z"),
    ];
    expect(calculateStreak(dates, now)).toBe(2);
  });

  it("bir gün boş geçildiğinde seriyi sıfırlar", () => {
    const dates = [
      new Date("2026-12-21T10:00:00.000Z"),
      new Date("2026-12-20T10:00:00.000Z"),
    ];
    expect(calculateStreak(dates, now)).toBe(0);
  });
});
