"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import StudentTopStepper from "@/components/student/StudentTopStepper";
import { 
  HelpCircle, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  User, 
  BookOpen, 
  FlaskConical, 
  Award,
  ArrowLeft,
  ChevronRight,
  Heart,
  ShieldAlert,
  Activity,
  Users
} from "lucide-react";

// Definisikan opsi pilihan indikator sikap agar tinggal klik
const OPSI_SIKAP = [
  { skor: 1, label: "Sangat Tidak Sesuai", color: "hover:border-red-400 active:bg-red-50 text-red-700 bg-red-50/30", activeColor: "border-red-500 bg-red-50 ring-1 ring-red-500" },
  { skor: 2, label: "Tidak Sesuai", color: "hover:border-orange-400 active:bg-orange-50 text-orange-700 bg-orange-50/30", activeColor: "border-orange-500 bg-orange-50 ring-1 ring-orange-500" },
  { skor: 3, label: "Sesuai", color: "hover:border-emerald-400 active:bg-emerald-50 text-emerald-700 bg-emerald-50/30", activeColor: "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500" },
  { skor: 4, label: "Sangat Sesuai", color: "hover:border-blue-400 active:bg-blue-50 text-blue-700 bg-blue-50/30", activeColor: "border-blue-500 bg-blue-50 ring-1 ring-blue-500" }
];

