"use client";

import type { Severity } from "@prisma/client";
import { useActionState, useState } from "react";
import { approveBugReportAction, rejectBugReportAction } from "@/actions/reports";

interface ReviewActionsProps {
  reportId: string;
  suggestedSeverity: Severity;
}

export function ReviewActions({ reportId, suggestedSeverity }: ReviewActionsProps) {
  const [mode, setMode] = useState<"approve" | "reject">("approve");
  const [approveState, approveAction, isApproving] = useActionState(approveBugReportAction, null);
  const [rejectState, rejectAction, isRejecting] = useActionState(rejectBugReportAction, null);

  const feedbackError = mode === "approve" ? approveState?.error : rejectState?.error;
  const feedbackSuccess = mode === "approve" ? approveState?.success : rejectState?.success;

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
      <div className="mb-3 flex gap-2">
        <button
          type="button"
          onClick={() => setMode("approve")}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            mode === "approve"
              ? "bg-emerald-600 text-white"
              : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300"
          }`}
        >
          Onayla
        </button>
        <button
          type="button"
          onClick={() => setMode("reject")}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            mode === "reject"
              ? "bg-rose-600 text-white"
              : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300"
          }`}
        >
          Reddet
        </button>
      </div>

      {feedbackError && (
        <div className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
          {feedbackError}
        </div>
      )}

      {feedbackSuccess && (
        <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300">
          {feedbackSuccess}
        </div>
      )}

      {mode === "approve" ? (
        <form action={approveAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <input type="hidden" name="reportId" value={reportId} />
          <div className="flex-1">
            <label
              htmlFor={`severity-${reportId}`}
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Kesin Önem Derecesi
            </label>
            <select
              id={`severity-${reportId}`}
              name="finalSeverity"
              defaultValue={suggestedSeverity}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="LOW">Küçük (+20 XP)</option>
              <option value="MEDIUM">Orta (+40 XP)</option>
              <option value="CRITICAL">Kritik (+80 XP)</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={isApproving}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {isApproving ? "Onaylanıyor..." : "Raporu Onayla"}
          </button>
        </form>
      ) : (
        <form action={rejectAction} className="space-y-3">
          <input type="hidden" name="reportId" value={reportId} />
          <div>
            <label
              htmlFor={`reason-${reportId}`}
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Kısa Ret Nedeni
            </label>
            <input
              id={`reason-${reportId}`}
              name="rejectionReason"
              type="text"
              required
              minLength={5}
              maxLength={300}
              placeholder="Örn: Bu davranış tasarım gereğidir veya tekrar edilemedi."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <button
            type="submit"
            disabled={isRejecting}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
          >
            {isRejecting ? "Reddediliyor..." : "Raporu Reddet"}
          </button>
        </form>
      )}
    </div>
  );
}
