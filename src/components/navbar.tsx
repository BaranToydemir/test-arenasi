import {
  Award,
  ClipboardCheck,
  Gamepad2,
  LogOut,
  PlusCircle,
  Shield,
  Trophy,
  User,
} from "lucide-react";
import Link from "next/link";
import { logoutAction } from "@/actions/auth";
import { auth } from "@/lib/auth";
import { ThemeToggle } from "./theme-toggle";

export async function Navbar() {
  const session = await auth();
  const user = session?.user;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link
          href={user ? "/games" : "/"}
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 dark:text-white"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <Gamepad2 className="h-5 w-5" />
          </span>
          <span>Test Arenası</span>
        </Link>

        <div className="flex items-center gap-2 sm:order-3">
          <ThemeToggle />
          {user ? (
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Çıkış</span>
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Giriş
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-lg bg-indigo-600 px-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Kayıt Ol
              </Link>
            </div>
          )}
        </div>

        {user && (
          <nav
            aria-label="Ana gezinme"
            className="flex w-full items-center gap-1 overflow-x-auto pb-0.5 text-sm sm:order-2 sm:w-auto sm:pb-0"
          >
            <Link
              href="/games"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Gamepad2 className="h-4 w-4" />
              Oyunlar
            </Link>
            <Link
              href="/games/new"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <PlusCircle className="h-4 w-4" />
              Oyun Paylaş
            </Link>
            <Link
              href="/reviews"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ClipboardCheck className="h-4 w-4" />
              İncelemeler
            </Link>
            <Link
              href="/leaderboard"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Trophy className="h-4 w-4" />
              Liderlik
            </Link>
            <Link
              href="/profile"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <User className="h-4 w-4" />
              Profil
            </Link>
            {user.role === "ADMIN" && (
              <>
                <Link
                  href="/admin/badges"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-indigo-700 transition hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950/60"
                >
                  <Award className="h-4 w-4" />
                  Rozetler
                </Link>
                <Link
                  href="/admin/games"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-indigo-700 transition hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950/60"
                >
                  <Shield className="h-4 w-4" />
                  Yönetim
                </Link>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
