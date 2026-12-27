import Link from "next/link";
import { GameForm } from "@/components/game-form";
import { requireUser } from "@/lib/auth";

export default async function NewGamePage() {
  await requireUser();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/games"
          className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          ← Oyunlara Dön
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">Oyununu Paylaş</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Oyununu harici bağlantıyla (ör. itch.io) paylaş, arkadaşlarından detaylı hata raporları
          topla.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <GameForm />
      </div>
    </div>
  );
}
