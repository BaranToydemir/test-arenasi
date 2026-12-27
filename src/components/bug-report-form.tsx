"use client";

import { useActionState, useEffect, useRef } from "react";
import { createBugReportAction } from "@/actions/reports";

interface BugReportFormProps {
  gameId: string;
}

export function BugReportForm({ gameId }: BugReportFormProps) {
  const [state, action, isPending] = useActionState(createBugReportAction, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
    }
  }, [state?.success]);

  return (
    <form ref={formRef} action={action} className="space-y-4">
      <input type="hidden" name="gameId" value={gameId} />

      {state?.error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
          {state.error}
        </div>
      )}

      {state?.success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
          {state.success}
        </div>
      )}

      <div>
        <label
          htmlFor="report-title"
          className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Hata Başlığı
        </label>
        <input
          id="report-title"
          name="title"
          type="text"
          required
          minLength={5}
          maxLength={120}
          placeholder="Örn: 2. bölümde karakter platformdan düşüyor"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      <div>
        <label
          htmlFor="suggestedSeverity"
          className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Önerilen Önem Derecesi
        </label>
        <select
          id="suggestedSeverity"
          name="suggestedSeverity"
          defaultValue="MEDIUM"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          <option value="LOW">Küçük (onaylanırsa +20 XP)</option>
          <option value="MEDIUM">Orta (onaylanırsa +40 XP)</option>
          <option value="CRITICAL">Kritik (onaylanırsa +80 XP)</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="steps"
          className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Tekrar Adımları
        </label>
        <textarea
          id="steps"
          name="steps"
          required
          rows={4}
          minLength={15}
          maxLength={2000}
          placeholder={"1. Oyunu başlat ve 2. bölüme geç.\n2. Sol duvara doğru zıpla.\n3. Karakter harita dışına çıkıyor."}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Gönderim anında +10 XP (günün ilk raporuysa ek +5 XP). Günde en fazla 5 rapor, aynı oyuna
        en fazla 2 rapor gönderilebilir.
      </p>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
      >
        {isPending ? "Gönderiliyor..." : "Hata Raporu Gönder (+10 XP)"}
      </button>
    </form>
  );
}
