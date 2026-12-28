"use client";

import React, { useState, useEffect } from "react";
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
  ChevronRight,
  ClipboardCheck,
  TrendingUp,
  RotateCcw,
  Home,
  Heart
} from "lucide-react";

// Import client
// Penyimpanan utama menggunakan MongoDB Single Source of Truth 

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
  },
  {
    id: 6,
    pertanyaan: "Larutan soda kue (pH 8,3) diuji menggunakan kertas lakmus merah dan biru. Perubahan warna yang tepat adalah...",
    opsi: [
      "Lakmus merah tetap merah, biru menjadi merah",
      "Lakmus merah menjadi biru, biru tetap biru",
      "Kedua kertas lakmus berubah menjadi putih",
      "Lakmus merah tetap merah, biru tetap biru"
    ],
    jawabanBenar: 1,
    penjelasan: "Larutan soda kue bersifat basa (pH > 7), sehingga mengubah kertas lakmus merah menjadi biru dan membiarkan lakmus biru tetap biru.",
    fallbackEmoji: "🔵"
  },
  {
    id: 7,
    pertanyaan: "Email gigi mulai berisiko terkikis jika sering terpapar larutan dengan pH di bawah 5,5. Manakah pasangan bahan yang paling berisiko mengikis email gigi?",
    opsi: [
      "Air murni (pH 7,0) dan susu sapi (pH 6,6)",
      "Putih telur (pH 8,0) dan larutan soda kue (pH 8,3)",
      "Air jeruk nipis (pH 2,2) dan minuman cola (pH 2,4)",
      "Susu kedelai (pH 7,0) dan tahu halus (pH 7,2)"
    ],
    jawabanBenar: 2,
    penjelasan: "Air jeruk nipis (pH 2,2) dan minuman cola (pH 2,4) berada jauh di bawah batas kritis email gigi (pH 5,5).",
    fallbackEmoji: "🦷"
  },
  {
    id: 8,
    pertanyaan: "Manakah contoh bahan berikut yang bersifat netral dengan nilai pH sekitar 7,0?",
    opsi: ["Cuka apel", "Jus jeruk", "Saus tomat", "Air murni"],
    jawabanBenar: 3,
    penjelasan: "Air murni memiliki pH 7,0 sehingga tergolong larutan netral (tidak asam dan tidak basa).",
    fallbackEmoji: "💧"
  },
  {
    id: 9,
    pertanyaan: "Jika air jeruk nipis (asam, pH 2,2) dicampurkan dengan larutan soda kue (basa, pH 8,3) di tabung reaksi virtual, perubahan pH campuran yang paling tepat adalah...",
    opsi: [
      "Lebih tinggi dari 2,2 dan lebih rendah dari 8,3",
      "Turun jauh di bawah 2,2 menjadi lebih asam",
      "Naik jauh di atas 8,3 menjadi lebih basa",
      "Tetap sama persis 2,2 karena tidak bereaksi"
    ],
    jawabanBenar: 0,
    penjelasan: "Pencampuran zat asam dan basa saling menetralkan sebagian, sehingga pH campuran berada di antara nilai pH kedua bahan tersebut.",
    fallbackEmoji: "⚗️"
  },
  {
    id: 10,
    pertanyaan: "Untuk mengurangi risiko paparan asam berlebih pada email gigi setelah meminum jus jeruk (pH 3,7), tindakan yang paling tepat berdasarkan konsep pH adalah...",
    opsi: [
      "Langsung meminum minuman cola (pH 2,4)",
      "Menambahkan cuka apel (pH 3,1) agar pH naik",
      "Membilas mulut dengan air murni (pH 7,0) untuk membantu menetralkan sisa asam",
      "Membiarkan saja karena jus jeruk bersifat basa"
    ],
    jawabanBenar: 2,
    penjelasan: "Air murni bersifat netral (pH 7,0) sehingga membantu membilas dan menurunkan tingkat keasaman di permukaan email gigi.",
    fallbackEmoji: "🛡️"
  }
];

