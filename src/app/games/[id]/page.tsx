import { Bug, CheckCircle2, Clock, ExternalLink, XCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BugReportForm } from "@/components/bug-report-form";
import { requireUser } from "@/lib/auth";
import { SEVERITY_LABELS } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";

interface GameDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function GameDetailPage({ params }: GameDetailPageProps) {
  const user = await requireUser();
  const { id } = await params;

  const game = await prisma.game.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true } },
      bugReports: {
        include: { reporter: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!game || (!game.isPublished && user.role !== "ADMIN" && game.authorId !== user.id)) {
    notFound();
  }

  const isOwnGame = game.authorId === user.id;

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/games"
          className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          ← Oyunlara Dön
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                {game.genre}
              </span>
              {!game.isPublished && (
                <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                  Yayından Kaldırıldı
                </span>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              {game.title}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Geliştirici: <strong className="text-slate-700 dark:text-slate-200">{game.author.name}</strong>
            </p>
          </div>

          <a
            href={game.playUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Oyunu Oyna
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>

        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {game.description}
        </p>
      </section>

      <div className="grid gap-8 lg:grid-cols-5">
        <section className="lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <Bug className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              Hata Raporu Yaz
            </h2>

            {!game.isPublished ? (
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Bu oyun yayından kaldırıldığı için yeni hata raporu kabul edilmiyor.
              </p>
            ) : isOwnGame ? (
              <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
                <p>Kendi oyununa hata raporu yazamazsın.</p>
                <Link
                  href="/reviews"
                  className="inline-flex rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-600 dark:bg-indigo-600"
                >
                  Gelen Raporları İncele →
                </Link>
              </div>
            ) : (
              <BugReportForm gameId={game.id} />
            )}
          </div>
        </section>

        <section className="space-y-4 lg:col-span-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Gönderilen Raporlar ({game.bugReports.length})
          </h2>

          {game.bugReports.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
              Bu oyun için henüz hata raporu gönderilmemiş. İlk hatayı sen bul!
            </div>
          ) : (
            <div className="space-y-4">
              {game.bugReports.map((report) => {
                const displaySeverity = report.finalSeverity ?? report.suggestedSeverity;
                return (
                  <article
                    key={report.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold text-slate-900 dark:text-white">{report.title}</h3>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {SEVERITY_LABELS[displaySeverity]}
                        </span>
                        {report.status === "APPROVED" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Onaylandı
                          </span>
                        )}
                        {report.status === "PENDING" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                            <Clock className="h-3.5 w-3.5" />
                            Bekliyor
                          </span>
                        )}
                        {report.status === "REJECTED" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                            <XCircle className="h-3.5 w-3.5" />
                            Reddedildi
                          </span>
                        )}
                      </div>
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

                    {report.status === "REJECTED" && report.rejectionReason && (
                      <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
                        <strong>Ret nedeni:</strong> {report.rejectionReason}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
