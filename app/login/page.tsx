"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, ShieldCheck, ArrowRight, FlaskConical, BarChart3, Users, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
        window.location.href = "/admin/dashboard";
      } else if (role === "teacher") {
        window.location.href = "/teacher/dashboard";
      } else {
        setError("Sesi login belum terbentuk. Pastikan NEXTAUTH_URL dan NEXTAUTH_SECRET sudah diset di Vercel lalu Redeploy.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen w-full bg-[#f4f2ff] flex items-center justify-center p-4 sm:p-6 font-sans relative overflow-hidden">
      {/* Dekorasi Latar Halus */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#5b3fe0]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#ffd23f]/25 blur-3xl" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-[2.5rem] overflow-hidden bg-white border border-indigo-100 shadow-[0_24px_70px_rgba(42,26,74,0.14)] animate-claude-reveal">
        {/* PANEL KIRI: BRAND VIREXA */}
        <div className="lg:col-span-5 relative bg-gradient-to-br from-[#6546f0] via-[#5b3fe0] to-[#2a1a4a] text-white p-8 sm:p-10 flex flex-col justify-between overflow-hidden">
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-[#ffd23f]/20 blur-2xl" />

          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 shadow-md transition-transform hover:scale-105"
            >
              <img src="/images/virexa-logo.png" alt="VIREXA" className="h-7 w-auto object-contain" />
            </Link>

            <span className="mt-7 inline-block rounded-full bg-white/15 border border-white/25 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#ffd23f]">
              Portal Pengajar &amp; Peneliti
            </span>

            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight">
              Kelola Kelas &amp; Pantau Praktikum
            </h1>
            <p className="mt-3 text-sm text-white/80 leading-relaxed">
              Masuk untuk membuat kode kelas, menilai LKPD, memantau progres real-time, dan mengunduh rekap Excel 7 sheet.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            {[
              { icon: Users, teks: "Multi-kelas & kode akses otomatis per tahun ajaran" },
              { icon: FlaskConical, teks: "Rekap praktikum 3D, pH, lakmus & respons organ" },
              { icon: BarChart3, teks: "Statistik Pre-Test, Post-Test, N-Gain & Angket SUS" },
            ].map(({ icon: Icon, teks }) => (
              <div key={teks} className="flex items-center gap-3 rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-xs font-medium text-white/90">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#ffd23f] text-[#2a1a4a]">
                  <Icon className="h-4 w-4" />
                </span>
                <span>{teks}</span>
              </div>
            ))}
          </div>

          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-1.5 text-xs font-semibold text-white/75 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Beranda VIREXA</span>
          </Link>
        </div>

        {/* PANEL KANAN: FORM LOGIN */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-white text-[#2a1a4a]">
          <div className="max-w-md w-full mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#2a1a4a]">
              Masuk ke Portal
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
              Gunakan email terdaftar sebagai <strong>Guru IPA</strong> atau <strong>Super Admin</strong>.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#2a1a4a] mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-indigo-200 bg-indigo-50/40 px-4 py-3 text-sm font-medium text-[#2a1a4a] placeholder:text-slate-400 focus:border-[#5b3fe0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#5b3fe0]/15 transition-all"
                  placeholder="nama@sekolah.sch.id"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#2a1a4a]">Password</label>
                  <Link href="/forgot-password" className="text-xs font-bold text-[#5b3fe0] hover:underline">
                    Lupa password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-2xl border border-indigo-200 bg-indigo-50/40 pl-4 pr-11 py-3 text-sm font-medium text-[#2a1a4a] placeholder:text-slate-400 focus:border-[#5b3fe0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#5b3fe0]/15 transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#5b3fe0] transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#6546f0] to-[#5b3fe0] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.01] hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Masuk ke Dashboard</span>
              </button>
            </form>

            <div className="mt-7 pt-6 border-t border-indigo-100 space-y-3 text-center">
              <p className="text-xs text-slate-600">
                Guru IPA belum punya akun?{" "}
                <Link href="/register" className="font-extrabold text-[#5b3fe0] hover:underline">
                  Daftar Akun Guru
                </Link>
              </p>

              <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100 px-3.5 py-2.5 text-[11px] text-slate-600 flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#5b3fe0] shrink-0" />
                <span>Super Admin tidak membuka pendaftaran — login khusus akun pengelola.</span>
              </div>

              <Link
                href="/student/identity"
                className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-[#ffd23f] hover:bg-amber-300 text-[#2a1a4a] text-xs font-extrabold shadow-sm transition-transform hover:scale-[1.01] active:scale-[0.99]"
              >
                <span>Siswa SMP? Masuk pakai Kode Kelas &amp; NIS</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
