"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, GraduationCap, ShieldAlert, ArrowRight, ArrowLeft, CheckCircle2, Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    school: "SMP Negeri 8 Banda Aceh",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, role: "teacher" }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Terjadi kesalahan saat mendaftar.");
        setLoading(false);
        return;
      }

      setSuccess(data.message);
      setTimeout(() => router.push("/login"), 2200);
    } catch {
      setError("Gangguan koneksi ke server. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen w-full bg-[#f4f2ff] flex items-center justify-center p-4 sm:p-6 font-sans relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#5b3fe0]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#ffd23f]/25 blur-3xl" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-[2.5rem] overflow-hidden bg-white border border-indigo-100 shadow-[0_24px_70px_rgba(42,26,74,0.14)] animate-claude-reveal">
        {/* PANEL KIRI: INFO GURU */}
        <div className="lg:col-span-5 relative bg-gradient-to-br from-[#6546f0] via-[#5b3fe0] to-[#2a1a4a] text-white p-8 sm:p-10 flex flex-col justify-between overflow-hidden">
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-emerald-400/20 blur-2xl" />

          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 shadow-md transition-transform hover:scale-105"
            >
              <img src="/images/virexa-logo.png" alt="VIREXA" className="h-7 w-auto object-contain" />
            </Link>

            <span className="mt-7 inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#ffd23f]">
              <GraduationCap className="w-3.5 h-3.5" />
              Pendaftaran Khusus Guru IPA
            </span>

            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight">
              Buat Akun Guru VIREXA
            </h1>
            <p className="mt-3 text-sm text-white/80 leading-relaxed">
              Kelola banyak kelas lintas tahun ajaran, bagikan kode akses kelas ke siswa, nilai LKPD, dan unduh rekap hasil belajar.
            </p>
          </div>

          <div className="mt-8 space-y-2.5 text-xs text-white/90">
            {[
              "Satu akun guru bisa mengelola banyak kelas (mis. 9A, 9B, 9C)",
              "Nama guru otomatis tercantum pada paraf PDF laporan praktikum siswa",
              "Ekspor otomatis 7 sheet Excel untuk evaluasi & dokumentasi",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5 rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#ffd23f] shrink-0 mt-0.5" />
                <span>{item}</span>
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

        {/* PANEL KANAN: FORM REGISTER */}
        <div className="lg:col-span-7 p-8 sm:p-11 flex flex-col justify-center bg-white text-[#2a1a4a]">
          <div className="max-w-md w-full mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#2a1a4a]">
              Daftar Guru IPA
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
              Lengkapi biodata singkat di bawah ini untuk mengajukan akun guru.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#2a1a4a] mb-1.5">
                  Nama Lengkap &amp; Gelar *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  className="w-full rounded-2xl border border-indigo-200 bg-indigo-50/40 px-4 py-3 text-sm font-medium text-[#2a1a4a] placeholder:text-slate-400 focus:border-[#5b3fe0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#5b3fe0]/15 transition-all"
                  placeholder="Contoh: Ratna Sari, S.Pd."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2a1a4a] mb-1.5">
                  Email Sekolah / Pribadi *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  className="w-full rounded-2xl border border-indigo-200 bg-indigo-50/40 px-4 py-3 text-sm font-medium text-[#2a1a4a] placeholder:text-slate-400 focus:border-[#5b3fe0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#5b3fe0]/15 transition-all"
                  placeholder="guru@sekolah.sch.id"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#2a1a4a] mb-1.5">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={form.password}
                      onChange={(e) => update("password", e.target.value)}
                      className="w-full rounded-2xl border border-indigo-200 bg-indigo-50/40 pl-4 pr-11 py-3 text-sm font-medium text-[#2a1a4a] placeholder:text-slate-400 focus:border-[#5b3fe0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#5b3fe0]/15 transition-all"
                      placeholder="Minimal 6 karakter"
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

                <div>
                  <label className="block text-xs font-bold text-[#2a1a4a] mb-1.5">
                    Asal Sekolah
                  </label>
                  <input
                    value={form.school}
                    onChange={(e) => update("school", e.target.value)}
                    className="w-full rounded-2xl border border-indigo-200 bg-indigo-50/40 px-4 py-3 text-sm font-medium text-[#2a1a4a] placeholder:text-slate-400 focus:border-[#5b3fe0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#5b3fe0]/15 transition-all"
                    placeholder="SMP Negeri 8 Banda Aceh"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-[11px] text-amber-900 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Akun guru baru perlu disetujui oleh <strong>Super Admin</strong> terlebih dahulu. Akun Super Admin tidak membuka pendaftaran publik.
                </span>
              </div>

              {error && (
                <p className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700">
                  {error}
                </p>
              )}
              {success && (
                <p className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-700">
                  {success}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#6546f0] to-[#5b3fe0] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.01] hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Daftar sebagai Guru IPA</span>
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-indigo-100 space-y-2.5 text-center text-xs text-slate-600">
              <p>
                Sudah punya akun Guru / Super Admin?{" "}
                <Link href="/login" className="font-extrabold text-[#5b3fe0] hover:underline">
                  Masuk di sini
                </Link>
              </p>
              <p>
                <Link
                  href="/student/identity"
                  className="inline-flex items-center gap-1.5 font-extrabold text-[#2a1a4a] hover:text-[#5b3fe0] transition-colors"
                >
                  <span>Siswa SMP? Masuk langsung pakai Kode Kelas &amp; NIS</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
