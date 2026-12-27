import { Bug, ExternalLink, Gamepad2, PlusCircle } from "lucide-react";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GAME_GENRES } from "@/lib/validations";

interface GamesPageProps {
  searchParams: Promise<{ genre?: string }>;
}

export default async function GamesPage({ searchParams }: GamesPageProps) {
  const user = await requireUser();
  const params = await searchParams;
  const selectedGenre =
    params.genre && (GAME_GENRES as readonly string[]).includes(params.genre)
      ? params.genre
      : undefined;

  const games = await prisma.game.findMany({
    where: {
      isPublished: true,
      ...(selectedGenre ? { genre: selectedGenre } : {}),
    },
    include: {
      author: { select: { id: true, name: true } },
      _count: { select: { bugReports: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Oyun Arenası</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Bir oyun seç, oyna ve bulduğun hataları raporlayarak XP kazan.
          </p>
        </div>
        <Link
          href="/games/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <PlusCircle className="h-4 w-4" />
          Yeni Oyun Paylaş
        </Link>
      </div>

      {/* Türe göre filtre */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/games"
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            !selectedGenre
              ? "bg-indigo-600 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          Tümü
        </Link>
        {GAME_GENRES.map((genre) => (
          <Link
            key={genre}
            href={`/games?genre=${encodeURIComponent(genre)}`}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedGenre === genre
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {genre}
          </Link>
        ))}
      </div>

      {games.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <Gamepad2 className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 font-semibold text-slate-800 dark:text-slate-200">
            Bu türde henüz paylaşılmış oyun yok.
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            İlk oyunu sen paylaşarak +20 XP kazanabilirsin.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => {
            const isOwnGame = game.author.id === user.id;
            return (
              <article
                key={game.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                      {game.genre}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Bug className="h-3.5 w-3.5" />
                      {game._count.bugReports} rapor
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    <Link href={`/games/${game.id}`} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                      {game.title}
                    </Link>
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Geliştirici: {game.author.name} {isOwnGame ? "(Sen)" : ""}
                  </p>
                  <p className="mt-3 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">
                    {game.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <a
                    href={game.playUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
                  >
                    Oyunu Aç
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    href={`/games/${game.id}`}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
                  >
                    {isOwnGame ? "Detayı Gör" : "Test Et & Raporla"}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
