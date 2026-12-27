import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Test Arenası — Oyunlaştırılmış Oyun Test Platformu",
  description:
    "Oyun tasarımı öğrencilerinin birbirinin oyunlarını test edip hata raporu yazarak XP, seviye ve rozet kazandığı platform.",
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('test-arenasi-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
          {children}
        </main>
        <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Test Arenası · Oyun Tasarımı Öğrencileri İçin Oyunlaştırılmış Hata Raporlama Platformu
        </footer>
      </body>
    </html>
  );
}
