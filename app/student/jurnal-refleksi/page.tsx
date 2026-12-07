"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
                jurnalRefleksi: Boolean(p.lkpdScore !== undefined || parsed.jurnalRefleksiSelesai),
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
      
      {/* Background Grid Pattern & Ornamen Blur */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-40 pointer-events-none z-0" />
      <div className="absolute top-0 left-[20%] w-[600px] h-[600px] bg-[#E8E5FF]/40 rounded-full blur-[120px] pointer-events-none z-0" />

      {/* Top Header Navigation */}
      <header className="flex justify-between items-center w-full px-6 h-16 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60 shadow-sm shrink-0">
        <div className="flex items-center gap-2">
          <img src="/images/virexa-logo.png" alt="VIREXA Logo" className="h-10 w-auto object-contain" />
        </div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 border border-slate-200 shadow-sm">
            <User className="h-4 w-4" />
          </div>
        </div>
      </header>

      {/* Layout Utama */}
      <div className="flex flex-1 relative overflow-hidden">
        
        {/* ================= LEFT SIDEBAR (STRUKTUR SINKRON PREMIUM) ================= */}
        <nav className="h-full flex flex-col pt-6 pb-4 bg-white/70 backdrop-blur-md border-r border-slate-200/60 w-64 hidden md:flex shrink-0 z-20 justify-between">
          <div className="space-y-6">
            <div className="px-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200/60 shadow-sm">
                <div className="w-9 h-9 rounded-xl bg-[#E8E5FF] text-[#3B368A] flex items-center justify-center font-bold text-sm shadow-sm shrink-0">SL</div>
                <div>
                  <h3 className="font-display text-xs text-[#3B368A] leading-tight font-bold">Science Lab</h3>
                  <p className="text-[10px] text-slate-400 font-medium">Junior High School</p>
                </div>
              </div>
            </div>

            {/* Navigasi List Menu Langkah 1 - 5 */}
            <div className="space-y-1.5 px-3">
              {/* 1. Identitas */}
              <button onClick={() => router.push("/student/identity")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center justify-between transition-all text-left font-semibold">
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-slate-400" />
                  <span className="text-xs tracking-wider">1. Identitas</span>
                </div>
                {stepStatus.identity && (
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px] flex items-center justify-center border border-emerald-300 shadow-sm">✓</span>
                )}
              </button>

              {/* 2. Pre-Test */}
              <button onClick={() => router.push("/student/pre-test")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center justify-between transition-all text-left font-semibold">
                <div className="flex items-center gap-3">
                  <HelpCircle className="h-4 w-4 text-slate-400" />
                  <span className="text-xs tracking-wider">2. Pre-Test</span>
                </div>
                {stepStatus.preTest && (
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px] flex items-center justify-center border border-emerald-300 shadow-sm" title="Pre-Test telah selesai (1x)">✓</span>
                )}
              </button>

              {/* 3. Virtual Lab */}
              <button onClick={() => router.push("/student/virtual-lab")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center justify-between transition-all text-left font-semibold">
                <div className="flex items-center gap-3">
                  <FlaskConical className="h-4 w-4 text-slate-400" />
                  <span className="text-xs tracking-wider">3. Virtual Lab</span>
                </div>
                {stepStatus.virtualLab && (
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px] flex items-center justify-center border border-emerald-300 shadow-sm">✓</span>
                )}
              </button>

              {/* 4. Jurnal Refleksi (SEKTOR AKTIF) */}
              <div className="relative overflow-hidden bg-gradient-to-r from-[#E8E5FF] to-[#DCD7FF] text-[#3B368A] font-extrabold rounded-xl px-4 py-3 flex items-center justify-between border border-[#C9BFFF] shadow-md shadow-[#3B368A]/5 transition-all cursor-default">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#3B368A]" />
                <div className="flex items-center gap-3 pl-1">
                  <Heart className="h-4 w-4 text-[#3B368A] stroke-[2.5]" />
                  <span className="text-xs tracking-wider">4. Jurnal Refleksi</span>
                </div>
                {stepStatus.jurnalRefleksi ? (
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-white font-bold text-[11px] flex items-center justify-center shadow-sm">✓</span>
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[#3B368A] animate-[pulse_2s_infinite]" />
                )}
              </div>

              {/* 5. Post-Test */}
              <button onClick={() => router.push("/student/post-test")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center justify-between transition-all text-left font-semibold">
                <div className="flex items-center gap-3">
                  <Award className="h-4 w-4 text-slate-400" />
                  <span className="text-xs tracking-wider">5. Post-Test</span>
                </div>
                {stepStatus.postTest && (
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px] flex items-center justify-center border border-emerald-300 shadow-sm">✓</span>
                )}
              </button>
            </div>
          </div>

          <div className="px-3 w-full">
            <div className="w-full py-2.5 px-3 rounded-xl bg-[#E2F9F3] text-[#1D7A64] text-[10px] font-bold flex items-center gap-2 border border-[#a6edd8] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#1D7A64] shrink-0" />
              <span className="truncate">LKPD Fisik di meja</span>
            </div>
          </div>
        </nav>

        {/* ================= AREA KONTEN UTAMA KANAN ================= */}
        <main className="flex-1 h-full overflow-y-auto p-6 md:p-10 flex flex-col items-center justify-start z-10 custom-scrollbar">
          
          {jurnalDikirim ? (
            /* TAMPILAN JIKA REFELEKSI SELESAI */
            <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-6 my-auto shadow-xl">
              <div className="inline-flex rounded-full bg-[#E2F9F3] p-4 border border-[#a6edd8] mb-2">
                <CheckCircle2 className="h-12 w-12 text-[#1D7A64]" />
              </div>
              <h2 className="font-display text-2xl font-extrabold text-[#3B368A]">Pilihan Sikap Berhasil Divalidasi!</h2>
              <p className="text-xs font-semibold text-slate-500 max-w-md mx-auto leading-relaxed">
                Refleksi afektif digital kelompokmu telah terekam. Sistem siap membuka gerbang evaluasi kognitif akhir.
              </p>
              
              <button onClick={() => router.push("/student/post-test")} className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[#3B368A] hover:bg-[#2A2663] px-8 py-3.5 text-xs font-bold uppercase text-white shadow-md transition-all">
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
                  <h2 className="text-2xl font-extrabold text-[#3B368A] font-display tracking-tight">Langkah 4: Jurnal Refleksi Afektif &amp; Validasi Kelompok</h2>
                  <p className="text-xs font-semibold text-slate-500 mt-1">Penilaian Sikap Instan (Indikator Afektif A5). Pilih opsi yang paling sesuai dengan kelompokmu.</p>
                </div>
                <span className="self-start sm:self-center bg-amber-100 text-amber-800 px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border border-amber-200 shadow-sm">1-Tap Assessment</span>
              </div>

              {/* Banner Peringatan Notulen/LKPD */}
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-5 rounded-2xl shadow-md flex items-center gap-4 text-left border border-slate-700">
                <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center text-slate-900 font-bold shrink-0 shadow-sm">📢</div>
                <div>
                  <h4 className="text-xs font-extrabold text-amber-400 uppercase tracking-wide">Tugas Penting Notulen Kelompok:</h4>
                  <p className="text-[11px] text-slate-300 leading-relaxed mt-0.5">
                    Pastikan seluruh data pengamatan fisik pada lembar **LKPD Fisik** cetak di atas mejamu sudah terisi lengkap sebelum menekan tombol verifikasi hijau di bawah!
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
              <footer className="w-full flex items-center justify-between py-4 border-t border-slate-200/60 mt-2">
                <button type="button" onClick={() => router.push("/student/virtual-lab")} className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#3B368A] transition-colors">
                  <ArrowLeft className="h-4 w-4" />
                  <span>KEMBALI KE LAB</span>
                </button>
                
                <button 
                  type="button"
                  onClick={handleSubmitJurnal}
                  disabled={loading}
                  className="bg-[#1D7A64] hover:bg-[#155B4A] text-white px-6 py-3 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all uppercase tracking-wider animate-[pulse_3s_infinite]"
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