"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  User, 
  School, 
  GraduationCap, 
  Users,
  FileText,
  Lock, 
  HelpCircle, 
  BookOpen, 
  FlaskConical, 
  Award,
  ChevronRight,
  Sparkles,
  Heart
} from "lucide-react";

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
    namaAnggota: "",
    nis: "",
    sekolah: "",
    kelas: "",
    kodeSesi: "VIREXA2027",
  });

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
        namaKelompok: parsed.namaKelompok || "",
        namaAnggota: parsed.namaAnggota || "",
        nis: parsed.nis || "",
        sekolah: parsed.sekolah || "",
        kelas: parsed.kelas || "",
        kodeSesi: parsed.kodeSesi || "VIREXA2027",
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
          .catch((err) => console.warn("Sync session error:", err));
      }
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formData.namaKelompok || 
      !formData.nis || 
      !formData.sekolah || 
      !formData.kelas ||
      !formData.kodeSesi
    ) return;

    setLoading(true);
    setAuthError("");

    try {
      // 1. Verifikasi NIS + Nama + Kode Sesi via Clean Architecture StudentAuthService
      const loginRes = await fetch("/api/student/nis-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nis: formData.nis,
          nama: formData.namaKelompok,
          kelas: formData.kelas,
          sekolah: formData.sekolah,
          sessionCode: formData.kodeSesi || "VIREXA2027",
        }),
      });
      const loginData = await loginRes.json();

      if (!loginRes.ok) {
        setAuthError(loginData.error || "Gagal memverifikasi NIS. Periksa kembali data Anda.");
        setLoading(false);
        return;
      }

      const activeSessionId = loginData.student?.sessionId || `SESS_${formData.nis}_${Date.now()}`;
      const sessionPayload = {
        ...formData,
        nama: formData.namaKelompok,
        sessionId: activeSessionId,
        timestamp: new Date().toISOString(),
      };
      
      localStorage.setItem("virexa_student_session", JSON.stringify(sessionPayload));

      // Kirim identitas ke MongoDB
      await fetch("/api/students/identity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: formData.namaKelompok,
          nis: formData.nis,
          sekolah: formData.sekolah,
          kelas: formData.kelas,
        }),
      });

      // Mulai LearningSession di MongoDB
      await fetch("/api/student/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "start",
          sessionId: activeSessionId,
          nis: formData.nis,
          nama: formData.namaKelompok,
          kelas: formData.kelas,
        }),
      });

      router.push("/student/pre-test");
    } catch (error) {
      console.error("Gagal menyimpan identitas:", error);
      setAuthError("Terjadi gangguan koneksi ke server. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen bg-[#F5F7FB] text-[#1E2538] flex flex-col font-sans relative overflow-hidden selection:bg-[#E8E5FF] selection:text-[#3B368A]">
      
      {/* ================= BACKGROUND PATTERN PREMIUM ================= */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-70 pointer-events-none z-0" />
      <div className="absolute top-0 left-[20%] w-[600px] h-[600px] bg-[#E8E5FF]/60 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] right-[10%] w-[500px] h-[500px] bg-[#E2F9F3]/70 rounded-full blur-[100px] pointer-events-none z-0" />
      <div className="absolute top-[25%] right-[-5%] w-[450px] h-[450px] bg-[#FFEFE8]/70 rounded-full blur-[100px] pointer-events-none z-0" />

      <svg className="absolute inset-0 w-full h-full stroke-slate-300/60 opacity-80 pointer-events-none z-0" fill="none" viewBox="0 0 1440 800">
        <path d="M-100,250 Q350,80 720,450 T1540,250" strokeWidth="2" strokeDasharray="10 10" />
        <path d="M-50,600 Q500,750 1000,500 T1500,650" strokeWidth="1.5" strokeDasharray="6 6" />
      </svg>

      {/* ================= TOP NAVIGATION BAR ================= */}
      <header className="flex justify-between items-center w-full px-6 h-16 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60 shadow-sm shrink-0">
        <div className="flex items-center gap-2">
          <img 
            src="/images/virexa-logo.png" 
            alt="VIREXA Logo" 
            className="h-10 w-auto object-contain" 
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 border border-slate-200 shadow-sm">
            <User className="h-4 w-4" />
          </div>
        </div>
      </header>

      {/* ================= MARQUEE ================= */}
      <div className="w-full bg-white/50 border-b border-slate-200/60 h-8 flex items-center overflow-hidden whitespace-nowrap select-none shrink-0 z-10">
        <div className="animate-[marquee_30s_linear_infinite] flex gap-16 text-[10px] font-mono tracking-widest uppercase text-slate-500/80">
          <span>✦ CASE-BASED LEARNING ENVIRONMENT ✦</span>
          <span>✦ PLATFORM VIRTUAL LAB IPA KELAS IX ✦</span>
          <span>✦ EVALUASI KOGNITIF & AFEKTIF MANDIRI ✦</span>
          <span>✦ COLLABORATIVE EXPERIMENT PROTOCOL ✦</span>
        </div>
        <div className="animate-[marquee_30s_linear_infinite] flex gap-16 text-[10px] font-mono tracking-widest uppercase text-slate-500/80" aria-hidden="true">
          <span>✦ CASE-BASED LEARNING ENVIRONMENT ✦</span>
          <span>✦ PLATFORM VIRTUAL LAB IPA KELAS IX ✦</span>
          <span>✦ EVALUASI KOGNITIF & AFEKTIF MANDIRI ✦</span>
          <span>✦ COLLABORATIVE EXPERIMENT PROTOCOL ✦</span>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex flex-1 relative overflow-hidden">
        
        {/* ================= LEFT SIDEBAR (STRUKTUR 6 LANGKAH SINKRON) ================= */}
        <nav className="h-full flex flex-col pt-6 pb-4 bg-white/70 backdrop-blur-md border-r border-slate-200/60 w-64 hidden md:flex shrink-0 z-20 justify-between">
          <div className="space-y-6">
            <div className="px-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200/60 shadow-sm">
                <div className="w-9 h-9 rounded-xl bg-[#E8E5FF] text-[#3B368A] flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
                  SL
                </div>
                <div>
                  <h3 className="font-display text-xs text-[#3B368A] leading-tight font-bold">Science Lab</h3>
                  <p className="text-[10px] text-slate-400 font-medium">Junior High School</p>
                </div>
              </div>
            </div>

            {/* List Menu Langkah 1 - 5 */}
            <div className="space-y-1.5 px-3">
              
              {/* 1. Identitas (ACTIVE STATE) */}
              <div className="relative overflow-hidden bg-gradient-to-r from-[#E8E5FF] to-[#DCD7FF] text-[#3B368A] font-extrabold rounded-xl px-4 py-3 flex items-center justify-between border border-[#C9BFFF] shadow-md shadow-[#3B368A]/5 transition-all cursor-default">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#3B368A]" />
                <div className="flex items-center gap-3 pl-1">
                  <User className="h-4 w-4 text-[#3B368A] stroke-[2.5]" />
                  <span className="text-xs tracking-wider">1. Identitas</span>
                </div>
                {stepStatus.identity ? (
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-white font-bold text-[11px] flex items-center justify-center shadow-sm">✓</span>
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[#3B368A] animate-[pulse_2s_infinite]" />
                )}
              </div>

              {/* 2. Pre-Test */}
              {hasSession ? (
                <button 
                  onClick={() => router.push("/student/pre-test")}
                  className="w-full text-slate-600 hover:bg-slate-100 hover:text-slate-800 rounded-xl px-4 py-3 flex items-center justify-between transition-all text-left font-semibold"
                >
                  <div className="flex items-center gap-3">
                    <HelpCircle className="h-4 w-4 text-slate-400" />
                    <span className="text-xs tracking-wider">2. Pre-Test</span>
                  </div>
                  {stepStatus.preTest && (
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px] flex items-center justify-center border border-emerald-300 shadow-sm" title="Pre-Test telah selesai (1x)">✓</span>
                  )}
                </button>
              ) : (
                <div className="text-slate-300 rounded-xl px-4 py-3 flex items-center justify-between gap-3 transition-all cursor-not-allowed select-none">
                  <div className="flex items-center gap-3">
                    <HelpCircle className="h-4 w-4 text-slate-200" />
                    <span className="text-xs tracking-wider font-medium">2. Pre-Test</span>
                  </div>
                  <Lock className="h-3 w-3 text-slate-300" />
                </div>
              )}

              {/* 3. Virtual Lab */}
              {hasSession ? (
                <button 
                  onClick={() => router.push("/student/virtual-lab")}
                  className="w-full text-slate-600 hover:bg-slate-100 hover:text-slate-800 rounded-xl px-4 py-3 flex items-center justify-between transition-all text-left font-semibold"
                >
                  <div className="flex items-center gap-3">
                    <FlaskConical className="h-4 w-4 text-slate-400" />
                    <span className="text-xs tracking-wider">3. Virtual Lab</span>
                  </div>
                  {stepStatus.virtualLab && (
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px] flex items-center justify-center border border-emerald-300 shadow-sm">✓</span>
                  )}
                </button>
              ) : (
                <div className="text-slate-300 rounded-xl px-4 py-3 flex items-center justify-between gap-3 transition-all cursor-not-allowed select-none">
                  <div className="flex items-center gap-3">
                    <FlaskConical className="h-4 w-4 text-slate-200" />
                    <span className="text-xs tracking-wider font-medium">3. Virtual Lab</span>
                  </div>
                  <Lock className="h-3 w-3 text-slate-300" />
                </div>
              )}

              {/* 4. Jurnal Refleksi */}
              {hasSession ? (
                <button 
                  onClick={() => router.push("/student/jurnal-refleksi")}
                  className="w-full text-slate-600 hover:bg-slate-100 hover:text-slate-800 rounded-xl px-4 py-3 flex items-center justify-between transition-all text-left font-semibold"
                >
                  <div className="flex items-center gap-3">
                    <Heart className="h-4 w-4 text-slate-400" />
                    <span className="text-xs tracking-wider">4. Jurnal Refleksi</span>
                  </div>
                  {stepStatus.jurnalRefleksi && (
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px] flex items-center justify-center border border-emerald-300 shadow-sm">✓</span>
                  )}
                </button>
              ) : (
                <div className="text-slate-300 rounded-xl px-4 py-3 flex items-center justify-between gap-3 transition-all cursor-not-allowed select-none">
                  <div className="flex items-center gap-3">
                    <Heart className="h-4 w-4 text-slate-200" />
                    <span className="text-xs tracking-wider font-medium">4. Jurnal Refleksi</span>
                  </div>
                  <Lock className="h-3 w-3 text-slate-300" />
                </div>
              )}

              {/* 5. Post-Test */}
              {hasSession ? (
                <button 
                  onClick={() => router.push("/student/post-test")}
                  className="w-full text-slate-600 hover:bg-slate-100 hover:text-slate-800 rounded-xl px-4 py-3 flex items-center justify-between transition-all text-left font-semibold"
                >
                  <div className="flex items-center gap-3">
                    <Award className="h-4 w-4 text-slate-400" />
                    <span className="text-xs tracking-wider">5. Post-Test</span>
                  </div>
                  {stepStatus.postTest && (
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px] flex items-center justify-center border border-emerald-300 shadow-sm">✓</span>
                  )}
                </button>
              ) : (
                <div className="text-slate-300 rounded-xl px-4 py-3 flex items-center justify-between gap-3 transition-all cursor-not-allowed select-none">
                  <div className="flex items-center gap-3">
                    <Award className="h-4 w-4 text-slate-200" />
                    <span className="text-xs tracking-wider font-medium">5. Post-Test</span>
                  </div>
                  <Lock className="h-3 w-3 text-slate-300" />
                </div>
              )}
            </div>
          </div>

          <div className="px-3 w-full">
            <div className="w-full py-2.5 px-3 rounded-xl bg-[#E2F9F3] text-[#1D7A64] text-[10px] font-bold flex items-center gap-2 border border-[#a6edd8] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#1D7A64] shrink-0" />
              <span className="truncate">LKPD Fisik di meja</span>
            </div>
          </div>
        </nav>

        {/* ================= AREA KONTEN KANAN ================= */}
        <main className="flex-1 h-full overflow-y-auto p-6 md:p-12 flex items-center justify-center z-10 custom-scrollbar">
          <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-6">
            
            <div className="space-y-6 text-center lg:text-left flex flex-col items-center lg:items-start">
              <div className="flex flex-col gap-3">
                <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#3B368A] leading-tight tracking-tight">
                  Halo, <br />
                  <span className="bg-gradient-to-r from-[#3B368A] to-indigo-500 bg-clip-text text-transparent">Saintis Muda!</span>
                </h1>
                <p className="text-xs text-slate-500 max-w-sm leading-relaxed font-semibold">
                  Selamat datang di platform lab virtual VIREXA. Lengkapi identitas kelompokmu di sisi kanan untuk memulai eksperimen kolaboratif yang mengesankan.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 justify-center lg:justify-start pt-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#E2F9F3] rounded-full border border-[#a6edd8] shadow-sm">
                  <Sparkles className="h-3.5 w-3.5 text-[#1D7A64]" />
                  <span className="text-[11px] font-bold text-[#1D7A64]">Aman &amp; Interaktif</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFEFE8] rounded-full border border-[#ffd5c4] shadow-sm">
                  <span className="text-[11px] font-bold text-[#A64B2A]">Real-time Simulation</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-200/40 relative overflow-hidden w-full">
              
              <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#E8E5FF] m-4" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#E8E5FF] m-4" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#E8E5FF] m-4" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#E8E5FF] m-4" />

              <div className="flex items-center justify-between gap-2 mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-1.5 h-6 bg-gradient-to-b from-[#3B368A] to-indigo-500 rounded-full" />
                  <h2 className="font-display text-xs font-black text-slate-800 tracking-wide uppercase">
                    Formulir Masuk Siswa
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold">
                  Tanpa Email / HP
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {authError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                    {authError}
                  </div>
                )}

                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">
                    Nomor Induk Siswa (NIS)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-400">
                      <IdCardIcon className="h-4 w-4" />
                    </span>
                    <input
                      type="text"
                      name="nis"
                      required
                      value={formData.nis}
                      onChange={handleChange}
                      placeholder="Contoh: 240182"
                      className="w-full pl-12 pr-4 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:border-[#3B368A] focus:bg-white transition-all outline-none text-xs font-semibold shadow-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">
                    Nama Lengkap Siswa
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-400">
                      <User className="h-4 w-4" />
                    </span>
                    <input
                      type="text"
                      name="namaKelompok"
                      required
                      value={formData.namaKelompok}
                      onChange={handleChange}
                      placeholder="Contoh: Ahmad Rizky"
                      className="w-full pl-12 pr-4 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:border-[#3B368A] focus:bg-white transition-all outline-none text-xs font-semibold shadow-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">
                      Kelas
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-400">
                        <GraduationCap className="h-4 w-4" />
                      </span>
                      <input
                        type="text"
                        name="kelas"
                        required
                        value={formData.kelas}
                        onChange={handleChange}
                        placeholder="Contoh: IX-A"
                        className="w-full pl-12 pr-4 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:border-[#3B368A] focus:bg-white transition-all outline-none text-xs font-semibold shadow-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">
                      Kode Sesi Kelas
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-400">
                        <Lock className="h-4 w-4" />
                      </span>
                      <input
                        type="text"
                        name="kodeSesi"
                        required
                        value={formData.kodeSesi}
                        onChange={handleChange}
                        placeholder="Contoh: VIREXA2027"
                        className="w-full pl-12 pr-4 py-2.5 bg-indigo-50/50 border border-indigo-200 rounded-xl text-indigo-900 placeholder-slate-400 focus:border-[#3B368A] focus:bg-white transition-all outline-none text-xs font-bold uppercase tracking-wider shadow-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">
                    Asal Sekolah
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-400">
                      <School className="h-4 w-4" />
                    </span>
                    <input
                      type="text"
                      name="sekolah"
                      required
                      value={formData.sekolah}
                      onChange={handleChange}
                      placeholder="Contoh: SMP Negeri 8 Banda Aceh"
                      className="w-full pl-12 pr-4 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:border-[#3B368A] focus:bg-white transition-all outline-none text-xs font-semibold shadow-sm"
                    />
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3 bg-indigo-50/70 rounded-2xl border border-indigo-100 text-left">
                  <span className="text-xs">🔒</span>
                  <p className="text-[11px] font-semibold text-indigo-900 leading-tight">
                    Sistem menggunakan <strong>Auto-Lock NIS</strong> agar nilai Pre-Test, Virtual Lab, dan Post-Test tidak tertukar dengan teman.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={
                    loading || 
                    !formData.namaKelompok || 
                    !formData.nis || 
                    !formData.sekolah || 
                    !formData.kodeSesi ||
                    !formData.kelas
                  }
                  className="w-full mt-1 group flex items-center justify-center gap-2 rounded-xl bg-[#3B368A] hover:bg-[#2A2663] py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-md transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Menyiapkan Lab..." : "Mulai Petualangan"}
                  {!loading && <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
                </button>

              </form>
            </div>

          </div>
        </main>
      </div>

      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-100%); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-8px) rotate(2deg); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>

    </div>
  );
}