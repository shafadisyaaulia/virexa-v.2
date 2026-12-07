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
  Heart
} from "lucide-react";

// Struktur Tipe Data Soal
type Soal = {
  id: number;
  pertanyaan: string;
  opsi: string[];
  jawabanBenar: number;
  penjelasan: string;
  fallbackEmoji: string;
  imageSrc?: string; // Opsional: Hanya dirender jika ada link gambar
};

// ================= DAFTAR SOAL MENGGUNAKAN FILE LOKAL =================
const DAFTAR_SOAL: Soal[] = [
  {
    id: 1,
    pertanyaan: "Suatu larutan memiliki rasa masam dan dapat mengubah warna kertas lakmus biru menjadi merah. Larutan tersebut bersifat...",
    opsi: ["Asam", "Basa", "Netral", "Garam"],
    jawabanBenar: 0, 
    penjelasan: "Ciri khas asam adalah memiliki rasa masam dan memerahkan kertas lakmus biru.",
    fallbackEmoji: "🧪",
    imageSrc: "/images/soal1.png"
  },
  {
    id: 2,
    pertanyaan: "Berikut ini yang merupakan ciri khas larutan basa adalah...",
    opsi: [
      "Terasa masam dan licin", 
      "Terasa pahit dan licin", 
      "Tidak berasa dan berbau tajam", 
      "Terasa asin dan bening"
    ],
    jawabanBenar: 1, 
    penjelasan: "Larutan basa secara umum memiliki rasa pahit dan terasa licin ketika terkena kulit.",
    fallbackEmoji: "🧼"
  },
  {
    id: 3,
    pertanyaan: "Skala pH digunakan untuk menyatakan derajat keasaman suatu larutan, dengan rentang...",
    opsi: ["0 sampai 7", "0 sampai 10", "0 sampai 14", "1 sampai 100"],
    jawabanBenar: 2, 
    penjelasan: "Skala pH standar yang digunakan secara ilmiah berkisar antara angka 0 hingga 14.",
    fallbackEmoji: "📊",
  },
  {
    id: 4,
    pertanyaan: "Alat atau bahan berikut yang biasa digunakan untuk mengetahui apakah suatu larutan bersifat asam atau basa adalah...",
    opsi: ["Termometer", "Kertas lakmus", "Gelas ukur", "Neraca"],
    jawabanBenar: 1, 
    penjelasan: "Kertas lakmus merupakan indikator asam-basa praktis yang akan berubah warna sesuai sifat derajat keasaman zat.",
    fallbackEmoji: "🧫"
  },
  {
    id: 5,
    pertanyaan: "Contoh bahan berikut yang bersifat asam dalam kehidupan sehari-hari adalah...",
    opsi: ["Sabun mandi", "Air kapur", "Air jeruk nipis", "Deterjen"],
    jawabanBenar: 2, 
    penjelasan: "Air jeruk nipis mengandung asam sitrat alami, sementara sabun, air kapur, dan deterjen bersifat basa.",
    fallbackEmoji: "🍋",
  }
];

