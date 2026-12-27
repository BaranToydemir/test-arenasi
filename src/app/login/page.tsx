import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth-forms";
import { auth } from "@/lib/auth";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) {
    redirect("/games");
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tekrar Hoş Geldin</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Test Arenası hesabınla giriş yap.
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
