import {
  BadgeMetric,
  PrismaClient,
  ReportStatus,
  Role,
  Severity,
  XpReason,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function daysAgo(days: number, hoursOffset = 0): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(date.getHours() - hoursOffset);
  return date;
}

async function main() {
  console.log("Seed işlemi başlıyor...");

  // Mevcut verileri temizle (idempotent seed için)
  await prisma.userBadge.deleteMany();
  await prisma.xpLog.deleteMany();
  await prisma.bugReport.deleteMany();
  await prisma.game.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.user.deleteMany();

  const adminPasswordHash = await bcrypt.hash("Admin123!", 10);
  const playerPasswordHash = await bcrypt.hash("Oyuncu123!", 10);

  // 1 Yönetici + 5 Oyuncu
  const admin = await prisma.user.create({
    data: {
      name: "Yönetici Hesabı",
      email: "admin@testarenasi.dev",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      createdAt: daysAgo(14),
    },
  });

  const [baran, kaan, zeynep, mert, elif] = await Promise.all([
    prisma.user.create({
      data: {
        name: "İbrahim Baran Toydemir",
        email: "baran@testarenasi.dev",
        passwordHash: playerPasswordHash,
        role: Role.PLAYER,
        createdAt: daysAgo(12),
      },
    }),
    prisma.user.create({
      data: {
        name: "Hasan Kaan Arslan",
        email: "kaan@testarenasi.dev",
        passwordHash: playerPasswordHash,
        role: Role.PLAYER,
        createdAt: daysAgo(11),
      },
    }),
    prisma.user.create({
      data: {
        name: "Zeynep Kaya",
        email: "zeynep@testarenasi.dev",
        passwordHash: playerPasswordHash,
        role: Role.PLAYER,
        createdAt: daysAgo(10),
      },
    }),
    prisma.user.create({
      data: {
        name: "Mert Demir",
        email: "mert@testarenasi.dev",
        passwordHash: playerPasswordHash,
        role: Role.PLAYER,
        createdAt: daysAgo(9),
      },
    }),
    prisma.user.create({
      data: {
        name: "Elif Yılmaz",
        email: "elif@testarenasi.dev",
        passwordHash: playerPasswordHash,
        role: Role.PLAYER,
        createdAt: daysAgo(8),
      },
    }),
  ]);

  // 7 Başlangıç Rozeti
  const badgeDefinitions = [
    {
      name: "İlk Av",
      description: "İlk hata raporunu göndererek arenaya adım attın.",
      icon: "🎯",
      metric: BadgeMetric.REPORTS_SUBMITTED,
      target: 1,
    },
    {
      name: "Arena Kurucusu",
      description: "İlk oyununu test edilmek üzere paylaştın.",
      icon: "🎮",
      metric: BadgeMetric.GAMES_PUBLISHED,
      target: 1,
    },
    {
      name: "Kritik Vuruş",
      description: "En az bir kritik hata raporun oyun sahibi tarafından onaylandı.",
      icon: "💥",
      metric: BadgeMetric.CRITICAL_REPORTS_APPROVED,
      target: 1,
    },
    {
      name: "Keskin Göz",
      description: "5 hata raporun oyun sahipleri tarafından onaylandı.",
      icon: "🦅",
      metric: BadgeMetric.REPORTS_APPROVED,
      target: 5,
    },
    {
      name: "Kâşif",
      description: "5 farklı oyun için hata raporu yazdın.",
      icon: "🧭",
      metric: BadgeMetric.DISTINCT_GAMES_REPORTED,
      target: 5,
    },
    {
      name: "Ateşli Seri",
      description: "3 gün üst üste hata raporu gönderdin.",
      icon: "🔥",
      metric: BadgeMetric.STREAK_DAYS,
      target: 3,
    },
    {
      name: "Adil Hakem",
      description: "Oyunlarına gelen 10 hata raporunu inceledin.",
      icon: "⚖️",
      metric: BadgeMetric.REPORTS_REVIEWED,
      target: 10,
    },
  ];

  const badges = await Promise.all(
    badgeDefinitions.map((badge) => prisma.badge.create({ data: badge }))
  );
  const badgeByName = new Map(badges.map((b) => [b.name, b]));

  // 6 Oyun
  const gamesData = [
    {
      title: "Gölge Labirenti",
      genre: "Bulmaca",
      description:
        "Işık ve gölge mekaniklerini kullanarak 20 farklı odadan kaçış aradığınız 2D üstten görünümlü bulmaca oyunu.",
      playUrl: "https://itch.io/games/tag-puzzle",
      authorId: baran.id,
      createdAt: daysAgo(10),
    },
    {
      title: "Piksel Şövalye",
      genre: "Platform",
      description:
        "Klasik 16-bit esintili, hızlı tempolu zıplama ve kılıç dövüşü mekaniklerine sahip aksiyon platform prototipi.",
      playUrl: "https://itch.io/games/tag-platformer",
      authorId: kaan.id,
      createdAt: daysAgo(9),
    },
    {
      title: "Yörünge Savunması",
      genre: "Strateji",
      description:
        "Gezegen yörüngesine savunma kuleleri yerleştirerek asteroit dalgalarını durdurmaya çalıştığınız kule savunma oyunu.",
      playUrl: "https://itch.io/games/tag-strategy",
      authorId: zeynep.id,
      createdAt: daysAgo(8),
    },
    {
      title: "Neon Drift 2099",
      genre: "Yarış",
      description:
        "Siberpunk şehir pistlerinde zaman yarışına dayalı, drift mekaniği odaklı arcade araba yarışı.",
      playUrl: "https://itch.io/games/tag-racing",
      authorId: mert.id,
      createdAt: daysAgo(7),
    },
    {
      title: "Zindan Kartları",
      genre: "RPG",
      description:
        "Sıra tabanlı deste kurma ve zindan keşfi mekaniklerini birleştiren roguelike kart oyunu demosu.",
      playUrl: "https://itch.io/games/tag-rpg",
      authorId: elif.id,
      createdAt: daysAgo(6),
    },
    {
      title: "Kayıp Sinyal",
      genre: "Macera",
      description:
        "Terk edilmiş bir araştırma istasyonunda radyo frekanslarını çözerek hikâyeyi ortaya çıkardığınız kısa macera oyunu.",
      playUrl: "https://itch.io/games/tag-adventure",
      authorId: baran.id,
      createdAt: daysAgo(4),
    },
  ];

  const games = [];
  for (const gameData of gamesData) {
    const game = await prisma.game.create({ data: gameData });
    games.push(game);
    await prisma.xpLog.create({
      data: {
        userId: game.authorId,
        amount: 20,
        reason: XpReason.GAME_PUBLISHED,
        sourceId: game.id,
        seen: true,
        createdAt: game.createdAt,
      },
    });
  }

  const [golge, piksel, yorunge, neon, zindan, sinyal] = games;

  // 15 Hata Raporu (onaylı, reddedilmiş ve bekleyen karışık)
  const reportsData = [
    {
      title: "3. odada ışık kırılması duvardan geçiyor",
      steps: "1. 3. odaya gir.\n2. Aynayı 45 derece kuzeydoğuya çevir.\n3. Işının kapalı kapının arkasındaki sensörü tetiklediğini gör.",
      suggestedSeverity: Severity.CRITICAL,
      finalSeverity: Severity.CRITICAL,
      status: ReportStatus.APPROVED,
      gameId: golge.id,
      reporterId: kaan.id,
      reviewerId: baran.id,
      createdAt: daysAgo(2, 4),
      reviewedAt: daysAgo(2, 2),
      isDailyFirst: true,
    },
    {
      title: "Duraklatma menüsünde ses ayarı kayboluyor",
      steps: "1. Oyundayken ESC tuşuna bas.\n2. Ayarlar sekmesine tıkla.\n3. Geri dön ve tekrar ESC bas; müzik sürgüsü görünmüyor.",
      suggestedSeverity: Severity.MEDIUM,
      finalSeverity: Severity.MEDIUM,
      status: ReportStatus.APPROVED,
      gameId: piksel.id,
      reporterId: baran.id,
      reviewerId: kaan.id,
      createdAt: daysAgo(2, 5),
      reviewedAt: daysAgo(2, 3),
      isDailyFirst: true,
    },
    {
      title: "Kule satıldığında altın iadesi iki kez ekleniyor",
      steps: "1. Lazer kulesi yerleştir.\n2. Sat düğmesine art arda hızlıca iki kez tıkla.\n3. Bakiyenin iki kat arttığını gözlemle.",
      suggestedSeverity: Severity.CRITICAL,
      finalSeverity: Severity.CRITICAL,
      status: ReportStatus.APPROVED,
      gameId: yorunge.id,
      reporterId: baran.id,
      reviewerId: zeynep.id,
      createdAt: daysAgo(1, 6),
      reviewedAt: daysAgo(1, 4),
      isDailyFirst: true,
    },
    {
      title: "Bitiş çizgisinde kamera titremesi",
      steps: "1. 2. pistte nitro kullanarak bitiş çizgisinden geç.\n2. Kamera araçtan kopup birkaç kare titriyor.",
      suggestedSeverity: Severity.LOW,
      finalSeverity: Severity.LOW,
      status: ReportStatus.APPROVED,
      gameId: neon.id,
      reporterId: baran.id,
      reviewerId: mert.id,
      createdAt: daysAgo(1, 3),
      reviewedAt: daysAgo(1, 1),
      isDailyFirst: false,
    },
    {
      title: "Deste karıştırılırken kart görseli ters dönüyor",
      steps: "1. Son kartı oyna.\n2. Yeni tur başlarken mezarlık desteye karıştığında kalkan kartı ters çiziliyor.",
      suggestedSeverity: Severity.LOW,
      finalSeverity: Severity.LOW,
      status: ReportStatus.APPROVED,
      gameId: zindan.id,
      reporterId: baran.id,
      reviewerId: elif.id,
      createdAt: daysAgo(0, 5),
      reviewedAt: daysAgo(0, 3),
      isDailyFirst: true,
    },
    {
      title: "Zıplama sırasında duvara yapışma",
      steps: "1. 2. bölümdeki dikey platforma sağdan zıpla.\n2. Yön tuşunu basılı tutunca karakter havada asılı kalıyor.",
      suggestedSeverity: Severity.MEDIUM,
      finalSeverity: Severity.MEDIUM,
      status: ReportStatus.APPROVED,
      gameId: piksel.id,
      reporterId: zeynep.id,
      reviewerId: kaan.id,
      createdAt: daysAgo(3, 2),
      reviewedAt: daysAgo(3, 1),
      isDailyFirst: true,
    },
    {
      title: "Radyo frekansı 108.5 MHz üzerinde donuyor",
      steps: "1. Kontrol odasına geç.\n2. Frekans düğmesini en sağa çek.\n3. Arayüz tepki vermeyi bırakıyor.",
      suggestedSeverity: Severity.CRITICAL,
      finalSeverity: Severity.CRITICAL,
      status: ReportStatus.APPROVED,
      gameId: sinyal.id,
      reporterId: zeynep.id,
      reviewerId: baran.id,
      createdAt: daysAgo(1, 7),
      reviewedAt: daysAgo(1, 5),
      isDailyFirst: true,
    },
    {
      title: "Skor tablosu Türkçe karakterleri bozuk gösteriyor",
      steps: "1. Oyunu bitir ve isim alanına 'Şahin' yaz.\n2. 'Ş' harfi kare kutu olarak görünüyor.",
      suggestedSeverity: Severity.LOW,
      finalSeverity: Severity.LOW,
      status: ReportStatus.APPROVED,
      gameId: neon.id,
      reporterId: kaan.id,
      reviewerId: mert.id,
      createdAt: daysAgo(1, 8),
      reviewedAt: daysAgo(1, 6),
      isDailyFirst: true,
    },
    {
      title: "Boss savaşında can barı ekran dışına taşıyor",
      steps: "1. 1280x720 çözünürlükte 1. bölüm sonuna ulaş.\n2. Boss can barının sağ ucu kesiliyor.",
      suggestedSeverity: Severity.MEDIUM,
      finalSeverity: Severity.MEDIUM,
      status: ReportStatus.APPROVED,
      gameId: zindan.id,
      reporterId: kaan.id,
      reviewerId: elif.id,
      createdAt: daysAgo(0, 6),
      reviewedAt: daysAgo(0, 4),
      isDailyFirst: true,
    },
    {
      title: "Dalga 5 başladığında ses efekti çalmıyor",
      steps: "1. 4. dalgayı temizle.\n2. 5. dalga alarmı sessiz başlıyor.",
      suggestedSeverity: Severity.LOW,
      finalSeverity: Severity.LOW,
      status: ReportStatus.APPROVED,
      gameId: yorunge.id,
      reporterId: mert.id,
      reviewerId: zeynep.id,
      createdAt: daysAgo(2, 6),
      reviewedAt: daysAgo(2, 4),
      isDailyFirst: true,
    },
    {
      title: "Karakter çok hızlı koşuyor gibi geldi",
      steps: "1. Oyunu aç ve yürü.\n2. Bence biraz hızlı.",
      suggestedSeverity: Severity.LOW,
      finalSeverity: null,
      status: ReportStatus.REJECTED,
      rejectionReason: "Bu bir hata değil, bilinçli hız tasarımıdır.",
      gameId: piksel.id,
      reporterId: mert.id,
      reviewerId: kaan.id,
      createdAt: daysAgo(2, 2),
      reviewedAt: daysAgo(2, 1),
      isDailyFirst: false,
    },
    {
      title: "Harita kenarında çarpışma kutusu eksik",
      steps: "1. Başlangıç noktasından sola doğru yürü.\n2. Karakter görünmez duvar olmadan haritadan düşüyor.",
      suggestedSeverity: Severity.CRITICAL,
      finalSeverity: Severity.MEDIUM,
      status: ReportStatus.APPROVED,
      gameId: golge.id,
      reporterId: elif.id,
      reviewerId: baran.id,
      createdAt: daysAgo(1, 9),
      reviewedAt: daysAgo(1, 7),
      isDailyFirst: true,
    },
    {
      title: "Kayıtlı oyun yüklenirken envanter boş geliyor",
      steps: "1. İlk sandıktan anahtarı al.\n2. Kaydet ve ana menüye dön.\n3. Devam Et dediğinde anahtar silinmiş oluyor.",
      suggestedSeverity: Severity.CRITICAL,
      finalSeverity: null,
      status: ReportStatus.PENDING,
      gameId: sinyal.id,
      reporterId: mert.id,
      reviewerId: null,
      createdAt: daysAgo(0, 4),
      reviewedAt: null,
      isDailyFirst: true,
    },
    {
      title: "Geri vitese geçince fren ışıkları yanmıyor",
      steps: "1. Pistte dur ve S tuşuna bas.\n2. Arka stop lambaları sönük kalıyor.",
      suggestedSeverity: Severity.LOW,
      finalSeverity: null,
      status: ReportStatus.PENDING,
      gameId: neon.id,
      reporterId: elif.id,
      reviewerId: null,
      createdAt: daysAgo(0, 3),
      reviewedAt: null,
      isDailyFirst: true,
    },
    {
      title: "Kalkan kartı zehir hasarını engellemiyor",
      steps: "1. 5 kalkan veren kartı oyna.\n2. Tur sonunda zehir hasarı kalkanı atlayıp doğrudan can götürüyor.",
      suggestedSeverity: Severity.MEDIUM,
      finalSeverity: null,
      status: ReportStatus.PENDING,
      gameId: zindan.id,
      reporterId: zeynep.id,
      reviewerId: null,
      createdAt: daysAgo(0, 2),
      reviewedAt: null,
      isDailyFirst: true,
    },
  ];

  for (const r of reportsData) {
    const report = await prisma.bugReport.create({
      data: {
        title: r.title,
        steps: r.steps,
        suggestedSeverity: r.suggestedSeverity,
        finalSeverity: r.finalSeverity,
        status: r.status,
        rejectionReason: r.rejectionReason ?? null,
        gameId: r.gameId,
        reporterId: r.reporterId,
        reviewerId: r.reviewerId,
        createdAt: r.createdAt,
        reviewedAt: r.reviewedAt,
      },
    });

    // Rapor gönderme XP'si
    await prisma.xpLog.create({
      data: {
        userId: report.reporterId,
        amount: 10,
        reason: XpReason.REPORT_SUBMITTED,
        sourceId: report.id,
        seen: true,
        createdAt: report.createdAt,
      },
    });

    if (r.isDailyFirst) {
      await prisma.xpLog.create({
        data: {
          userId: report.reporterId,
          amount: 5,
          reason: XpReason.DAILY_FIRST_REPORT,
          sourceId: report.id,
          seen: true,
          createdAt: report.createdAt,
        },
      });
    }

    if (report.status === ReportStatus.APPROVED && report.finalSeverity && report.reviewedAt) {
      const approvalMap: Record<Severity, { amount: number; reason: XpReason }> = {
        LOW: { amount: 20, reason: XpReason.REPORT_APPROVED_LOW },
        MEDIUM: { amount: 40, reason: XpReason.REPORT_APPROVED_MEDIUM },
        CRITICAL: { amount: 80, reason: XpReason.REPORT_APPROVED_CRITICAL },
      };
      const reward = approvalMap[report.finalSeverity];

      await prisma.xpLog.create({
        data: {
          userId: report.reporterId,
          amount: reward.amount,
          reason: reward.reason,
          sourceId: report.id,
          seen: true,
          createdAt: report.reviewedAt,
        },
      });
    }

    if (report.reviewerId && report.reviewedAt) {
      await prisma.xpLog.create({
        data: {
          userId: report.reviewerId,
          amount: 5,
          reason: XpReason.REPORT_REVIEWED,
          sourceId: report.id,
          seen: true,
          createdAt: report.reviewedAt,
        },
      });
    }
  }

  // Hak edilen rozetleri bağla
  const initialUserBadges: Array<{ userId: string; badgeName: string }> = [
    { userId: baran.id, badgeName: "İlk Av" },
    { userId: baran.id, badgeName: "Arena Kurucusu" },
    { userId: baran.id, badgeName: "Kritik Vuruş" },
    { userId: baran.id, badgeName: "Ateşli Seri" },
    { userId: kaan.id, badgeName: "İlk Av" },
    { userId: kaan.id, badgeName: "Arena Kurucusu" },
    { userId: kaan.id, badgeName: "Kritik Vuruş" },
    { userId: kaan.id, badgeName: "Ateşli Seri" },
    { userId: zeynep.id, badgeName: "İlk Av" },
    { userId: zeynep.id, badgeName: "Arena Kurucusu" },
    { userId: zeynep.id, badgeName: "Kritik Vuruş" },
    { userId: mert.id, badgeName: "İlk Av" },
    { userId: mert.id, badgeName: "Arena Kurucusu" },
    { userId: elif.id, badgeName: "İlk Av" },
    { userId: elif.id, badgeName: "Arena Kurucusu" },
  ];

  for (const ub of initialUserBadges) {
    const badge = badgeByName.get(ub.badgeName);
    if (badge) {
      await prisma.userBadge.create({
        data: {
          userId: ub.userId,
          badgeId: badge.id,
          seen: true,
        },
      });
    }
  }

  console.log(
    `Seed tamamlandı: 1 yönetici (${admin.email}), 5 oyuncu, ${games.length} oyun, ${reportsData.length} rapor, ${badges.length} rozet.`
  );
}

main()
  .catch((error) => {
    console.error("Seed hatası:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
