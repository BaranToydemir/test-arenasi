import { Award, Bug, Flame, Gamepad2, ShieldCheck, Trophy } from "lucide-react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { LEVELS } from "@/lib/gamification";

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 px-6 py-12 text-white shadow-lg sm:px-12 sm:py-16 dark:border-slate-800">
        <div className="max-w-2xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
            <Gamepad2 className="h-3.5 w-3.5" />
            Oyun Tasarımı Öğrencileri İçin Test Platformu
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Oyna, Hataları Yakala, Arenada Zirveye Çık.
          </h1>
          <p className="text-base text-indigo-100 sm:text-lg">
            Arkadaşlarının oyun prototiplerini test et, tekrar edilebilir hata raporları yaz, oyun
            sahiplerinin onayıyla XP kazan, rozetleri topla ve haftalık liderlik tablosunda yerini
            al.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            {session?.user ? (
              <>
                <Link
                  href="/games"
                  className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
                >
                  Oyunları Keşfet
                </Link>
                <Link
                  href="/games/new"
                  className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  Oyununu Paylaş (+20 XP)
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
                >
                  Hemen Kayıt Ol
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  Giriş Yap
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
            <Bug className="h-5 w-5" />
          </div>
          <h2 className="font-bold text-slate-900 dark:text-white">Hata Raporla</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Her rapor +10 XP, günün ilk raporu ek +5 XP kazandırır. Kritik hata onaylandığında +80
            XP alırsın.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
            <Award className="h-5 w-5" />
          </div>
          <h2 className="font-bold text-slate-900 dark:text-white">Rozetleri Aç</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            İlk Av, Kritik Vuruş, Keskin Göz, Kâşif, Ateşli Seri ve Adil Hakem rozetleri otomatik
            olarak açılır.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
            <Flame className="h-5 w-5" />
          </div>
          <h2 className="font-bold text-slate-900 dark:text-white">Günlük Seri Kur</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Üst üste günlerde hata raporu göndererek serini koru ve düzenli test alışkanlığı kazan.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-400">
            <Trophy className="h-5 w-5" />
          </div>
          <h2 className="font-bold text-slate-900 dark:text-white">Liderlik Yarışı</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Haftalık ve tüm zamanlar sıralamalarında arkadaşlarınla yarış, Arena Ustası ol.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">5 Seviyeli İlerleme</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-5">
          {LEVELS.map((lvl) => (
            <div
              key={lvl.level}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-center dark:border-slate-800 dark:bg-slate-800/50"
            >
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                Seviye {lvl.level}
              </span>
              <p className="mt-0.5 font-bold text-slate-900 dark:text-white">{lvl.name}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{lvl.minXp}+ XP</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