export default function PreTestPage() {
  const router = useRouter();
  const [studentInfo, setStudentInfo] = useState<{ namaKelompok?: string; nama?: string; nis: string; kelas?: string } | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [jawabanSiswa, setJawabanSiswa] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [testSelesai, setTestSelesai] = useState(false);
  const [skorAkhir, setSkorAkhir] = useState(0);
  const [sudahPernahTes, setSudahPernahTes] = useState(false);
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

      const hasPre = parsed.skorPretest !== undefined || parsed.preTestScore !== undefined;
      if (hasPre) {
        const score = parsed.skorPretest ?? parsed.preTestScore;
        setSkorAkhir(score);
        setTestSelesai(true);
        setSudahPernahTes(true);
      }

      setStepStatus({
        identity: Boolean(parsed.nis && (parsed.nama || parsed.namaKelompok)),
        preTest: hasPre,
        virtualLab: Boolean(parsed.labSelesai || parsed.virtualLabCompleted),
        jurnalRefleksi: Boolean(parsed.jurnalRefleksiSelesai || parsed.lkpdSubmitted),
        postTest: parsed.skorPosttest !== undefined || parsed.postTestScore !== undefined,
      });

      // Sinkronisasi data akurat dari MongoDB server
      if (parsed.nis) {
        fetch(`/api/student/session?nis=${parsed.nis}`)
          .then((res) => res.json())
          .then((data) => {
            if (data?.progress) {
              const p = data.progress;
              const serverPre = p.preTestScore;
              if (serverPre !== undefined) {
                setSkorAkhir(serverPre);
                setTestSelesai(true);
                setSudahPernahTes(true);
                setStepStatus((prev) => ({
                  ...prev,
                  identity: true,
                  preTest: true,
                  virtualLab: Boolean(p.virtualLabCompleted),
                  jurnalRefleksi: Boolean(p.lkpdScore !== undefined),
                  postTest: p.postTestScore !== undefined,
                }));
                localStorage.setItem("virexa_student_session", JSON.stringify({
                  ...parsed,
                  skorPretest: serverPre,
                  preTestScore: serverPre,
                }));
              }
            }
          })
          .catch((err) => console.warn("Sync pre-test session error:", err));
      }
    } else {
      router.push("/student/identity");
    }
  }, [router]);

  const handlePilihOpsi = (soalId: number, opsiIdx: number) => {
    if (testSelesai || sudahPernahTes) return;
    setJawabanSiswa((prev) => ({ ...prev, [soalId]: opsiIdx }));
  };

  const handleNext = () => {
    if (currentIdx < DAFTAR_SOAL.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentIdx > 0) {
      setCurrentIdx((prev) => prev - 1);
    } else {
      router.push("/student/identity");
    }
  };

  const handleSubmit = async () => {
    if (Object.keys(jawabanSiswa).length < DAFTAR_SOAL.length || sudahPernahTes || testSelesai) return;

    setLoading(true);
    let jumlahBenar = 0;
    DAFTAR_SOAL.forEach((soal) => {
      if (jawabanSiswa[soal.id] === soal.jawabanBenar) {
        jumlahBenar += 1;
      }
    });

    const skor = Math.round((jumlahBenar / DAFTAR_SOAL.length) * 100);
    setSkorAkhir(skor);
    setSudahPernahTes(true);
    setStepStatus((prev) => ({ ...prev, preTest: true }));

    try {
      const session = localStorage.getItem("virexa_student_session");
      if (session) {
        const parsed = JSON.parse(session);
        localStorage.setItem("virexa_student_session", JSON.stringify({
          ...parsed,
          skorPretest: skor,
          preTestScore: skor,
        }));
      }

      await fetch("/api/tests/pre", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nis: studentInfo?.nis,
          skorPretest: skor,
        }),
      });
    } catch (error) {
      console.error("Gagal menyimpan hasil pre-test:", error);
    } finally {
      setLoading(false);
      setTestSelesai(true);
    }
  };

  const currentSoal = DAFTAR_SOAL[currentIdx];
  const progressPercent = ((currentIdx + 1) / DAFTAR_SOAL.length) * 100;
  const isOptionSelected = jawabanSiswa[currentSoal.id] !== undefined;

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
        
        {/* ================= LEFT SIDEBAR (5 LANGKAH DENGAN INDIKATOR CENTANG DATABASE) ================= */}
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

              {/* 2. Pre-Test (SESI AKTIF) */}
              <div className="relative overflow-hidden bg-gradient-to-r from-[#E8E5FF] to-[#DCD7FF] text-[#3B368A] font-extrabold rounded-xl px-4 py-3 flex items-center justify-between border border-[#C9BFFF] shadow-md shadow-[#3B368A]/5 transition-all cursor-default">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#3B368A]" />
                <div className="flex items-center gap-3 pl-1">
                  <HelpCircle className="h-4 w-4 text-[#3B368A] stroke-[2.5]" />
                  <span className="text-xs tracking-wider">2. Pre-Test</span>
                </div>
                {stepStatus.preTest ? (
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-white font-bold text-[11px] flex items-center justify-center shadow-sm">✓</span>
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[#3B368A] animate-[pulse_2s_infinite]" />
                )}
              </div>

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

              {/* 4. Jurnal Refleksi */}
              <button onClick={() => router.push("/student/jurnal-refleksi")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center justify-between transition-all text-left font-semibold">
                <div className="flex items-center gap-3">
                  <Heart className="h-4 w-4 text-slate-400" />
                  <span className="text-xs tracking-wider">4. Jurnal Refleksi</span>
                </div>
                {stepStatus.jurnalRefleksi && (
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px] flex items-center justify-center border border-emerald-300 shadow-sm">✓</span>
                )}
              </button>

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
          
          {testSelesai ? (
            /* LAYER TAMPILAN JIKA KUIS SELESAI / TERKUNCI (HANYA 1X PENGISIAN) */
            <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-6 my-auto shadow-xl shadow-slate-200/50">
              <div className="inline-flex rounded-full bg-[#E2F9F3] p-4 border border-[#a6edd8] mb-2">
                <CheckCircle2 className="h-12 w-12 text-[#1D7A64]" />
              </div>
              <h2 className="font-display text-2xl font-extrabold text-[#3B368A]">
                {sudahPernahTes ? "Pre-Test Telah Diselesaikan (Terkunci 1x)" : "Hasil Pre-Test Berhasil Disimpan!"}
              </h2>
              <p className="text-xs text-slate-500 font-medium max-w-md mx-auto leading-relaxed">
                Jawaban dan skor Anda telah tersimpan secara permanen di database penelitian VIREXA. Sesuai metodologi penelitian, tes diagnostik ini hanya dapat diisi satu kali untuk menjaga validitas data.
              </p>
              <div className="max-w-sm mx-auto bg-slate-50 border border-slate-200 rounded-2xl p-6 text-left space-y-3 shadow-sm">
                <div className="flex justify-between border-b border-slate-200/60 pb-2 text-xs">
                  <span className="text-slate-500 font-bold uppercase">Nama / Kelompok:</span>
                  <span className="text-slate-800 font-extrabold">{studentInfo?.namaKelompok || studentInfo?.nama || "Sains"}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/60 pb-2 text-xs">
                  <span className="text-slate-500 font-bold uppercase">Skor Diagnostik:</span>
                  <span className="text-[#3B368A] font-black text-sm">{skorAkhir} / 100 Pt</span>
                </div>
                <div className="flex justify-between pt-1 text-xs items-center">
                  <span className="text-slate-500 font-bold uppercase">Status Database:</span>
                  <span className="text-emerald-700 font-black text-[11px] flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Tersimpan Permanen (1x)
                  </span>
                </div>
              </div>
              <div className="pt-2">
                <button onClick={() => router.push("/student/virtual-lab")} className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 px-8 py-3.5 text-xs font-bold uppercase text-white shadow-lg shadow-indigo-200 transition-all">
                  <span>Lanjut ke Langkah 3: Virtual Lab</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          ) : (
            /* LAYER TAMPILAN LEMBAR KERJA KUIS */
            <div className="w-full max-w-4xl flex flex-col gap-6">
              
              <div className="text-left w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#3B368A] font-display tracking-tight">Langkah 2: Pre-Test Diagnostik</h2>
                  <p className="text-xs font-semibold text-slate-500 mt-1">Uji pemahaman dasar teoritis mengenai karakteristik zat asam dan basa.</p>
                </div>
                <span className="self-start sm:self-center bg-[#E2F9F3] text-[#1D7A64] px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border border-[#a6edd8] shadow-sm">Tingkat: Dasar (C1–C2)</span>
              </div>

              {/* Progress Tracker Horizontal */}
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80 text-left">
                <div className="flex justify-between items-center mb-2.5">
                  <span className="text-[10px] font-bold text-[#3B368A] uppercase tracking-wider">Progress Lembar Kerja</span>
                  <span className="text-xs font-bold text-slate-600">Pertanyaan {currentIdx + 1} dari {DAFTAR_SOAL.length}</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-[#3B368A] to-indigo-400 h-full rounded-full transition-all duration-300" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>

              {/* Grid Soal & Info Samping */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                
                {/* Blok Card Soal */}
                <div className="md:col-span-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-md relative overflow-hidden flex flex-col justify-between text-left gap-4">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-[#3B368A]" />
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-[#3B368A]">
                      <span className="text-sm">{currentSoal.fallbackEmoji}</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pertanyaan Teoretis</span>
                    </div>
                    <h3 className="font-display text-sm md:text-base font-bold text-slate-800 leading-relaxed">
                      {currentSoal.pertanyaan}
                    </h3>
                  </div>

                  {/* ELEMENT AREA GAMBAR KONDISIONAL (KONTEKSTUAL BANGET) */}
                  {currentSoal.imageSrc && (
                    <div className="w-full aspect-[21/9] rounded-2xl bg-slate-50 flex items-center justify-center relative overflow-hidden border border-slate-200 mt-2 group/img">
                      <img 
                        src={currentSoal.imageSrc} 
                        alt="Visualisasi Materi" 
                        className="w-full h-full object-cover opacity-95 transition-transform duration-700 ease-out group-hover/img:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 to-transparent pointer-events-none" />
                      <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm border border-slate-200 text-[#3B368A] px-2.5 py-1 rounded-md text-[9px] font-extrabold uppercase tracking-wide shadow-sm">
                        Media Visual {currentSoal.fallbackEmoji}
                      </span>
                    </div>
                  )}
                </div>

                {/* Info Panel Samping */}
                <div className="md:col-span-4 flex flex-col gap-4 justify-between">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-2 text-left h-full justify-center">
                    <span className="text-[10px] font-bold uppercase text-[#3B368A] tracking-wider">Instruksi Pengisian:</span>
                    <p className="text-[11px] font-semibold text-slate-500 leading-relaxed">Pilihlah satu opsi jawaban terbaik bersama rekan sekelompokmu untuk mengunci poin penilaian.</p>
                  </div>
                </div>
              </div>

              {/* Grid Pilihan Jawaban A, B, C, D */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentSoal.opsi.map((opsi, oIdx) => {
                  const isSelected = jawabanSiswa[currentSoal.id] === oIdx;
                  const labelLetter = String.fromCharCode(65 + oIdx);
                  
                  return (
                    <button
                      key={oIdx}
                      onClick={() => handlePilihOpsi(currentSoal.id, oIdx)}
                      className={`flex items-center justify-between p-4 bg-white border-2 rounded-xl transition-all text-left group ${
                        isSelected 
                          ? "border-[#3B368A] bg-[#E8E5FF]/30 shadow-sm"
                          : "border-transparent border-slate-200 hover:border-slate-300 hover:-translate-y-0.5 shadow-sm"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xs transition-colors shrink-0 ${
                          isSelected ? "bg-[#3B368A] text-white" : "bg-slate-50 text-[#3B368A] group-hover:bg-[#3B368A] group-hover:text-white"
                        }`}>
                          {labelLetter}
                        </div>
                        <span className="text-xs font-bold text-slate-700">{opsi}</span>
                      </div>
                      <CheckCircle2 className={`h-4 w-4 text-[#3B368A] shrink-0 transition-opacity ${isSelected ? "opacity-100" : "opacity-0"}`} />
                    </button>
                  );
                })}
              </div>

              {/* Footer Navigasi Kontrol */}
              <footer className="w-full flex items-center justify-between py-4 border-t border-slate-200/60 mt-2">
                <button type="button" onClick={handleBack} className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#3B368A] transition-colors">
                  <ArrowLeft className="h-4 w-4" />
                  <span>KEMBALI</span>
                </button>
                
                <button 
                  type="button"
                  onClick={handleNext}
                  disabled={!isOptionSelected || loading}
                  className="bg-[#3B368A] hover:bg-[#2A2663] text-white px-6 py-3 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all group uppercase tracking-wider"
                >
                  <span>{currentIdx === DAFTAR_SOAL.length - 1 ? "Selesai & Kunci" : "Simpan & Lanjut"}</span>
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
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