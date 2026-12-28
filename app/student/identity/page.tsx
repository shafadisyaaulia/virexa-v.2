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
  FlaskConical,
  Hand,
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
                jurnalRefleksi: Boolean(
                  p.lkpdSubmitted ||
                    p.lkpdScore !== undefined ||
                    p.currentStage === "post-test" ||
                    p.stage === "post-test" ||
                    p.status === "awaiting-lkpd" ||
                    p.status === "completed" ||
                    parsed.jurnalRefleksiSelesai
                ),
                postTest: p.postTestScore !== undefined,
              });
            }
          })
          .catch(() => {});
      }
    }
  }, []);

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
        teacherName:
          resolvedStudent?.teacherName || verifiedClass?.teacherName || "Guru Mata Pelajaran IPA",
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
    <div className="min-h-screen w-full bg-[#EAE7FF] flex items-center justify-center p-3 sm:p-6 font-sans relative overflow-hidden">
      {/* ===== KARTU STAGE UTAMA GAYA GAME-ANYWHERE DENGAN PALET VIREXA ===== */}
      <div className="relative w-full max-w-6xl min-h-[620px] rounded-[36px] overflow-hidden shadow-[0_28px_80px_rgba(67,56,202,0.28)] bg-gradient-to-br from-[#6548f2] via-[#5638d9] to-[#36209e] text-white flex flex-col justify-between animate-claude-reveal">
        {/* Dekorasi Faset Geometris & Watermark Karakter Besar di Belakang Form (seperti referensi!) */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(125deg, rgba(255,255,255,0.28) 0%, transparent 42%, rgba(79,224,184,0.22) 100%)",
          }}
        />
        <img
          src="/images/hero-duo-nobg.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -left-12 bottom-0 w-[440px] opacity-[0.12] mix-blend-luminosity"
        />
        <div className="pointer-events-none absolute top-[-10%] right-[20%] w-80 h-80 rounded-full bg-teal-300/20 blur-3xl animate-claude-float" />
        <div className="pointer-events-none absolute bottom-[-15%] left-[35%] w-96 h-96 rounded-full bg-amber-300/15 blur-3xl animate-claude-float-delayed" />

        {/* TOP BAR DI DALAM STAGE */}
        <header className="relative z-30 flex items-center justify-between px-6 sm:px-8 pt-5 pb-2 gap-4">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex items-center gap-2 bg-white/95 px-3.5 py-1.5 rounded-full shadow-md hover:scale-105 transition-transform"
          >
            <img src="/images/virexa-logo.png" alt="VIREXA" className="h-7 w-auto object-contain" />
          </button>

          <div className="hidden lg:block">
            <StudentTopStepper activeStep="identity" stepStatus={stepStatus} hasSession={hasSession} compact />
          </div>

          <span className="px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Tanpa Email / HP
          </span>
        </header>

        <div className="lg:hidden relative z-30 px-4">
          <StudentTopStepper activeStep="identity" stepStatus={stepStatus} hasSession={hasSession} compact />
        </div>

        {/* ===== KONTEN 2 KOLOM: FORM KIRI + KARAKTER 3D BERDIRI DI KANAN ===== */}
        <div className="relative z-20 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end px-6 sm:px-10 pt-4 pb-8">
          {/* KOLOM KIRI: FORM IDENTITAS FROSTED-GLASS */}
          <div className="lg:col-span-6 space-y-5 self-center">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.2em] text-[#ffd23f] mb-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Mulai Misi Praktikum IPA</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-white">
                MASUK KELAS VIREXA
              </h1>
              <div className="h-1 w-24 rounded-full bg-[#ffd23f] mt-2" />
              <p className="text-xs sm:text-sm text-white/80 mt-2.5">
                Masukkan <strong>Kode Kelas</strong> dari guru di papan tulis beserta <strong>NIS</strong> &amp; <strong>Nama Lengkapmu</strong>.
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-2xl bg-rose-500/90 border border-rose-200 text-white text-xs font-bold shadow-lg">
                ⚠️ {authError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Kode Kelas */}
              <div>
                <div className="relative">
                  <input
                    type="text"
                    name="kodeSesi"
                    required
                    value={formData.kodeSesi}
                    onChange={handleChange}
                    placeholder="Kode Kelas dari Guru (mis. IPA9A-26 / VIREXA2027)"
                    className="w-full pl-4 pr-11 py-3.5 rounded-2xl bg-white/92 text-slate-900 placeholder:text-slate-400 font-mono font-black text-sm tracking-wider shadow-md focus:outline-none focus:ring-4 focus:ring-[#ffd23f]/60 transition-all"
                  />
                  <KeyRound className="w-4 h-4 text-indigo-600 absolute right-4 top-1/2 -translate-y-1/2" />
                </div>
                {verifiedClass && (
                  <div className="mt-2 px-3 py-1.5 rounded-xl bg-emerald-400/20 border border-emerald-300/60 text-emerald-100 text-xs font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span>
                      Kelas {verifiedClass.name} • {verifiedClass.school} ({verifiedClass.teacherName || "Guru IPA"})
                    </span>
                  </div>
                )}
              </div>

              {/* NIS + Nama (2 kolom persis referensi!) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <input
                    type="text"
                    name="nis"
                    required
                    value={formData.nis}
                    onChange={handleChange}
                    placeholder="NIS Siswa *"
                    className="w-full pl-4 pr-10 py-3 rounded-2xl bg-white/88 text-slate-900 placeholder:text-slate-500 text-sm font-bold shadow-sm focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#ffd23f]/50 transition-all"
                  />
                  <IdCardIcon className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>

                <div className="relative">
                  <input
                    type="text"
                    name="namaKelompok"
                    required
                    value={formData.namaKelompok}
                    onChange={handleChange}
                    placeholder="Nama Lengkap *"
                    className="w-full pl-4 pr-10 py-3 rounded-2xl bg-white/88 text-slate-900 placeholder:text-slate-500 text-sm font-bold shadow-sm focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#ffd23f]/50 transition-all"
                  />
                  <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Kelas + Sekolah */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <input
                    type="text"
                    name="kelas"
                    required={!verifiedClass}
                    readOnly={Boolean(verifiedClass)}
                    value={formData.kelas}
                    onChange={handleChange}
                    placeholder="Kelas (mis. VIII-A)"
                    className={`w-full pl-4 pr-10 py-3 rounded-2xl text-sm font-bold shadow-sm focus:outline-none transition-all ${
                      verifiedClass
                        ? "bg-emerald-100/95 text-emerald-950 cursor-default"
                        : "bg-white/88 text-slate-900 placeholder:text-slate-500 focus:bg-white focus:ring-4 focus:ring-[#ffd23f]/50"
                    }`}
                  />
                  <GraduationCap className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>

                <div className="relative">
                  <input
                    type="text"
                    name="sekolah"
                    readOnly={Boolean(verifiedClass)}
                    value={formData.sekolah}
                    onChange={handleChange}
                    placeholder="Asal Sekolah"
                    className={`w-full pl-4 pr-10 py-3 rounded-2xl text-sm font-bold shadow-sm focus:outline-none transition-all ${
                      verifiedClass
                        ? "bg-emerald-100/95 text-emerald-950 cursor-default"
                        : "bg-white/88 text-slate-900 placeholder:text-slate-500 focus:bg-white focus:ring-4 focus:ring-[#ffd23f]/50"
                    }`}
                  />
                  <School className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Tombol CTA Kuning Emas Mencolok (Gaya Game Anywhere) */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3.5 rounded-2xl bg-[#ffd23f] hover:bg-amber-300 text-[#2a1a4a] font-black text-sm uppercase tracking-wider shadow-[0_10px_25px_rgba(255,210,63,0.35)] flex items-center gap-2 transition-all hover:scale-[1.03] active:scale-95 disabled:opacity-50"
                >
                  <span>{loading ? "Memverifikasi..." : "Mulai Petualangan"}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-2 text-[11px] font-bold text-white/80">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/20">
                    <Hand className="w-3.5 h-3.5 text-[#ffd23f]" /> 5 Gestur
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/20">
                    <FlaskConical className="w-3.5 h-3.5 text-emerald-300" /> 13 Bahan
                  </span>
                </div>
              </div>
            </form>
          </div>

          {/* KOLOM KANAN: DUO KARAKTER 3D BERDIRI DI ATAS PEDESTAL BERCAHAYA */}
          <div className="lg:col-span-6 relative flex flex-col items-center justify-end pt-4">
            <div className="relative w-full max-w-[440px] flex flex-col items-center">
              {/* Badge Molekul Melayang */}
              <span className="animate-claude-float absolute -top-2 left-6 px-3 py-1 rounded-full bg-[#ffd23f] text-[#2a1a4a] text-xs font-black shadow-lg">
                pH 2.2 – 8.3
              </span>
              <span className="animate-claude-float-delayed absolute top-10 right-4 px-3 py-1 rounded-full bg-emerald-400 text-slate-950 text-xs font-black shadow-lg">
                H₂O • H⁺ • OH⁻
              </span>

              <img
                src="/images/hero-duo-nobg.png"
                alt="Duo Ilmuwan Muda VIREXA"
                className="relative z-10 w-full h-auto object-contain drop-shadow-[0_24px_36px_rgba(15,23,42,0.45)]"
              />

              {/* Pedestal Pijakan 3D di Bawah Karakter */}
              <div className="w-[85%] h-6 -mt-2 rounded-full bg-gradient-to-r from-indigo-950/60 via-slate-900/75 to-indigo-950/60 border-t border-white/30 shadow-2xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
