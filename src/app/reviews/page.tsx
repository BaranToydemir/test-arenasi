import { CheckCircle2, ClipboardCheck, Clock, XCircle } from "lucide-react";
import Link from "next/link";
import { ReviewActions } from "@/components/review-actions";
import { requireUser } from "@/lib/auth";
import { SEVERITY_LABELS } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";

export default async function ReviewsPage() {
  const user = await requireUser();

  const reports = await prisma.bugReport.findMany({
    where: {
      game: { authorId: user.id },
    },
    include: {
      game: { select: { id: true, title: true } },
      reporter: { select: { id: true, name: true } },
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  const pendingReports = reports.filter((r) => r.status === "PENDING");
  const finishedReports = reports.filter((r) => r.status !== "PENDING");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Gelen Rapor İncelemeleri</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Kendi oyunlarına gelen hata raporlarını incele. Onayladığında önem derecesini kesinleştir;
          günde ilk 5 incelemeden +5 XP kazanırsın.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
          <Clock className="h-5 w-5 text-amber-500" />
          İnceleme Bekleyenler ({pendingReports.length})
        </h2>

        {pendingReports.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            Şu an incelenmeyi bekleyen rapor yok.
          </div>
        ) : (
          <div className="space-y-4">
            {pendingReports.map((report) => (
              <article
                key={report.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Link
                      href={`/games/${report.game.id}`}
                      className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      {report.game.title}
                    </Link>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {report.title}
                    </h3>
                  </div>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    Önerilen: {SEVERITY_LABELS[report.suggestedSeverity]}
                  </span>
                </div>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Test eden: {report.reporter.name} ·{" "}
                  {new Intl.DateTimeFormat("tr-TR", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(report.createdAt)}
                </p>

                <p className="mt-3 whitespace-pre-line rounded-xl bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                  {report.steps}
                </p>

                <ReviewActions
                  reportId={report.id}
                  suggestedSeverity={report.suggestedSeverity}
                />
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
          <ClipboardCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          Sonuçlanan Raporlar ({finishedReports.length})
        </h2>

        {finishedReports.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Henüz sonuçlandırdığın bir rapor bulunmuyor.
          </p>
        ) : (
          <div className="space-y-3">
            {finishedReports.map((report) => (
              <article
                key={report.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {report.game.title} · {report.reporter.name}
                    </span>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{report.title}</h3>
                  </div>

                  {report.status === "APPROVED" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Onaylandı ({SEVERITY_LABELS[report.finalSeverity ?? report.suggestedSeverity]})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                      <XCircle className="h-3.5 w-3.5" />
                      Reddedildi
                    </span>
                  )}
                </div>

                {report.status === "REJECTED" && report.rejectionReason && (
                  <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
                    Ret nedeni: {report.rejectionReason}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
