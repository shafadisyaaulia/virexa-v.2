"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, ShieldCheck, ArrowRight } from "lucide-react";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (!result || result.error) {
      setLoading(false);
      setError(result?.error || "Email atau password tidak sesuai.");
      return;
    }

    try {
      const sessionRes = await fetch("/api/auth/session", { cache: "no-store" });
      const session = await sessionRes.json();
      const role = session?.user?.role;

      if (role === "admin") {
        router.push("/admin/dashboard");
      } else if (role === "teacher") {
        router.push("/teacher/dashboard");
      } else {
        router.push("/student/identity");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F7FB] px-6 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm border border-slate-200/80 animate-claude-reveal">
        <Link href="/" className="flex items-center justify-center">
          <img
            src="/images/virexa-logo.png"
            alt="VIREXA Logo"
            className="h-12 w-auto object-contain"
          />
        </Link>

        <h1 className="mt-5 text-center font-display text-2xl font-bold text-slate-900">
          Portal Guru &amp; Super Admin
        </h1>
        <p className="mt-1 text-center text-xs text-slate-500">
          Masuk dengan email terdaftar untuk memantau kelas, LKPD, dan data penelitian.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
              placeholder="nama@sekolah.sch.id"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">Password</label>
              <Link href="/forgot-password" className="text-xs font-semibold text-[#1D4ED8] hover:underline">
                Lupa password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-60 shadow-sm"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Masuk ke Dashboard</span>
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 space-y-3 text-center">
          <p className="text-xs text-slate-500">
            Guru IPA belum punya akun?{" "}
            <Link href="/register" className="font-bold text-[#1D4ED8] hover:underline">
              Daftar Akun Guru
            </Link>
          </p>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Super Admin tidak membuka pendaftaran — login khusus akun pengelola.</span>
          </div>

          <Link
            href="/student/identity"
            className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-colors"
          >
            <span>Siswa? Masuk dengan Kode Kelas &amp; NIS</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </main>
  );
}
