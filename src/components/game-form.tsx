"use client";

import { useActionState } from "react";
import { createGameAction } from "@/actions/games";
import { GAME_GENRES } from "@/lib/validations";

export function GameForm() {
  const [state, action, isPending] = useActionState(createGameAction, null);

  return (
    <form action={action} className="space-y-5">
      {state?.error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
          {state.error}
        </div>
      )}

      <div>
        <label
          htmlFor="title"
          className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Oyun Adı
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          minLength={2}
          maxLength={80}
          placeholder="Örn: Gölge Labirenti"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      <div>
        <label
          htmlFor="genre"
          className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Oyun Türü
        </label>
        <select
          id="genre"
          name="genre"
          required
          defaultValue={GAME_GENRES[0]}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          {GAME_GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {genre}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="playUrl"
          className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Oynama Bağlantısı (itch.io vb.)
        </label>
        <input
          id="playUrl"
          name="playUrl"
          type="url"
          required
          placeholder="https://kullanici.itch.io/oyun-adi"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Açıklama
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={4}
          minLength={15}
          maxLength={1000}
          placeholder="Oyunun mekaniklerini, hedefini ve özellikle test edilmesini istediğin bölümleri kısaca anlat..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      <div className="flex items-center justify-between gap-4 rounded-xl bg-indigo-50 px-4 py-3 text-xs text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200">
        <span>Oyun paylaştığında +20 XP kazanırsın. Günde en fazla 1 oyun paylaşılabilir.</span>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
      >
        {isPending ? "Paylaşılıyor..." : "Oyunu Paylaş (+20 XP)"}
      </button>
    </form>
  );
}
