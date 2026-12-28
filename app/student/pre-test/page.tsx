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
    fallbackEmoji: "🔵",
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
    fallbackEmoji: "🦷",
  },
  {
    id: 8,
    pertanyaan: "Manakah contoh bahan berikut yang bersifat netral dengan nilai pH sekitar 7,0?",
    opsi: ["Cuka apel", "Jus jeruk", "Saus tomat", "Air murni"],
    jawabanBenar: 3,
    penjelasan: "Air murni memiliki pH 7,0 sehingga tergolong larutan netral (tidak asam dan tidak basa).",
    fallbackEmoji: "💧",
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
    fallbackEmoji: "⚗️",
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
    fallbackEmoji: "🛡️",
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
          <StudentTopStepper activeStep="preTest" stepStatus={stepStatus} hasSession={true} compact />
        </div>
        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline-block text-xs font-bold text-[#2a1a4a]">{studentInfo?.nama || studentInfo?.namaKelompok || "Siswa"}</span>
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#6546f0] to-[#5b3fe0] flex items-center justify-center text-[#ffd23f] shadow-sm">
            <User className="h-4 w-4" />
          </div>
        </div>
      </header>
      <div className="lg:hidden z-30 bg-white/60 border-b border-slate-200/60">
        <StudentTopStepper activeStep="preTest" stepStatus={stepStatus} hasSession={true} compact />
      </div>

      {/* Layout Utama Full-Width */}
      <div className="flex flex-1 relative overflow-hidden">
        <main className="flex-1 h-full overflow-y-auto p-6 md:p-10 flex flex-col items-center justify-start z-10 custom-scrollbar">
          
          {testSelesai ? (
            /* LAYER TAMPILAN JIKA KUIS SELESAI / TERKUNCI (HANYA 1X PENGISIAN) */
            <div className="w-full max-w-2xl bg-white rounded-[2rem] border border-indigo-100 p-8 text-center space-y-6 my-auto shadow-xl shadow-indigo-500/10">
              <div className="inline-flex rounded-full bg-emerald-50 p-4 border border-emerald-200 mb-2">
                <CheckCircle2 className="h-12 w-12 text-emerald-600" />
              </div>
              <h2 className="font-display text-2xl font-extrabold text-[#2a1a4a]">
                {sudahPernahTes ? "Pre-Test Telah Diselesaikan (Terkunci 1x)" : "Hasil Pre-Test Berhasil Disimpan!"}
              </h2>
              <p className="text-xs text-slate-500 font-medium max-w-md mx-auto leading-relaxed">
                Jawaban dan skor Anda telah tersimpan secara permanen di database penelitian VIREXA. Sesuai metodologi penelitian, tes diagnostik ini hanya dapat diisi satu kali untuk menjaga validitas data.
              </p>
              <div className="max-w-sm mx-auto bg-indigo-50/60 border border-indigo-100 rounded-2xl p-6 text-left space-y-3 shadow-sm">
                <div className="flex justify-between border-b border-indigo-100 pb-2 text-xs">
                  <span className="text-slate-500 font-bold uppercase">Nama Siswa:</span>
                  <span className="text-[#2a1a4a] font-extrabold">{studentInfo?.nama || studentInfo?.namaKelompok || "Siswa"}</span>
                </div>
                <div className="flex justify-between border-b border-indigo-100 pb-2 text-xs">
                  <span className="text-slate-500 font-bold uppercase">Skor Diagnostik:</span>
                  <span className="text-[#5b3fe0] font-black text-sm">{skorAkhir} / 100 Pt</span>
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
                <button onClick={() => router.push("/student/virtual-lab")} className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#ffd23f] hover:bg-amber-300 px-8 py-3.5 text-xs font-extrabold uppercase text-[#2a1a4a] shadow-lg shadow-amber-400/30 transition-all hover:scale-[1.02]">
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
                  <h2 className="text-2xl font-extrabold text-[#2a1a4a] font-display tracking-tight">Langkah 2: <span className="text-[#5b3fe0]">Pre-Test Diagnostik</span></h2>
                  <p className="text-xs font-semibold text-slate-500 mt-1">Uji pemahaman dasar teoritis mengenai karakteristik zat asam dan basa.</p>
                </div>
                <span className="self-start sm:self-center bg-indigo-50 text-[#5b3fe0] px-4 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest border border-indigo-200 shadow-sm">Tingkat: C1–C3 (10 Butir)</span>
              </div>

              {/* Progress Tracker Horizontal */}
              <div className="bg-white p-5 rounded-3xl shadow-sm border border-indigo-100 text-left">
                <div className="flex justify-between items-center mb-2.5">
                  <span className="text-[10px] font-extrabold text-[#5b3fe0] uppercase tracking-wider">Progress Lembar Kerja</span>
                  <span className="text-xs font-bold text-[#2a1a4a]">Pertanyaan {currentIdx + 1} dari {DAFTAR_SOAL.length}</span>
                </div>
                <div className="w-full h-2.5 bg-indigo-100/70 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-[#6546f0] to-[#5b3fe0] h-full rounded-full transition-all duration-300" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>

              {/* Grid Soal & Info Samping */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                
                {/* Blok Card Soal */}
                <div className="md:col-span-8 bg-white p-6 rounded-3xl border border-indigo-100 shadow-md relative overflow-hidden flex flex-col justify-between text-left gap-4">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-[#6546f0] to-[#5b3fe0]" />
                  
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
                    <p className="text-[11px] font-semibold text-slate-500 leading-relaxed">Pilihlah satu opsi jawaban terbaik secara mandiri sesuai pemahamanmu untuk mengunci poin penilaian.</p>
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

              {/* Footer Navigasi Kontrol */}
              <footer className="w-full flex items-center justify-between py-4 border-t border-indigo-100 mt-2">
                <button type="button" onClick={handleBack} className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#5b3fe0] transition-colors">
                  <ArrowLeft className="h-4 w-4" />
                  <span>KEMBALI</span>
                </button>
                
                <button 
                  type="button"
                  onClick={handleNext}
                  disabled={!isOptionSelected || loading}
                  className="bg-gradient-to-r from-[#6546f0] to-[#5b3fe0] hover:brightness-105 text-white px-7 py-3 rounded-full text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all group uppercase tracking-wider"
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