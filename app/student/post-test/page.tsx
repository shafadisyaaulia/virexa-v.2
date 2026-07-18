"use client";

import React, { useState, useEffect } from "react";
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
  ChevronRight,
  ClipboardCheck,
  TrendingUp,
  RotateCcw,
  Home,
  Heart
} from "lucide-react";

// Import client Supabase yang sudah terintegrasi
import { supabase } from "@/lib/supabase"; 

// Struktur Tipe Data Soal (Sinkron dengan Pre-Test)
type Soal = {
  id: number;
  pertanyaan: string;
  opsi: string[];
  jawabanBenar: number;
  penjelasan: string;
  fallbackEmoji: string;
  imageSrc?: string; 
};

// ================= DAFTAR SOAL SINKRON 100% DENGAN PRE-TEST =================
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
    fallbackEmoji: "📊"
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
    fallbackEmoji: "🍋"
  }
];

export default function PostTestPage() {
  const router = useRouter();
  const [studentInfo, setStudentInfo] = useState<{ nama: string; nis: string; kelas: string; skorPretest?: number } | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [jawabanSiswa, setJawabanSiswa] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [testSelesai, setTestSelesai] = useState(false);
  
  // States Hasil Evaluasi Akhir
  const [skorPostTest, setSkorPostTest] = useState(0);
  const [skorPreTest, setSkorPreTest] = useState(0);
  const [learningGain, setLearningGain] = useState(0);
  const [gainKategori, setGainKategori] = useState("Rendah");

  // Load session lokal siswa
  useEffect(() => {
    const session = localStorage.getItem("virexa_student_session");
    if (session) {
      const parsed = JSON.parse(session);
      setStudentInfo(parsed);
      setSkorPreTest(parsed.skorPretest || 0);
    } else {
      router.push("/student/identity");
    }
  }, [router]);

  const handlePilihOpsi = (soalId: number, opsiIdx: number) => {
    if (testSelesai) return;
    setJawabanSiswa((prev) => ({ ...prev, [soalId]: opsiIdx }));
  };

  const handleNext = () => {
    if (currentIdx < DAFTAR_SOAL.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    if (Object.keys(jawabanSiswa).length < DAFTAR_SOAL.length) return;

    setLoading(true);

    // 1. Hitung Skor Akhir Post-Test
    let jumlahBenar = 0;
    DAFTAR_SOAL.forEach((soal) => {
      if (jawabanSiswa[soal.id] === soal.jawabanBenar) {
        jumlahBenar += 1;
      }
    });

    const skorAkhir = Math.round((jumlahBenar / DAFTAR_SOAL.length) * 100);
    setSkorPostTest(skorAkhir);

    // 2. Kalkulasi Hake's Normalized Learning Gain
    let gain = 0;
    let kategori = "Tetap/Menurun";

    if (skorAkhir > skorPreTest) {
      if (skorPreTest === 100) {
        gain = 0;
        kategori = "Sempurna";
      } else {
        gain = (skorAkhir - skorPreTest) / (100 - skorPreTest);
        if (gain > 0.7) kategori = "Tinggi 🚀";
        else if (gain >= 0.3) kategori = "Sedang ⭐";
        else kategori = "Rendah 📈";
      }
    } else if (skorAkhir === skorPreTest && skorAkhir === 100) {
        kategori = "Konsisten Sempurna 🏆";
    }
    
    setLearningGain(gain);
    setGainKategori(kategori);

    try {
      const session = localStorage.getItem("virexa_student_session");
      let parsedData = {} as any;
      
      if (session) {
        parsedData = JSON.parse(session);
        
        localStorage.setItem("virexa_student_session", JSON.stringify({
          ...parsedData,
          skorPosttest: skorAkhir,
          learningGain: gain.toFixed(2),
          gainKategori: kategori,
          status: "Lulus"
        }));
      }

      // 3. Payload Kirim ke PostgreSQL Supabase
      const payload = {
        nama: studentInfo?.nama || parsedData.namaKelompok || "Siswa Tanpa Nama",
        kelas: studentInfo?.kelas || parsedData.kelas || "Tanpa Kelas",
        nilai_pre_test: skorPreTest,
        bahan_dicampur: parsedData.bahanDicampur || parsedData.bahan_dicampur || [], 
        ph_campuran_akhir: parsedData.pHCampuranAkhir || parsedData.ph_campuran_akhir || 7.0,
        nilai_post_test: skorAkhir
      };

      const { error } = await supabase
        .from('virexa_sessions')
        .insert([payload]);

      if (error) throw error;

      console.log("Berhasil menyimpan data evaluasi ke PostgreSQL Supabase!");

    } catch (error: any) {
      console.error("Gagal menyimpan hasil akhir ke Supabase:", error);
      alert(`Gagal mengirim nilai ke server guru: ${error.message || error}`);
    } finally {
      setLoading(false);
      setTestSelesai(true);
    }
  };

  const handleSelesaiTotal = () => {
    router.push("/");
  };

  const handleUlangiSesi = () => {
    localStorage.removeItem("virexa_student_session");
    router.push("/student/identity");
  };

  const currentSoal = DAFTAR_SOAL[currentIdx];
  const progressPercent = ((currentIdx + 1) / DAFTAR_SOAL.length) * 100;
  const isOptionSelected = jawabanSiswa[currentSoal.id] !== undefined;

  return (
    <div className="h-screen w-screen bg-[#F5F7FB] text-[#1E2538] flex flex-col font-sans relative overflow-hidden selection:bg-[#E8E5FF] selection:text-[#3B368A]">
      
      {/* Background Grid Pattern & Ornamen Blur */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-40 pointer-events-none z-0" />
      <div className="absolute bottom-0 right-[10%] w-[500px] h-[500px] bg-[#E8E5FF]/40 rounded-full blur-[120px] pointer-events-none z-0" />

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
        
        {/* ================= LEFT SIDEBAR (6-STEP STRUKTUR SINKRON PREMIUM) ================= */}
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

            {/* Navigasi List Menu - Diperbarui Menjadi 6 Item Terstruktur */}
            <div className="space-y-1.5 px-3">
              {/* 1. Identitas */}
              <button onClick={() => router.push("/student/identity")} className="w-full text-slate-400 hover:bg-slate-50 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold cursor-not-allowed" disabled>
                <User className="h-4 w-4 text-slate-300" />
                <span className="text-xs tracking-wider">1. Identitas</span>
              </button>

              {/* 2. Pre-Test */}
              <button onClick={() => router.push("/student/pre-test")} className="w-full text-slate-400 hover:bg-slate-50 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold cursor-not-allowed" disabled>
                <HelpCircle className="h-4 w-4 text-slate-300" />
                <span className="text-xs tracking-wider">2. Pre-Test</span>
              </button>

              {/* 3. Materials */}
              <button onClick={() => router.push("/student/materials")} className="w-full text-slate-400 hover:bg-slate-50 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold cursor-not-allowed" disabled>
                <BookOpen className="h-4 w-4 text-slate-300" />
                <span className="text-xs tracking-wider">3. Materials</span>
              </button>

              {/* 4. Virtual Lab */}
              <button onClick={() => router.push("/student/virtual-lab")} className="w-full text-slate-400 hover:bg-slate-50 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold cursor-not-allowed" disabled>
                <FlaskConical className="h-4 w-4 text-slate-300" />
                <span className="text-xs tracking-wider">4. Virtual Lab</span>
              </button>

              {/* 5. Jurnal Refleksi */}
              <button onClick={() => router.push("/student/jurnal-refleksi")} className="w-full text-slate-400 hover:bg-slate-50 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold cursor-not-allowed" disabled>
                <Heart className="h-4 w-4 text-slate-300" />
                <span className="text-xs tracking-wider">5. Jurnal Refleksi</span>
              </button>

              {/* 6. Post-Test (HALAMAN AKTIF BERGRADASI PREMIUM) */}
              <div className="relative overflow-hidden bg-gradient-to-r from-[#E8E5FF] to-[#DCD7FF] text-[#3B368A] font-extrabold rounded-xl px-4 py-3 flex items-center justify-between border border-[#C9BFFF] shadow-md shadow-[#3B368A]/5 transition-all cursor-default">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#3B368A]" />
                <div className="flex items-center gap-3 pl-1">
                  <Award className="h-4 w-4 text-[#3B368A] stroke-[2.5]" />
                  <span className="text-xs tracking-wider">6. Post-Test</span>
                </div>
                <Sparkles className="h-3.5 w-3.5 text-[#3B368A] animate-[pulse_2s_infinite]" />
              </div>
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
            /* DASHBOARD KELULUSAN & HASIL AKHIR */
            <div className="w-full max-w-3xl bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-6 my-auto shadow-xl">
              <div className="bg-[#3B368A] p-8 rounded-2xl text-white relative overflow-hidden text-center">
                <Award className="h-16 w-16 mx-auto text-amber-300 mb-3 animate-bounce" />
                <h1 className="text-2xl font-extrabold tracking-tight mb-1">Eksperimen Selesai!</h1>
                <p className="text-xs text-slate-200 max-w-md mx-auto leading-relaxed">
                  Selamat <span className="font-bold text-white">{studentInfo?.nama || "Siswa"}</span>! Rangkaian kognitif blended learning laboratorium virtual Asam &amp; Basa telah diselesaikan sepenuhnya.
                </p>
              </div>

              {/* Score Grid Container */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col items-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Skor Awal</span>
                  <span className="text-2xl font-extrabold text-slate-800">{skorPreTest}</span>
                  <span className="text-[9px] font-semibold text-slate-400">Pre-Test</span>
                </div>
                <div className="bg-[#E8E5FF] p-4 rounded-2xl border border-[#C9BFFF] flex flex-col items-center shadow-inner">
                  <span className="text-[10px] font-bold text-[#3B368A] uppercase tracking-wider mb-0.5">Skor Akhir</span>
                  <span className="text-4xl font-extrabold text-[#3B368A]">{skorPostTest}</span>
                  <span className="text-[9px] font-bold text-[#3B368A]/70">Post-Test</span>
                </div>
                <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 flex flex-col items-center">
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-0.5">Efektivitas (N-Gain)</span>
                  <span className="text-2xl font-extrabold text-emerald-600">{learningGain.toFixed(2)}</span>
                  <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full mt-1">{gainKategori}</span>
                </div>
              </div>

              {/* Pengingat Kertas LKPD Fisik */}
              <div className="bg-amber-50 border border-amber-200 p-5 rounded-2xl flex items-center gap-4 text-left">
                <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center shrink-0 border border-amber-200">
                  <ClipboardCheck className="h-6 w-6 text-amber-700" />
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-amber-900 uppercase tracking-wide">Pemberitahuan Penting:</h4>
                  <p className="text-[11px] text-amber-800 leading-relaxed mt-0.5">
                    Data digital telah dikunci ke Supabase. Sesuai kesepakatan blended lab, mohon perwakilan kelompok segera <strong className="text-amber-950">mengumpulkan cetakan lembar LKPD Fisik</strong> kepada Guru pengampu di depan kelas.
                  </p>
                </div>
              </div>

              {/* Tombol Kontrol Aksi Akhir */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button onClick={handleUlangiSesi} className="w-full sm:w-auto px-6 py-3 bg-white text-slate-600 border border-slate-200 font-bold rounded-xl text-xs hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                  <RotateCcw className="h-4 w-4" /> Ulangi Simulasi Kelas
                </button>
                <button onClick={handleSelesaiTotal} className="w-full sm:w-auto px-6 py-3 bg-[#3B368A] text-white font-bold rounded-xl text-xs shadow-md hover:bg-[#2A2663] transition-all flex items-center justify-center gap-2">
                  <Home className="h-4 w-4" /> Kembali ke Beranda
                </button>
              </div>
            </div>
          ) : (
            /* KUIS WIZARD POST-TEST */
            <div className="w-full max-w-4xl flex flex-col gap-6">
              
              <div className="text-left w-full">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold uppercase tracking-widest mb-2 border border-emerald-200 shadow-sm">
                  <TrendingUp className="h-3 w-3" /> Evaluasi Kompetensi Akhir
                </div>
                <h2 className="text-2xl font-extrabold text-[#3B368A] font-display tracking-tight">Langkah 6: Post-Test Kognitif</h2>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  Ukur tingkat peningkatan pemahaman konsep teoretismu setelah melewati tahap pembelajaran materi dan simulasi laboratorium virtual.
                </p>
              </div>

              {/* Progress Tracker Progress Bar */}
              <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200/60 text-left">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-bold text-[#3B368A] uppercase tracking-wider">Progress Kuis</span>
                  <span className="text-xs font-bold text-slate-500">Soal {currentIdx + 1} dari {DAFTAR_SOAL.length}</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-[#3B368A] to-emerald-400 h-full rounded-full transition-all duration-300" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>

              {/* Area Pertanyaan & Media Gambar Kondisional */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-md border border-slate-200/60 relative overflow-hidden flex flex-col text-left gap-4">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-[#3B368A]" />
                
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[#3B368A]">
                    <span className="text-sm">{currentSoal.fallbackEmoji}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pertanyaan Teoretis</span>
                  </div>
                  <h3 className="font-display text-sm md:text-base font-bold text-slate-800 leading-relaxed">
                    {currentSoal.pertanyaan}
                  </h3>
                </div>

                {/* ELEMENT AREA GAMBAR KONDISIONAL SINKRON */}
                {currentSoal.imageSrc && (
                  <div className="w-full aspect-[21/9] rounded-2xl bg-slate-50 flex items-center justify-center relative overflow-hidden border border-slate-200 mt-1 group/img">
                    <img 
                      src={currentSoal.imageSrc} 
                      alt="Visualisasi Evaluasi" 
                      className="w-full h-full object-cover opacity-95 transition-transform duration-700 ease-out group-hover/img:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 to-transparent pointer-events-none" />
                    <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm border border-slate-200 text-[#3B368A] px-2.5 py-1 rounded-md text-[9px] font-extrabold uppercase tracking-wide shadow-sm">
                      Media Visual {currentSoal.fallbackEmoji}
                    </span>
                  </div>
                )}
              </div>

              {/* Grid Opsi Pilihan Jawaban */}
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
                          : "border-slate-200 hover:border-slate-300 hover:-translate-y-0.5 shadow-sm"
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

              {/* Kontrol Navigasi Lanjut */}
              <div className="w-full flex items-center justify-end py-2">
                <button 
                  type="button"
                  onClick={handleNext}
                  disabled={!isOptionSelected || loading}
                  className="bg-[#3B368A] hover:bg-[#2A2663] text-white px-6 py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all uppercase tracking-wider w-full sm:w-auto"
                >
                  {loading ? (
                    <span>Memproses Analisis...</span>
                  ) : (
                    <>
                      <span>{currentIdx === DAFTAR_SOAL.length - 1 ? "Kunci & Hitung Hasil Akhir" : "Simpan & Lanjut Soal"}</span>
                      <ChevronRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>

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