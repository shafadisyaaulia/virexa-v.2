"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, GraduationCap, ShieldAlert, ArrowRight } from "lucide-react";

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
    <main className="flex min-h-screen items-center justify-center bg-[#F4F7FB] px-6 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm border border-slate-200/80 animate-claude-reveal">
        <Link href="/" className="flex items-center justify-center">
          <img
            src="/images/virexa-logo.png"
            alt="VIREXA Logo"
            className="h-11 w-auto object-contain"
          />
        </Link>

        <div className="mt-5 flex justify-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1D4ED8] text-xs font-bold">
            <GraduationCap className="w-3.5 h-3.5" />
            Pendaftaran Khusus Guru IPA
          </span>
        </div>

        <h1 className="mt-3 text-center font-display text-2xl font-bold text-slate-900">
          Daftar Akun Guru VIREXA
        </h1>
        <p className="mt-1 text-center text-xs text-slate-500">
          Kelola banyak kelas, buat kode akses siswa, dan pantau hasil praktikum.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama Lengkap &amp; Gelar *
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
              placeholder="Contoh: Ratna Sari, S.Pd."
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Email Sekolah / Pribadi *
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
              placeholder="guru@sekolah.sch.id"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password *
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
              placeholder="Minimal 6 karakter"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Asal Sekolah
            </label>
            <input
              value={form.school}
              onChange={(e) => update("school", e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
              placeholder="SMP Negeri 8 Banda Aceh"
            />
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-[11px] text-amber-800 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>
              Akun guru baru perlu disetujui oleh <strong>Super Admin</strong> terlebih dahulu. Akun Super Admin tidak membuka pendaftaran publik.
            </span>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700">
              {error}
            </p>
          )}
          {success && (
            <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-semibold text-emerald-700">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-60 shadow-sm"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Daftar sebagai Guru IPA</span>
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5 text-center text-xs text-slate-500">
          <p>
            Sudah punya akun Guru / Super Admin?{" "}
            <Link href="/login" className="font-bold text-[#1D4ED8] hover:underline">
              Masuk di sini
            </Link>
          </p>
          <p>
            <Link
              href="/student/identity"
              className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
            >
              <span>Siswa? Masuk langsung pakai Kode Kelas &amp; NIS</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