export default function PostTestPage() {
  const router = useRouter();
  const [studentInfo, setStudentInfo] = useState<{ nama?: string; namaKelompok?: string; nis: string; kelas?: string; skorPretest?: number; preTestScore?: number } | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [jawabanSiswa, setJawabanSiswa] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [testSelesai, setTestSelesai] = useState(false);
  const [sudahPernahTes, setSudahPernahTes] = useState(false);
  
  // States Hasil Evaluasi Akhir
  const [skorPostTest, setSkorPostTest] = useState(0);
  const [skorPreTest, setSkorPreTest] = useState(0);
  const [learningGain, setLearningGain] = useState(0);
  const [gainKategori, setGainKategori] = useState("Rendah");
  const [stepStatus, setStepStatus] = useState({
    identity: false,
    preTest: false,
    virtualLab: false,
    postTest: false,
  });

  // Load session lokal siswa & sinkronisasi ground-truth dari database
  useEffect(() => {
    const session = localStorage.getItem("virexa_student_session");
    if (session) {
      const parsed = JSON.parse(session);
      setStudentInfo(parsed);
      const pre = parsed.skorPretest ?? parsed.preTestScore ?? 0;
      setSkorPreTest(pre);

      const hasPost = parsed.skorPosttest !== undefined || parsed.skorPostTest !== undefined || parsed.postTestScore !== undefined;
      if (hasPost) {
        const finalPost = parsed.skorPosttest ?? parsed.skorPostTest ?? parsed.postTestScore;
        setSkorPostTest(finalPost);
        setTestSelesai(true);
        setSudahPernahTes(true);
        if (parsed.learningGain !== undefined) {
          setLearningGain(Number(parsed.learningGain));
          setGainKategori(parsed.gainKategori || "Tinggi");
        }
      }

      setStepStatus({
        identity: Boolean(parsed.nis && (parsed.nama || parsed.namaKelompok)),
        preTest: parsed.skorPretest !== undefined || parsed.preTestScore !== undefined,
        virtualLab: Boolean(parsed.labSelesai || parsed.virtualLabCompleted),
        postTest: hasPost,
      });

      if (parsed.nis) {
        fetch(`/api/student/session?nis=${parsed.nis}`)
          .then((res) => res.json())
          .then((data) => {
            if (data?.progress) {
              const p = data.progress;
              if (p.preTestScore !== undefined) {
                setSkorPreTest(p.preTestScore);
              }
              if (p.postTestScore !== undefined) {
                setSkorPostTest(p.postTestScore);
                setTestSelesai(true);
                setSudahPernahTes(true);
                if (p.learningGain !== undefined || p.nGain !== undefined) {
                  setLearningGain(p.learningGain ?? p.nGain ?? 0);
                }
              }
              setStepStatus({
                identity: true,
                preTest: p.preTestScore !== undefined,
                virtualLab: Boolean(p.virtualLabCompleted),
                postTest: p.postTestScore !== undefined,
              });
            }
          })
          .catch((err) => console.warn("Sync post-test session error:", err));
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

  const handleSubmit = async () => {
    if (Object.keys(jawabanSiswa).length < DAFTAR_SOAL.length || sudahPernahTes || testSelesai) return;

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
    setSudahPernahTes(true);
    setStepStatus((prev) => ({ ...prev, postTest: true }));

    // 2. Kalkulasi Hake's Normalized Learning Gain
    let gain = 0;
    let kategori = "Tetap/Menurun";

    if (skorAkhir > skorPreTest) {
      if (skorPreTest === 100) {
        gain = 0;
        kategori = "Sempurna";
      } else {
        gain = (skorAkhir - skorPreTest) / (100 - skorPreTest);
        if (gain > 0.7) kategori = "Tinggi";
        else if (gain >= 0.3) kategori = "Sedang";
        else kategori = "Rendah";
      }
    } else if (skorAkhir === skorPreTest && skorAkhir === 100) {
        kategori = "Konsisten Sempurna";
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
          postTestScore: skorAkhir,
          learningGain: gain.toFixed(2),
          gainKategori: kategori,
          status: "Lulus"
        }));
      }

      // 3. Payload Kirim ke MongoDB Server VIREXA (Single Source of Truth)
      const currentNis = studentInfo?.nis || parsedData.nis || `SISWA_${Date.now()}`;
      const currentNama = studentInfo?.nama || parsedData.namaKelompok || "Siswa";
      const currentKelas = studentInfo?.kelas || parsedData.kelas || "VII";
      const currentSessionId = parsedData.sessionId || `SESS_${currentNis}_${Date.now()}`;

      // Susun rincian jawaban per soal
      const detailedAnswers = DAFTAR_SOAL.map((soal) => {
        const userAns = jawabanSiswa[soal.id] ?? -1;
        return {
          questionId: soal.id,
          questionText: soal.pertanyaan,
          selectedAnswer: userAns,
          selectedText: userAns >= 0 ? soal.opsi[userAns] : "Tidak dijawab",
          correctAnswer: soal.jawabanBenar,
          isCorrect: userAns === soal.jawabanBenar,
        };
      });

      const response = await fetch("/api/tests/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nis: currentNis,
          nama: currentNama,
          kelas: currentKelas,
          sessionId: currentSessionId,
          skorPosttest: skorAkhir,
          totalQuestions: DAFTAR_SOAL.length,
          correctAnswers: jumlahBenar,
          answers: detailedAnswers,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Gagal menyimpan post-test ke server");
      }
    } catch (error) {
      console.error("Gagal mengirim post-test:", error);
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
      
      {/* Background Ornamen Halus Gaya Claude */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="animate-claude-float absolute -top-20 left-[15%] w-[520px] h-[520px] bg-indigo-200/35 rounded-full blur-[120px]" />
        <div className="animate-claude-float-delayed absolute bottom-[-10%] right-[12%] w-[440px] h-[440px] bg-emerald-200/30 rounded-full blur-[110px]" />
      </div>

      {/* Top Header Navigation (Tanpa Sidebar Kiri) */}
      <header className="flex justify-between items-center w-full px-6 h-16 z-50 bg-white/90 backdrop-blur-md border-b border-indigo-100 shadow-sm shrink-0">
        <button type="button" onClick={() => router.push("/")} className="flex items-center gap-2 hover:opacity-90 transition-opacity">
          <img src="/images/virexa-logo.png" alt="VIREXA Logo" className="h-9 w-auto object-contain" />
        </button>
        <div className="hidden lg:block">
          <StudentTopStepper activeStep="postTest" stepStatus={stepStatus} hasSession={true} compact />
        </div>
        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline-block text-xs font-bold text-[#2a1a4a]">{studentInfo?.nama || studentInfo?.namaKelompok || "Siswa"}</span>
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#6546f0] to-[#5b3fe0] flex items-center justify-center text-[#ffd23f] shadow-sm">
            <User className="h-4 w-4" />
          </div>
        </div>
      </header>
      <div className="lg:hidden z-30 bg-white/60 border-b border-slate-200/60">
        <StudentTopStepper activeStep="postTest" stepStatus={stepStatus} hasSession={true} compact />
      </div>

      {/* Layout Utama Full-Width */}
      <div className="flex flex-1 relative overflow-hidden">
        <main className="flex-1 h-full overflow-y-auto p-6 md:p-10 flex flex-col items-center justify-start z-10 custom-scrollbar">
          
          {testSelesai ? (
            /* DASHBOARD KELULUSAN & HASIL AKHIR (TERKUNCI 1X PENGISIAN) */
            <div className="w-full max-w-3xl bg-white rounded-[2rem] border border-indigo-100 p-8 text-center space-y-6 my-auto shadow-xl shadow-indigo-500/10">
              <div className="bg-gradient-to-br from-[#6546f0] via-[#5b3fe0] to-[#2a1a4a] p-8 rounded-3xl text-white relative overflow-hidden text-center shadow-lg">
                <Award className="h-16 w-16 mx-auto text-[#ffd23f] mb-3 animate-bounce" />
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 text-[#ffd23f] rounded-full text-[10px] font-black uppercase tracking-wider mb-2 border border-white/25">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#ffd23f]" />
                  Post-Test Selesai &amp; Terkunci Permanen (1x)
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight mb-1">Eksperimen VIREXA Tuntas!</h1>
                <p className="text-xs text-white/85 max-w-md mx-auto leading-relaxed">
                  Selamat <span className="font-bold text-white">{studentInfo?.nama || studentInfo?.namaKelompok || "Siswa"}</span>! Seluruh rangkaian blended learning laboratorium virtual materi Asam &amp; Basa telah tersimpan di database penelitian.
                </p>
              </div>

              {/* Score Grid Container */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col items-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Skor Pre-Test</span>
                  <span className="text-2xl font-extrabold text-slate-800">{skorPreTest}</span>
                  <span className="text-[9px] font-semibold text-emerald-600 flex items-center gap-0.5 mt-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Terkunci 1x
                  </span>
                </div>
                <div className="bg-[#E8E5FF] p-4 rounded-2xl border border-[#C9BFFF] flex flex-col items-center shadow-inner">
                  <span className="text-[10px] font-bold text-[#3B368A] uppercase tracking-wider mb-0.5">Skor Post-Test</span>
                  <span className="text-4xl font-extrabold text-[#3B368A]">{skorPostTest}</span>
                  <span className="text-[9px] font-bold text-[#3B368A]/70 flex items-center gap-0.5 mt-1">
                    <CheckCircle2 className="w-3 h-3 text-[#3B368A]" /> Terkunci 1x
                  </span>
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
                    Data digital telah dikunci ke Database Server MongoDB VIREXA. Jika Guru meminta lembar LKPD cetak, mohon segera <strong className="text-amber-950">kumpulkan laporan hasil praktikum</strong> kepada Guru pengampu di depan kelas.
                  </p>
                </div>
              </div>

              {/* Tombol Kontrol Aksi Akhir */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => router.push("/student/sus")}
                  className="w-full sm:w-auto px-7 py-3.5 bg-[#ffd23f] hover:bg-amber-300 text-[#2a1a4a] font-extrabold rounded-full text-xs shadow-lg shadow-amber-400/30 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                >
                  <Sparkles className="h-4 w-4" /> Lanjut Isi Angket SUS (10 Pertanyaan) →
                </button>
                <button onClick={handleSelesaiTotal} className="w-full sm:w-auto px-6 py-3.5 bg-white text-[#2a1a4a] border border-indigo-200 font-bold rounded-full text-xs hover:bg-indigo-50 transition-all flex items-center justify-center gap-2">
                  <Home className="h-4 w-4" /> Kembali ke Beranda
                </button>
              </div>
            </div>
          ) : (
            /* KUIS WIZARD POST-TEST */
            <div className="w-full max-w-4xl flex flex-col gap-6">
              
              <div className="text-left w-full">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-[#5b3fe0] rounded-full text-[10px] font-extrabold uppercase tracking-widest mb-2 border border-indigo-200 shadow-sm">
                  <TrendingUp className="h-3 w-3" /> Evaluasi Kompetensi Akhir
                </div>
                <h2 className="text-2xl font-extrabold text-[#2a1a4a] font-display tracking-tight">Langkah 4: <span className="text-[#5b3fe0]">Post-Test Kognitif</span></h2>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  Ukur tingkat peningkatan pemahaman konsep teoretismu setelah melewati tahap praktikum laboratorium virtual.
                </p>
              </div>

              {/* Progress Tracker Progress Bar */}
              <div className="bg-white p-5 rounded-3xl shadow-sm border border-indigo-100 text-left">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-extrabold text-[#5b3fe0] uppercase tracking-wider">Progress Kuis</span>
                  <span className="text-xs font-bold text-[#2a1a4a]">Soal {currentIdx + 1} dari {DAFTAR_SOAL.length}</span>
                </div>
                <div className="w-full h-2.5 bg-indigo-100/70 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-[#6546f0] to-[#5b3fe0] h-full rounded-full transition-all duration-300" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>

              {/* Area Pertanyaan & Media Gambar Kondisional */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-md border border-indigo-100 relative overflow-hidden flex flex-col text-left gap-4">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-[#6546f0] to-[#5b3fe0]" />
                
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
                      className={`flex items-center justify-between p-4 bg-white border-2 rounded-2xl transition-all text-left group ${
                        isSelected 
                          ? "border-[#5b3fe0] bg-indigo-50/70 shadow-sm"
                          : "border-indigo-100 hover:border-indigo-300 hover:-translate-y-0.5 shadow-sm"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-xs transition-colors shrink-0 ${
                          isSelected ? "bg-[#5b3fe0] text-[#ffd23f]" : "bg-indigo-50 text-[#5b3fe0] group-hover:bg-[#5b3fe0] group-hover:text-white"
                        }`}>
                          {labelLetter}
                        </div>
                        <span className="text-xs font-bold text-[#2a1a4a]">{opsi}</span>
                      </div>
                      
                      <CheckCircle2 className={`h-4 w-4 text-[#5b3fe0] shrink-0 transition-opacity ${isSelected ? "opacity-100" : "opacity-0"}`} />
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
                  className="bg-gradient-to-r from-[#6546f0] to-[#5b3fe0] hover:brightness-105 text-white px-7 py-3.5 rounded-full text-xs font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all uppercase tracking-wider w-full sm:w-auto"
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