export default function JurnalRefleksiPage() {
  const router = useRouter();
  const [studentInfo, setStudentInfo] = useState<{ namaKelompok: string; nis: string; kelas: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [jurnalDikirim, setJurnalDikirim] = useState(false);

  // State nilai pilihan indikator (tidak ada esai ketik lagi)
  const [pilihan1, setPilihan1] = useState<number | null>(null);
  const [pilihan2, setPilihan2] = useState<number | null>(null);
  const [pilihan3, setPilihan3] = useState<number | null>(null);

  const [errorValidasi, setErrorValidasi] = useState("");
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
      const parsed = JSON.parse(session);
      setStudentInfo(parsed);
      if (parsed.jurnalRefleksiSelesai || parsed.lkpdSubmitted) {
        setJurnalDikirim(true);
      }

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
          .catch((err) => console.warn("Sync session error:", err));
      }
    } else {
      router.push("/student/identity");
    }
  }, [router]);

  const handleSubmitJurnal = async () => {
    // Validasi kelengkapan klik
    if (pilihan1 === null || pilihan2 === null || pilihan3 === null) {
      setErrorValidasi("Eits! Mohon pastikan seluruh indikator sikap kelompok sudah diklik/dipilih ya.");
      return;
    }

    setErrorValidasi("");
    setLoading(true);

    try {
      // Kirim data skor pilihan kelompok ke MongoDB Server via API route
      await fetch("/api/tests/refleksi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nis: studentInfo?.nis,
          kelompok: studentInfo?.namaKelompok,
          skorIndikator1: pilihan1,
          skorIndikator2: pilihan2,
          skorIndikator3: pilihan3,
        }),
      });

      // Update session lokal
      const session = localStorage.getItem("virexa_student_session");
      if (session) {
        const parsed = JSON.parse(session);
        localStorage.setItem("virexa_student_session", JSON.stringify({
          ...parsed,
          jurnalRefleksiSelesai: true,
          lkpdSubmitted: true,
        }));
      }

      setStepStatus((prev) => ({ ...prev, jurnalRefleksi: true }));
      setJurnalDikirim(true);
    } catch (error) {
      console.error("Gagal mengirim data jurnal refleksi:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen bg-[#F5F7FB] text-[#1E2538] flex flex-col font-sans relative overflow-hidden selection:bg-[#E8E5FF] selection:text-[#3B368A]">
      
      {/* Background Ornamen Halus Gaya Claude */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="animate-claude-float absolute -top-20 left-[15%] w-[520px] h-[520px] bg-indigo-200/35 rounded-full blur-[120px]" />
        <div className="animate-claude-float-delayed absolute bottom-[-10%] right-[12%] w-[440px] h-[440px] bg-emerald-200/30 rounded-full blur-[110px]" />
      </div>

      {/* Top Header Navigation (Tanpa Sidebar Kiri) */}
      <header className="flex justify-between items-center w-full px-6 h-16 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60 shadow-sm shrink-0">
        <div className="flex items-center gap-2">
          <img src="/images/virexa-logo.png" alt="VIREXA Logo" className="h-10 w-auto object-contain" />
        </div>
        <div className="hidden lg:block">
          <StudentTopStepper activeStep="jurnalRefleksi" stepStatus={stepStatus} hasSession={true} compact />
        </div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-sm">
            <User className="h-4 w-4" />
          </div>
        </div>
      </header>
      <div className="lg:hidden z-30 bg-white/60 border-b border-slate-200/60">
        <StudentTopStepper activeStep="jurnalRefleksi" stepStatus={stepStatus} hasSession={true} compact />
      </div>

      {/* Layout Utama Full-Width */}
      <div className="flex flex-1 relative overflow-hidden">
        <main className="flex-1 h-full overflow-y-auto p-6 md:p-10 flex flex-col items-center justify-start z-10 custom-scrollbar">
          
          {jurnalDikirim ? (
            /* TAMPILAN JIKA REFELEKSI SELESAI */
            <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-6 my-auto shadow-xl">
              <div className="inline-flex rounded-full bg-[#E2F9F3] p-4 border border-[#a6edd8] mb-2">
                <CheckCircle2 className="h-12 w-12 text-[#1D7A64]" />
              </div>
              <h2 className="font-display text-2xl font-extrabold text-[#2a1a4a]">Pilihan Sikap Berhasil Divalidasi!</h2>
              <p className="text-xs font-semibold text-slate-500 max-w-md mx-auto leading-relaxed">
                Refleksi afektif digital kelompokmu telah terekam. Sistem siap membuka gerbang evaluasi kognitif akhir.
              </p>
              
              <button onClick={() => router.push("/student/post-test")} className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#ffd23f] hover:bg-amber-300 px-8 py-3.5 text-xs font-extrabold uppercase text-[#2a1a4a] shadow-lg shadow-amber-400/30 transition-all hover:scale-[1.02]">
                Maju ke Langkah 5 (Post-Test)
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          ) : (
            /* FORM KLIK REFLEKSI AFEKTIF */
            <div className="w-full max-w-4xl flex flex-col gap-6">
              
              {/* Header Judul */}
              <div className="text-left w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#2a1a4a] font-display tracking-tight">Langkah 4: <span className="text-[#5b3fe0]">Jurnal Refleksi Afektif</span></h2>
                  <p className="text-xs font-semibold text-slate-500 mt-1">Penilaian Sikap Instan (Indikator Afektif A5). Pilih opsi yang paling sesuai dengan kelompokmu.</p>
                </div>
                <span className="self-start sm:self-center bg-[#ffd23f] text-[#2a1a4a] px-4 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest shadow-sm">1-Tap Assessment</span>
              </div>

              {/* Banner Peringatan Notulen/LKPD */}
              <div className="bg-gradient-to-r from-[#2a1a4a] to-[#5b3fe0] text-white p-5 rounded-3xl shadow-md flex items-center gap-4 text-left border border-indigo-400/30">
                <div className="w-10 h-10 rounded-2xl bg-[#ffd23f] flex items-center justify-center text-[#2a1a4a] font-bold shrink-0 shadow-sm">📢</div>
                <div>
                  <h4 className="text-xs font-extrabold text-[#ffd23f] uppercase tracking-wide">Tugas Penting Notulen Kelompok:</h4>
                  <p className="text-[11px] text-white/85 leading-relaxed mt-0.5">
                    Pastikan seluruh data pengamatan fisik pada lembar <strong>LKPD Fisik</strong> cetak di atas mejamu sudah terisi lengkap sebelum menekan tombol verifikasi di bawah!
                  </p>
                </div>
              </div>

              {/* SEKTOR INPUT BUTTONS */}
              <div className="space-y-5">
                
                {/* --- INDIKATOR 1 --- */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-left relative overflow-hidden space-y-3.5">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-[#3B368A]" />
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-[#3B368A]" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Indikator 1: Kesadaran Diri Mengenali Kebiasaan Berbahaya</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 leading-relaxed">
                    "Kelompok kami berkomitmen mengubah kebiasaan makan/minum tidak sehat yang merusak lambung dan ginjal setelah melihat visualisasi lab virtual."
                  </h4>
                  
                  {/* Grid Opsi Klik */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2">
                    {OPSI_SIKAP.map((opsi) => (
                      <button 
                        key={opsi.skor} 
                        type="button"
                        onClick={() => setPilihan1(opsi.skor)}
                        className={`p-3 rounded-xl border text-center transition-all text-xs font-bold ${
                          pilihan1 === opsi.skor ? opsi.activeColor : `border-slate-200 bg-white ${opsi.color}`
                        }`}
                      >
                        {opsi.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* --- INDIKATOR 2 --- */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-left relative overflow-hidden space-y-3.5">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-[#3B368A]" />
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-[#3B368A]" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Indikator 2: Kemampuan Membuat Komitmen Pribadi Konkret</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 leading-relaxed">
                    "Kelompok kami siap menerapkan satu komitmen nyata mengenai pola makan bergizi seimbang (menjaga kadar pH tubuh ideal) mulai minggu ini."
                  </h4>
                  
                  {/* Grid Opsi Klik */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2">
                    {OPSI_SIKAP.map((opsi) => (
                      <button 
                        key={opsi.skor} 
                        type="button"
                        onClick={() => setPilihan2(opsi.skor)}
                        className={`p-3 rounded-xl border text-center transition-all text-xs font-bold ${
                          pilihan2 === opsi.skor ? opsi.activeColor : `border-slate-200 bg-white ${opsi.color}`
                        }`}
                      >
                        {opsi.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* --- INDIKATOR 3 --- */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-left relative overflow-hidden space-y-3.5">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-[#3B368A]" />
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#3B368A]" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Indikator 3: Kepedulian Sosial &amp; Inisiatif Mengajak (Gotong Royong)</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 leading-relaxed">
                    "Kelompok kami akan aktif mengambil inisiatif mengajak teman sekolah atau keluarga di rumah untuk turut menerapkan pola hidup sehat."
                  </h4>
                  
                  {/* Grid Opsi Klik */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2">
                    {OPSI_SIKAP.map((opsi) => (
                      <button 
                        key={opsi.skor} 
                        type="button"
                        onClick={() => setPilihan3(opsi.skor)}
                        className={`p-3 rounded-xl border text-center transition-all text-xs font-bold ${
                          pilihan3 === opsi.skor ? opsi.activeColor : `border-slate-200 bg-white ${opsi.color}`
                        }`}
                      >
                        {opsi.label}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Box Error Validasi jika belum klik */}
              {errorValidasi && (
                <div className="p-3 bg-rose-50 text-rose-800 text-xs font-bold rounded-xl border border-rose-200 text-left flex items-center gap-2">
                  <span>⚠</span> {errorValidasi}
                </div>
              )}

              {/* Footer Navigasi Kontrol */}
              <footer className="w-full flex items-center justify-between py-4 border-t border-indigo-100 mt-2">
                <button type="button" onClick={() => router.push("/student/virtual-lab")} className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#5b3fe0] transition-colors">
                  <ArrowLeft className="h-4 w-4" />
                  <span>KEMBALI KE LAB</span>
                </button>
                
                <button 
                  type="button"
                  onClick={handleSubmitJurnal}
                  disabled={loading}
                  className="bg-gradient-to-r from-[#6546f0] to-[#5b3fe0] hover:brightness-105 text-white px-7 py-3.5 rounded-full text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all uppercase tracking-wider"
                >
                  <span>{loading ? "Menyimpan Pilihan..." : "Kirim Jurnal Refleksi & Lanjut ke Post-Test"}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </footer>

            </div>
          )}
        </main>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
      `}</style>
    </div>
  );
}