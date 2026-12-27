"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  School,
  GraduationCap,
  KeyRound,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Hand,
  FlaskConical,
} from "lucide-react";
import StudentTopStepper from "@/components/student/StudentTopStepper";

const IdCardIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="18" height="14" x="3" y="5" rx="2" />
    <path d="M7 10h4" />
    <path d="M7 14h4" />
    <circle cx="15" cy="12" r="2" />
  </svg>
);

export default function IdentityPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    namaKelompok: "",
    nis: "",
    sekolah: "SMP Negeri 8 Banda Aceh",
    kelas: "",
    kodeSesi: "",
  });

  const [verifiedClass, setVerifiedClass] = useState<{
    classCode: string;
    name: string;
    school: string;
    academicYear: string;
    teacherName?: string;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [hasSession, setHasSession] = useState(false);
  const [stepStatus, setStepStatus] = useState({
    identity: false,
    preTest: false,
    virtualLab: false,
    jurnalRefleksi: false,
    postTest: false,
  });

  useEffect(() => {
    const session = localStorage.getItem("virexa_student_session");
    if (session) {
      setHasSession(true);
      const parsed = JSON.parse(session);
      setFormData({
        namaKelompok: parsed.nama || parsed.namaKelompok || "",
        nis: parsed.nis || "",
        sekolah: parsed.sekolah || "SMP Negeri 8 Banda Aceh",
        kelas: parsed.kelas || "",
        kodeSesi: parsed.classCode || parsed.kodeSesi || "",
      });

      setStepStatus({
        identity: Boolean(parsed.nis && (parsed.nama || parsed.namaKelompok)),
        preTest: parsed.skorPretest !== undefined || parsed.preTestScore !== undefined,
        virtualLab: Boolean(parsed.labSelesai || parsed.virtualLabCompleted),
        jurnalRefleksi: Boolean(parsed.jurnalRefleksiSelesai || parsed.lkpdSubmitted),
        postTest: parsed.skorPosttest !== undefined || parsed.postTestScore !== undefined,
      });

      if (parsed.nis) {
        fetch(`/api/student/session?nis=${parsed.nis}`)
          .then((res) => res.json())
          .then((data) => {
            if (data?.progress) {
              const p = data.progress;
              setStepStatus({
                identity: true,
                preTest: p.preTestScore !== undefined,
                virtualLab: Boolean(p.virtualLabCompleted),
                jurnalRefleksi: Boolean(p.lkpdScore !== undefined),
                postTest: p.postTestScore !== undefined,
              });
            }
          })
          .catch(() => {});
      }
    }
  }, []);

  // Otomatis cek Kode Kelas dari Guru saat siswa mengetik
  useEffect(() => {
    const code = formData.kodeSesi.trim().toUpperCase();
    if (code.length < 4) {
      setVerifiedClass(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/classes/verify?code=${encodeURIComponent(code)}`);
        const data = await res.json();
        if (data?.found && data.classroom) {
          setVerifiedClass(data.classroom);
          setFormData((prev) => ({
            ...prev,
            kelas: data.classroom.name || prev.kelas,
            sekolah: data.classroom.school || prev.sekolah,
          }));
        } else {
          setVerifiedClass(null);
        }
      } catch {
        setVerifiedClass(null);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [formData.kodeSesi]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "kodeSesi" ? value.toUpperCase() : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.namaKelompok || !formData.nis || !formData.kodeSesi) return;

    setLoading(true);
    setAuthError("");

    try {
      const loginRes = await fetch("/api/student/nis-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nis: formData.nis,
          nama: formData.namaKelompok,
          kelas: formData.kelas || verifiedClass?.name || "VIII-A",
          sekolah: formData.sekolah || verifiedClass?.school || "SMP Negeri 8 Banda Aceh",
          sessionCode: formData.kodeSesi,
        }),
      });
      const loginData = await loginRes.json();

      if (!loginRes.ok) {
        setAuthError(loginData.error || "Gagal memverifikasi NIS atau Kode Kelas.");
        setLoading(false);
        return;
      }

      const resolvedStudent = loginData.student;
      const activeSessionId = resolvedStudent?.sessionId || `SESS_${formData.nis}_${Date.now()}`;
      const sessionPayload = {
        ...formData,
        nama: resolvedStudent?.nama || formData.namaKelompok,
        namaKelompok: resolvedStudent?.nama || formData.namaKelompok,
        kelas: resolvedStudent?.kelas || formData.kelas,
        sekolah: resolvedStudent?.sekolah || formData.sekolah,
        classCode: resolvedStudent?.classCode || formData.kodeSesi,
        academicYear: resolvedStudent?.academicYear || "2026/2027",
        teacherName: resolvedStudent?.teacherName || verifiedClass?.teacherName || "Guru Mata Pelajaran IPA",
        sessionId: activeSessionId,
        timestamp: new Date().toISOString(),
      };

      localStorage.setItem("virexa_student_session", JSON.stringify(sessionPayload));

      await fetch("/api/students/identity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: sessionPayload.nama,
          nis: formData.nis,
          sekolah: sessionPayload.sekolah,
          kelas: sessionPayload.kelas,
        }),
      });

      await fetch("/api/student/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "start",
          sessionId: activeSessionId,
          nis: formData.nis,
          nama: sessionPayload.nama,
          kelas: sessionPayload.kelas,
        }),
      });

      router.push("/student/pre-test");
    } catch {
      setAuthError("Terjadi gangguan koneksi ke server. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FAF9F7] text-[#1E2538] flex flex-col font-sans relative overflow-x-hidden selection:bg-indigo-100 selection:text-indigo-900">
      {/* ===== AMBIENT FLOATING ORBS (CLAUDE-STYLE SMOOTH ORGANIC MOTION) ===== */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="animate-claude-float absolute -top-24 left-[12%] w-[520px] h-[520px] rounded-full bg-indigo-200/40 blur-[110px]" />
        <div className="animate-claude-float-delayed absolute bottom-[-12%] right-[8%] w-[480px] h-[480px] rounded-full bg-amber-200/35 blur-[110px]" />
        <div className="animate-claude-float absolute top-[35%] right-[25%] w-[360px] h-[360px] rounded-full bg-emerald-200/30 blur-[100px]" />
      </div>

      {/* ===== TOP HEADER BERSIH (TANPA SIDEBAR KIRI) ===== */}
      <header className="w-full px-6 py-3 z-40 bg-white/75 backdrop-blur-xl border-b border-slate-200/60 flex items-center justify-between sticky top-0">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="flex items-center gap-2 hover:opacity-90 transition-opacity"
        >
          <img src="/images/virexa-logo.png" alt="VIREXA Logo" className="h-9 w-auto object-contain" />
        </button>

        <div className="hidden lg:block">
          <StudentTopStepper activeStep="identity" stepStatus={stepStatus} hasSession={hasSession} compact />
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Tanpa Email / HP
          </span>
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-sm">
            <User className="h-4 w-4" />
          </div>
        </div>
      </header>

      {/* Stepper untuk layar tablet/kecil */}
      <div className="lg:hidden z-30">
        <StudentTopStepper activeStep="identity" stepStatus={stepStatus} hasSession={hasSession} compact />
      </div>

      {/* ===== KONTEN UTAMA FULL-WIDTH TENGAH ===== */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-8 relative z-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* KIRI: Hero Ramah & Menarik untuk Anak SMP */}
          <div className="lg:col-span-6 space-y-5 animate-claude-reveal text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-indigo-200/80 shadow-sm text-xs font-bold text-indigo-700">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-claude-breath" />
              <span>Laboratorium Virtual IPA 3D • Asam & Basa</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              Halo,{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-teal-500 bg-clip-text text-transparent">
                Saintis Muda!
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg mx-auto lg:mx-0">
              Masukkan <strong>Kode Kelas</strong> dari gurumu, <strong>NIS</strong>, dan <strong>Nama Lengkap</strong>. Kamu akan langsung masuk ke kelas praktikum 3D menggunakan gerakan tangan!
            </p>

            {/* 3 Kartu Fitur Mini */}
            <div className="grid grid-cols-3 gap-3 pt-2 max-w-md mx-auto lg:mx-0">
              <div className="claude-card bg-white/85 backdrop-blur-md p-3 rounded-2xl border border-slate-200/80 shadow-sm text-left">
                <Hand className="w-5 h-5 text-indigo-600 mb-1.5" />
                <div className="text-xs font-extrabold text-slate-800">5 Gestur Tangan</div>
                <div className="text-[10px] text-slate-500">Tanpa sentuh mouse</div>
              </div>
              <div className="claude-card bg-white/85 backdrop-blur-md p-3 rounded-2xl border border-slate-200/80 shadow-sm text-left">
                <FlaskConical className="w-5 h-5 text-emerald-600 mb-1.5" />
                <div className="text-xs font-extrabold text-slate-800">13 Bahan Harian</div>
                <div className="text-[10px] text-slate-500">Lakmus & pH 3D</div>
              </div>
              <div className="claude-card bg-white/85 backdrop-blur-md p-3 rounded-2xl border border-slate-200/80 shadow-sm text-left">
                <ShieldCheck className="w-5 h-5 text-amber-600 mb-1.5" />
                <div className="text-xs font-extrabold text-slate-800">Tersimpan Rapi</div>
                <div className="text-[10px] text-slate-500">Otomatis ke Guru</div>
              </div>
            </div>
          </div>

          {/* KANAN: Form Masuk Kelas (Dengan Kode Kelas Guru) */}
          <div className="lg:col-span-6 animate-claude-reveal" style={{ animationDelay: "100ms" }}>
            <div className="claude-card bg-white/95 backdrop-blur-xl rounded-[28px] p-6 sm:p-8 shadow-[0_20px_60px_rgba(30,37,56,0.08)] border border-slate-200/80">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-base font-black text-slate-900">Masuk ke Kelas Praktikum</h2>
                  <p className="text-xs text-slate-500">Gunakan Kode Kelas yang ditulis guru di papan tulis</p>
                </div>
                <span className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <KeyRound className="w-5 h-5" />
                </span>
              </div>

              {authError && (
                <div className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold leading-relaxed">
                  ⚠️ {authError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* 1. KODE KELAS DARI GURU */}
                <div>
                  <label className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider block mb-1.5">
                    Kode Kelas dari Guru *
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-indigo-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      name="kodeSesi"
                      required
                      value={formData.kodeSesi}
                      onChange={handleChange}
                      placeholder="Contoh: VIIIA-27 atau VIREXA2027"
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-indigo-50/50 border-2 border-indigo-200 focus:border-indigo-500 focus:bg-white text-sm font-mono font-black tracking-wider text-indigo-950 outline-none transition-all"
                    />
                  </div>
                  {verifiedClass && (
                    <div className="mt-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        Terhubung ke <strong>Kelas {verifiedClass.name}</strong> • {verifiedClass.school} (TA {verifiedClass.academicYear})
                      </span>
                    </div>
                  )}
                </div>

                {/* 2. NIS & NAMA LENGKAP */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider block mb-1.5">
                      NIS Siswa *
                    </label>
                    <div className="relative">
                      <IdCardIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        name="nis"
                        required
                        value={formData.nis}
                        onChange={handleChange}
                        placeholder="Nomor Induk Siswa"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white text-sm font-semibold outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider block mb-1.5">
                      Nama Lengkap *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        name="namaKelompok"
                        required
                        value={formData.namaKelompok}
                        onChange={handleChange}
                        placeholder="Nama lengkapmu"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white text-sm font-semibold outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. KELAS & SEKOLAH (OTOMATIS TERISI DARI KODE KELAS, BISA DIEDIT JIKA BELUM ADA) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider block mb-1.5">
                      Kelas {verifiedClass ? "(Otomatis)" : "*"}
                    </label>
                    <div className="relative">
                      <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        name="kelas"
                        required={!verifiedClass}
                        readOnly={Boolean(verifiedClass)}
                        value={formData.kelas}
                        onChange={handleChange}
                        placeholder="Contoh: VIII-A"
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm font-semibold outline-none transition-all ${
                          verifiedClass
                            ? "bg-emerald-50/60 border-emerald-200 text-emerald-900 cursor-default"
                            : "bg-slate-50 border-slate-200 focus:border-indigo-500 focus:bg-white"
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider block mb-1.5">
                      Asal Sekolah {verifiedClass ? "(Otomatis)" : ""}
                    </label>
                    <div className="relative">
                      <School className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        name="sekolah"
                        readOnly={Boolean(verifiedClass)}
                        value={formData.sekolah}
                        onChange={handleChange}
                        placeholder="SMP Negeri 8 Banda Aceh"
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm font-semibold outline-none transition-all ${
                          verifiedClass
                            ? "bg-emerald-50/60 border-emerald-200 text-emerald-900 cursor-default"
                            : "bg-slate-50 border-slate-200 focus:border-indigo-500 focus:bg-white"
                        }`}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:brightness-105 text-white font-black text-sm shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-50"
                >
                  <span>{loading ? "Memverifikasi Kelas & NIS..." : "Mulai Petualangan Praktikum"}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
