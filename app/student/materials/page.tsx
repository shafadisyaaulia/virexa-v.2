"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  HelpCircle, 
  Brain, 
  ArrowRight, 
  Sparkles, 
  User, 
  BookOpen, 
  FlaskConical, 
  ArrowLeft, 
  ChevronRight,
  Lock,
  AlertTriangle,
  Info,
  Eye,
  Layers,
  Award,
  Heart
} from "lucide-react";

// ==========================================
// DATA MATERI LENGKAP DENGAN VISUALISASI ICON
// ==========================================

const DATA_MATERI = {
  asam: {
    judul: "🧪 Petualangan Dunia Asam (Si Korosif Lincah)",
    deskripsi: "Asam adalah zat kimia yang menghasilkan ion hidrogen (H⁺) saat larut di dalam air. Rasanya cenderung masam dan punya sifat 'korosif' alias bisa merusak jaringan kulit atau logam jika pekat! Tapi tenang, banyak asam lemah yang aman dan segar untuk kita konsumsi.",
    ciriCiri: [
      { poin: "Rasa Masam Segar", detail: "Memiliki rasa masam yang khas pada buah-buahan." },
      { poin: "pH Rendah (< 7)", detail: "Semakin kecil angka pH-nya, maka sifat asamnya akan semakin kuat." },
      { poin: "Tes Lakmus Merah", detail: "Mengubah kertas lakmus biru menjadi warna merah." },
      { poin: "Lepas Ion H⁺", detail: "Melepaskan ion Hidrogen (H⁺) secara aktif saat bertemu air." }
    ],
    kategori: [
      {
        grup: "Asam Lemah Konsumsi (Segar & Aman 🍏)",
        items: [
          { nama: "Asam Asetat (Cuka Dapur)", detail: "Memberikan rasa asam sedap pada bakso atau acar.", visual: "🥗", color: "from-amber-50 to-orange-50 border-amber-200 text-amber-800" },
          { nama: "Asam Sitrat (Lemon/Jeruk)", detail: "Zat antioksidan alami yang bikin mata merem-melek segar.", visual: "🍋", color: "from-yellow-50 to-amber-50 border-yellow-200 text-yellow-800" },
          { nama: "Asam Karbonat (Minuman Cola)", detail: "Gas terlarut yang memberikan sensasi 'nyelekit' di lidah.", visual: "🥤", color: "from-red-50 to-rose-50 border-rose-200 text-rose-800" },
          { nama: "Asam Askorbat (Vitamin C)", detail: "Nutrisi penting pada buah untuk menjaga daya tahan tubuh.", visual: "🍊", color: "from-orange-50 to-yellow-50 border-orange-200 text-orange-800" }
        ]
      },
      {
        grup: "Asam Kuat Industri (⚠️ Bahaya & Korosif)",
        items: [
          { nama: "Asam Sulfat (H₂SO₄ / Aki)", detail: "Cairan penghantar listrik super kuat untuk aki kendaraan bermotor.", visual: "🔋", color: "from-red-50 to-purple-50 border-red-200 text-red-800" },
          { nama: "Asam Klorida (HCl / Pembersih Kerak)", detail: "Zat kimia kuat pembersih karat logam industri berat.", visual: "🪣", color: "from-rose-50 to-slate-50 border-rose-200 text-rose-800" }
        ]
      }
    ]
  },
  basa: {
    judul: "🧼 Penjelajahan Dunia Basa (Si Kaustik Licin)",
    deskripsi: "Basa adalah senyawa kimia yang menghasilkan ion hidroksida (OH⁻) ketika masuk ke air. Karakter utamanya adalah terasa pahit, bertekstur licin layaknya sabun, dan bersifat 'kaustik' (dapat membakar jaringan kulit jika jenis basa kuat).",
    ciriCiri: [
      { poin: "Rasa Pahit & Licin", detail: "Terasa pahit di lidah dan terasa bersabun/licin jika menyentuh kulit." },
      { poin: "pH Tinggi (> 7)", detail: "Memiliki rentang pH dari 7 hingga yang paling kuat bernilai 14." },
      { poin: "Tes Lakmus Biru", detail: "Mengubah kertas lakmus merah menjadi warna biru tua." },
      { poin: "Lepas Ion OH⁻", detail: "Melepaskan ion Hidroksida (OH⁻) saat dilarutkan ke air." }
    ],
    kategori: [
      {
        grup: "Basa Rumah Tangga & Pembersih 🧽",
        items: [
          { nama: "Natrium Hidroksida (Sabun)", detail: "Bahan utama pembuat busa sabun mandi dan deterjen baju.", visual: "🧼", color: "from-blue-50 to-cyan-50 border-blue-200 text-blue-800" },
          { nama: "Amonia (Pembersih Kaca)", detail: "Cairan tajam pengikis noda membandel di kaca dan keramik.", visual: "🪟", color: "from-cyan-50 to-sky-50 border-cyan-200 text-cyan-800" },
          { nama: "Natrium Bikarbonat (Soda Kue)", detail: "Bahan pengembang yang bikin adonan kue melebar lembut.", visual: "🍞", color: "from-amber-50 to-stone-50 border-amber-200 text-amber-800" }
        ]
      },
      {
        grup: "Basa Medis & Pertanian (Penyelamat Alam 🌾)",
        items: [
          { nama: "Magnesium Hidroksida (Obat Maag)", detail: "Basa lemah penetral kelebihan asam lambung yang perih.", visual: "🥛", color: "from-emerald-50 to-green-50 border-emerald-200 text-emerald-800" },
          { nama: "Kalsium Hidroksida (Kapur Tani)", detail: "Ditaburkan ke sawah asam agar tanah kembali subur dan kaya hara.", visual: "🌾", color: "from-green-50 to-lime-50 border-green-200 text-green-800" }
        ]
      }
    ]
  }
};

const DATA_NETRALISASI = {
  judul: "⚔️ Reaksi Netralisasi (Saat Asam & Basa Saling Bertemu)",
  deskripsi: "Apa jadinya kalau asam dan basa dicampur? Mereka akan saling menetralkan dan menghasilkan GARAM + AIR! Reaksi ini sering banget kita manfaatkan buat menolong tubuh atau lingkungan kita.",
  contoh: [
    {
      nama: "Reaksi Dasar Lab (Asam Klorida + Natrium Hidroksida)",
      rumus: "HCl (aq) + NaOH (aq) → NaCl (aq) + H₂O (l)",
      arti: "Asam kuat dicampur basa kuat menghasilkan garam dapur (NaCl) yang netral dan air murni!"
    },
    {
      nama: "Mekanisme Kerja Obat Maag di Lambung",
      rumus: "2HCl (aq) + Mg(OH)₂ (aq) → MgCl₂ (aq) + 2H₂O (l)",
      arti: "Asam lambung (HCl) tinggi dinetralkan seketika oleh zat basa Mg(OH)₂ pada obat maag, menghasilkan garam lambung aman dan air."
    }
  ]
};

const KUIS_ASAM = [
  {
    id: "asam_1",
    tanya: "Saat kamu meminum segelas Cola 🥤 atau memeras Jeruk Lemon 🍋, lidahmu merasakan sensasi asam yang segar. Mengapa bahan konsumsi tersebut dikelompokkan sebagai asam?",
    opsi: [
      "Karena menghasilkan ion Hidroksida (OH⁻) saat dilarutkan ke dalam air",
      "Karena melepaskan ion Hidrogen (H⁺) saat dilarutkan dalam air dan memiliki nilai pH < 7",
      "Karena cuka dapur dan buah lemon memiliki nilai pH tepat di angka 14",
      "Karena cairan tersebut mengubah warna kertas lakmus merah menjadi biru tua"
    ],
    benar: 1,
    bgColor: "from-rose-50 to-orange-50 border-rose-200"
  },
  {
    id: "asam_2",
    tanya: "Kamu melihat label peringatan pada kemasan Asam Sulfat 🔋 (Air Aki) dan Pembersih Kerak 🪣. Mengapa cairan ini tidak boleh dikonsumsi seperti asam sitrat pada lemon?",
    opsi: [
      "Karena tergolong asam kuat pekat yang bersifat sangat korosif dan merusak jaringan kulit serta lambung",
      "Karena air aki memiliki nilai pH netral sehingga rasanya terlalu hambar",
      "Karena asam kuat melepaskan ion OH⁻ yang menyebabkan dinding lambung terasa licin seperti sabun",
      "Karena cairan kimia industri tersebut mempertahankan kertas lakmus biru tetap berwarna biru"
    ],
    benar: 0,
    bgColor: "from-amber-50 to-rose-50 border-amber-200"
  }
];

const KUIS_BASA = [
  {
    id: "basa_1",
    tanya: "Ketika mencuci tangan menggunakan Sabun 🧼 atau membersihkan kaca jendela dengan Amonia 🪟, kulit kita akan merasakan sensasi licin. Sifat kimia apa yang mendasari hal ini?",
    opsi: [
      "Zat tersebut bersifat asam karena melepaskan ion H⁺ bebas ke permukaan kulit",
      "Zat tersebut memiliki nilai pH di bawah skala 7 sehingga bersifat korosif asam",
      "Zat tersebut merupakan basa yang menghasilkan ion hidroksida (OH⁻) dan bersifat kaustik/licin di kulit",
      "Zat tersebut langsung bereaksi melepaskan gas karbonat yang mudah meledak"
    ],
    benar: 2,
    bgColor: "from-blue-50 to-cyan-50 border-blue-200"
  },
  {
    id: "basa_2",
    tanya: "Seseorang yang menderita sakit maag akibat asam lambung tinggi dianjurkan meminum Cairan Obat Maag 🥛 (Magnesium Hidroksida). Mengapa obat tersebut mampu meredakan perih lambung?",
    opsi: [
      "Karena zat basa pada obat maag mengoksidasi lambung sehingga menjadi semakin korosif",
      "Karena terjadi reaksi netralisasi antara asam lambung (HCl) dan obat basa yang menghasilkan garam netral dan air",
      "Karena obat maag menurunkan nilai pH lambung secara drastis hingga mencapai angka 0",
      "Karena obat maag mengubah asam lambung menjadi cairan pembersih kerak kimia"
    ],
    benar: 1,
    bgColor: "from-teal-50 to-emerald-50 border-teal-200"
  }
];

const DATA_SIMULATOR = [
  { id: "cuka", nama: "Asam Cuka 🍏", pH: 3, lakmusMerah: "merah", lakmusBiru: "merah", warnaCairan: "bg-amber-100/60", textSifat: "ASAM" },
  { id: "air", nama: "Air Murni 💧", pH: 7, lakmusMerah: "merah", lakmusBiru: "biru", warnaCairan: "bg-cyan-100/60", textSifat: "NETRAL" },
  { id: "sabun", nama: "Air Sabun 🧼", pH: 10, lakmusMerah: "biru", lakmusBiru: "biru", warnaCairan: "bg-indigo-100/60", textSifat: "BASA" }
];

export default function MaterialsPage() {
  const router = useRouter();
  const [studentInfo, setStudentInfo] = useState<{ namaKelompok: string; nis: string; kelas: string } | null>(null);
  const [activeTab, setActiveTab] = useState<"asam" | "basa" | null>(null);
  const [faseBelajar, setFaseBelajar] = useState<"materi" | "kuis">("materi");
  const [subTabMateri, setSubTabMateri] = useState<"teori" | "visual">("teori");

  const [jawabanAsam, setJawabanAsam] = useState<Record<string, number>>({});
  const [jawabanBasa, setJawabanBasa] = useState<Record<string, number>>({});
  const [materiSelesai, setMateriSelesai] = useState({ asam: false, basa: false });
  const [errorPesan, setErrorPesan] = useState<{ tipe: "asam" | "basa"; teks: string } | null>(null);
  const [simulasiTerpilih, setSimulasiTerpilih] = useState(DATA_SIMULATOR[0]);

  useEffect(() => {
    const session = localStorage.getItem("virexa_student_session");
    if (session) {
      const parsed = JSON.parse(session);
      router.replace("/student/virtual-lab");
      if (parsed.materiSelesai) {
        setMateriSelesai(parsed.materiSelesai);
      }
    } else {
      router.replace("/student/virtual-lab");
    }
  }, [router]);

  const handlePilihOpsi = (kategori: "asam" | "basa", soalId: string, opsiIdx: number) => {
    setErrorPesan(null);
    if (kategori === "asam") {
      setJawabanAsam(prev => ({ ...prev, [soalId]: opsiIdx }));
    } else {
      setJawabanBasa(prev => ({ ...prev, [soalId]: opsiIdx }));
    }
  };

  const handleKunciJawaban = (kategori: "asam" | "basa") => {
    const soalList = kategori === "asam" ? KUIS_ASAM : KUIS_BASA;
    const jawabanCurrent = kategori === "asam" ? jawabanAsam : jawabanBasa;

    if (Object.keys(jawabanCurrent).length < soalList.length) {
      setErrorPesan({
        tipe: kategori,
        teks: "Eits, jawab dulu semua pertanyaannya ya! Jangan sampai ada yang kelewat."
      });
      return;
    }

    let semuaBenar = true;
    soalList.forEach((soal) => {
      if (jawabanCurrent[soal.id] !== soal.benar) {
        semuaBenar = false;
      }
    });

    if (semuaBenar) {
      const updatedSelesai = { ...materiSelesai, [kategori]: true };
      setMateriSelesai(updatedSelesai);
      setActiveTab(null);
      setFaseBelajar("materi");
      setErrorPesan(null);

      const session = localStorage.getItem("virexa_student_session");
      if (session) {
        const parsed = JSON.parse(session);
        localStorage.setItem("virexa_student_session", JSON.stringify({
          ...parsed,
          materiSelesai: updatedSelesai
        }));
      }
    } else {
      setErrorPesan({
        tipe: kategori,
        teks: "Hmm, sepertinya ada jawabanmu yang masih keliru nih. Yuk baca ulang materinya sebentar dan coba lagi!"
      });
    }
  };

  const handleLanjutKeLab = () => {
    if (materiSelesai.asam && materiSelesai.basa) {
      router.push("/student/virtual-lab");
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
        
        {/* ================= LEFT SIDEBAR (STRUKTUR 6 LANGKAH SINKRON BERGRADASI) ================= */}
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

            {/* Navigasi List Menu Langkah 1 - 6 */}
            <div className="space-y-1.5 px-3">
              {/* 1. Identitas */}
              <button onClick={() => router.push("/student/identity")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold">
                <User className="h-4 w-4 text-slate-400" />
                <span className="text-xs tracking-wider">1. Identitas</span>
              </button>

              {/* 2. Pre-Test */}
              <button onClick={() => router.push("/student/pre-test")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold">
                <HelpCircle className="h-4 w-4 text-slate-400" />
                <span className="text-xs tracking-wider">2. Pre-Test</span>
              </button>

              {/* 3. Materials (SEKARANG MENJADI SEKTOR AKTIF BERGRADASI DAN BERAKSEN) */}
              <div className="relative overflow-hidden bg-gradient-to-r from-[#E8E5FF] to-[#DCD7FF] text-[#3B368A] font-extrabold rounded-xl px-4 py-3 flex items-center justify-between border border-[#C9BFFF] shadow-md shadow-[#3B368A]/5 transition-all cursor-default">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#3B368A]" />
                <div className="flex items-center gap-3 pl-1">
                  <BookOpen className="h-4 w-4 text-[#3B368A] stroke-[2.5]" />
                  <span className="text-xs tracking-wider">3. Materials</span>
                </div>
                <Sparkles className="h-3.5 w-3.5 text-[#3B368A] animate-[pulse_2s_infinite]" />
              </div>

              {/* 4. Virtual Lab */}
              <button onClick={() => router.push("/student/virtual-lab")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold">
                <FlaskConical className="h-4 w-4 text-slate-400" />
                <span className="text-xs tracking-wider">4. Virtual Lab</span>
              </button>

              {/* 5. Jurnal Refleksi */}
              <button onClick={() => router.push("/student/jurnal-refleksi")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold">
                <Heart className="h-4 w-4 text-slate-400" />
                <span className="text-xs tracking-wider">5. Jurnal Refleksi</span>
              </button>

              {/* 6. Post-Test */}
              <button onClick={() => router.push("/student/post-test")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold">
                <Award className="h-4 w-4 text-slate-400" />
                <span className="text-xs tracking-wider">6. Post-Test</span>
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
          <div className="w-full max-w-4xl flex flex-col gap-6">
            
            {/* Header Deskripsi */}
            <div className="text-left w-full">
              <span className="bg-[#E2F9F3] text-[#1D7A64] px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border border-[#a6edd8] shadow-sm">Materi Bab 5 - Kurikulum Merdeka</span>
              <h2 className="text-2xl font-extrabold text-[#3B368A] font-display tracking-tight mt-3">Langkah 3: Misi Eksplorasi Asam &amp; Basa</h2>
              <p className="text-xs font-semibold text-slate-500 mt-1">
                Hai, Kelompok <strong className="text-[#3B368A]">{studentInfo?.namaKelompok || "Sains"}</strong>! Yuk pelajari sifat larutan dengan menekan modul interaktif dan mencoba mini lab di bawah ini sebelum maju ke Lab Virtual! 🚀
              </p>
            </div>

            {/* SECTION MENU UTAMA MATERI */}
            {!activeTab ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  
                  {/* Card Asam */}
                  <div className={`group p-6 rounded-3xl border transition-all duration-300 flex flex-col text-left ${
                    materiSelesai.asam ? "bg-emerald-50/50 border-emerald-200 shadow-sm" : "bg-white border-slate-200 shadow-md hover:shadow-xl hover:border-slate-300"
                  }`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500">Modul 01: Senyawa Asam</span>
                      {materiSelesai.asam && <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200">✓ Sukses</span>}
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-800 mb-2 group-hover:text-[#3B368A] transition-colors">{DATA_MATERI.asam.judul}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed mb-6 font-medium">Pelajari ion H⁺, cuka dapur 🥗, lemon segar 🍋, hingga minuman cola 🥤.</p>
                    <button onClick={() => { setActiveTab("asam"); setFaseBelajar("materi"); setSubTabMateri("teori"); setErrorPesan(null); }} className="w-full py-3 bg-[#3B368A] hover:bg-[#2A2663] text-white font-bold rounded-xl text-xs transition-all shadow-sm">
                      {materiSelesai.asam ? "Buka Ulang Modul Asam ⚡" : "Mulai Petualangan Asam 🚀"}
                    </button>
                  </div>

                  {/* Card Basa */}
                  <div className={`group p-6 rounded-3xl border transition-all duration-300 flex flex-col text-left ${
                    materiSelesai.basa ? "bg-emerald-50/50 border-emerald-200 shadow-sm" : "bg-white border-slate-200 shadow-md hover:shadow-xl hover:border-slate-300"
                  }`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-500">Modul 02: Senyawa Basa</span>
                      {materiSelesai.basa && <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200">✓ Sukses</span>}
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-800 mb-2 group-hover:text-[#3B368A] transition-colors">{DATA_MATERI.basa.judul}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed mb-6 font-medium">Pelajari ion OH⁻, tekstur licin sabun 🧼, amonia pembersih 🪟, hingga obat maag 🥛.</p>
                    <button onClick={() => { setActiveTab("basa"); setFaseBelajar("materi"); setSubTabMateri("teori"); setErrorPesan(null); }} className="w-full py-3 bg-[#3B368A] hover:bg-[#2A2663] text-white font-bold rounded-xl text-xs transition-all shadow-sm">
                      {materiSelesai.basa ? "Buka Ulang Modul Basa ⚡" : "Mulai Penjelajahan Basa 🚀"}
                    </button>
                  </div>
                </div>

                {/* MINI LAB LAKMUS */}
                <div className="bg-white rounded-3xl border border-slate-200 p-6 text-left shadow-md">
                  <div className="mb-4">
                    <span className="bg-amber-100 text-amber-800 text-[10px] px-2.5 py-1 rounded-md font-bold uppercase tracking-wider">Mini Lab Zone</span>
                    <h3 className="text-lg font-bold text-slate-800 mt-1">🧪 Uji Coba Interaktif: Kertas Lakmus &amp; Skala pH</h3>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-4 flex flex-col gap-2">
                      {DATA_SIMULATOR.map((sim) => (
                        <button key={sim.id} onClick={() => setSimulasiTerpilih(sim)} className={`w-full p-3 rounded-xl border-2 text-left flex items-center justify-between transition-all ${simulasiTerpilih.id === sim.id ? "border-[#3B368A] bg-[#E8E5FF]/30 shadow-sm" : "border-slate-100 bg-slate-50 hover:bg-slate-100"}`}>
                          <span className="text-xs font-bold text-slate-800">{sim.nama}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-md font-extrabold ${sim.textSifat === "ASAM" ? "bg-rose-100 text-rose-700" : sim.textSifat === "BASA" ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-700"}`}>
                            {sim.textSifat}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="lg:col-span-8 bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col sm:flex-row items-center justify-around gap-4">
                      <div className="flex flex-col items-center gap-1">
                        <div className={`w-14 h-28 rounded-b-full border-4 border-slate-300 relative overflow-hidden ${simulasiTerpilih.warnaCairan} transition-all duration-500`}>
                          <div className={`absolute top-0 left-3 w-1.5 h-20 transition-colors duration-500 ${simulasiTerpilih.lakmusMerah === "merah" ? "bg-rose-500" : "bg-blue-600"}`} />
                          <div className={`absolute top-0 right-3 w-1.5 h-20 transition-colors duration-500 ${simulasiTerpilih.lakmusBiru === "merah" ? "bg-rose-500" : "bg-blue-600"}`} />
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">Tabung Uji</span>
                      </div>

                      <div className="flex-1 space-y-2 text-xs w-full">
                        <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex items-center justify-between">
                          <span className="text-slate-500 font-semibold">Hasil Lakmus Merah:</span>
                          <span className={`font-bold px-2.5 py-0.5 rounded-sm uppercase text-[10px] ${simulasiTerpilih.lakmusMerah === "merah" ? "bg-rose-100 text-rose-700" : "bg-blue-100 text-blue-700"}`}>{simulasiTerpilih.lakmusMerah}</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex items-center justify-between">
                          <span className="text-slate-500 font-semibold">Hasil Lakmus Biru:</span>
                          <span className={`font-bold px-2.5 py-0.5 rounded-sm uppercase text-[10px] ${simulasiTerpilih.lakmusBiru === "merah" ? "bg-rose-100 text-rose-700" : "bg-blue-100 text-blue-700"}`}>{simulasiTerpilih.lakmusBiru}</span>
                        </div>
                        <div className="bg-[#3B368A] text-white p-3 rounded-xl flex items-center justify-between shadow-sm">
                          <div>
                            <p className="text-[9px] text-[#DCD7FF] font-bold uppercase">Skala Hidrogen</p>
                            <p className="text-base font-black text-amber-300">pH Level: {simulasiTerpilih.pH}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* BOX REAKSI NETRALISASI */}
                <div className="bg-slate-900 text-white rounded-3xl p-6 text-left shadow-md">
                  <h3 className="text-base font-bold flex items-center gap-2 text-amber-300">{DATA_NETRALISASI.judul}</h3>
                  <p className="text-xs text-slate-400 mt-1 mb-4">{DATA_NETRALISASI.deskripsi}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {DATA_NETRALISASI.contoh.map((c, ci) => (
                      <div key={ci} className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                        <h4 className="text-[10px] text-amber-400 font-bold uppercase tracking-wider mb-1.5">⚡ {c.nama}</h4>
                        <div className="bg-slate-900 px-3 py-1.5 rounded-lg font-mono text-xs text-emerald-400 mb-2 border border-slate-800">
                          {c.rumus}
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">{c.arti}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* MODUL INTERAKTIF AKTIF */
              <div className="w-full bg-white rounded-3xl shadow-md border border-slate-200 p-6 text-left">
                
                <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-slate-100 pb-4 mb-6 gap-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setActiveTab(null); setFaseBelajar("materi"); }} className="p-2 rounded-full hover:bg-slate-100 text-slate-600 transition-colors">
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <div>
                      <span className="text-[10px] font-bold text-[#3B368A] uppercase tracking-widest">Eksplorasi Aktif</span>
                      <h3 className="font-display text-lg font-bold text-slate-800">{DATA_MATERI[activeTab].judul}</h3>
                    </div>
                  </div>

                  <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                    <button onClick={() => setFaseBelajar("materi")} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${faseBelajar === "materi" ? "bg-[#3B368A] text-white shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
                      📖 Lembar Materi
                    </button>
                    <button onClick={() => setFaseBelajar("kuis")} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${faseBelajar === "kuis" ? "bg-[#3B368A] text-white shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
                      💥 Kuis Evaluasi
                    </button>
                  </div>
                </div>

                {faseBelajar === "materi" ? (
                  <div className="space-y-4">
                    <div className="flex gap-2 border-b border-slate-100 pb-2">
                      <button onClick={() => setSubTabMateri("teori")} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${subTabMateri === "teori" ? "bg-[#E8E5FF] text-[#3B368A]" : "text-slate-500 hover:bg-slate-50"}`}>
                        <Layers className="w-3.5 h-3.5" /> Teori Dasar
                      </button>
                      <button onClick={() => setSubTabMateri("visual")} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${subTabMateri === "visual" ? "bg-[#E8E5FF] text-[#3B368A]" : "text-slate-500 hover:bg-slate-50"}`}>
                        <Eye className="w-3.5 h-3.5" /> Contoh Nyata
                      </button>
                    </div>

                    {subTabMateri === "teori" && (
                      <div className="space-y-4">
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-3">
                          <Info className="w-4 h-4 text-[#3B368A] shrink-0 mt-0.5" />
                          <div>
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Definisi Singkat</h4>
                            <p className="text-xs text-slate-600 leading-relaxed font-semibold">{DATA_MATERI[activeTab].deskripsi}</p>
                          </div>
                        </div>

                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                          <h4 className="font-display text-[10px] font-bold text-slate-400 mb-3 uppercase tracking-widest flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Sifat Utama Senyawa:
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700">
                            {DATA_MATERI[activeTab].ciriCiri.map((c, ci) => (
                              <div key={ci} className="flex flex-col bg-white p-3 rounded-xl border border-slate-200">
                                <span className="font-bold text-[#3B368A] text-xs mb-0.5">{c.poin}</span>
                                <span className="text-slate-500 font-semibold leading-normal text-[11px]">{c.detail}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {subTabMateri === "visual" && (
                      <div className="space-y-4">
                        {DATA_MATERI[activeTab].kategori.map((kat, ki) => (
                          <div key={ki} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3">
                            <h5 className="text-xs font-bold text-[#3B368A] border-l-2 border-[#3B368A] pl-2 uppercase tracking-wider">{kat.grup}</h5>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {kat.items.map((it, itIdx) => (
                                <div key={itIdx} className={`bg-gradient-to-br ${it.color} p-4 rounded-xl border flex items-start gap-3`}>
                                  <div className="text-3xl p-1 bg-white rounded-lg shadow-xs shrink-0 select-none">{it.visual}</div>
                                  <div>
                                    <h6 className="text-xs font-bold mb-0.5 tracking-wide">{it.nama}</h6>
                                    <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">{it.detail}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
                      <div className="flex items-center gap-2 text-slate-600 text-left">
                        <Brain className="h-4 w-4 text-[#3B368A] shrink-0" />
                        <span className="text-xs font-semibold">Materi selesai dibaca! Yuk selesaikan kuisnya.</span>
                      </div>
                      <button onClick={() => setFaseBelajar("kuis")} className="w-full sm:w-auto px-4 py-2 bg-[#3B368A] hover:bg-[#2A2663] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow-xs transition-all">
                        Uji Pemahaman <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  /* KUIS EVALUASI MODUL */
                  <div className="space-y-6">
                    <div className="space-y-6">
                      {(activeTab === "asam" ? KUIS_ASAM : KUIS_BASA).map((soal, sIdx) => (
                        <div key={soal.id} className={`p-5 rounded-2xl bg-gradient-to-br ${soal.bgColor} border shadow-xs space-y-4 text-left`}>
                          <div className="flex items-start gap-2">
                            <span className="bg-slate-800 text-white font-bold px-2 py-0.5 rounded text-[10px] shrink-0">
                              Soal {sIdx + 1}
                            </span>
                            <h4 className="font-bold text-slate-800 text-xs md:text-sm leading-relaxed">
                              {soal.tanya}
                            </h4>
                          </div>

                          <div className="grid grid-cols-1 gap-2">
                            {soal.opsi.map((opsi, oIdx) => {
                              const isSel = (activeTab === "asam" ? jawabanAsam[soal.id] : jawabanBasa[soal.id]) === oIdx;
                              const labelLetter = String.fromCharCode(65 + oIdx);

                              return (
                                <button key={oIdx} type="button" onClick={() => handlePilihOpsi(activeTab!, soal.id, oIdx)} className={`flex items-center justify-between p-3 bg-white border rounded-xl transition-all text-left text-xs ${isSel ? "border-[#3B368A] ring-1 ring-[#3B368A] shadow-xs" : "border-slate-200 hover:border-slate-300"}`}>
                                  <div className="flex items-center gap-3">
                                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${isSel ? "bg-[#3B368A] text-white" : "bg-slate-50 text-slate-600"}`}>
                                      {labelLetter}
                                    </div>
                                    <span className="font-semibold text-slate-600">{opsi}</span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    {errorPesan?.tipe === activeTab && (
                      <div className="p-3 bg-rose-50 text-rose-800 text-xs font-semibold rounded-xl border border-rose-100 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                        <span>{errorPesan.teks}</span>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100">
                      <button onClick={() => setFaseBelajar("materi")} className="w-full sm:flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl text-xs hover:bg-slate-200">
                        Baca Ulang Materi
                      </button>
                      <button onClick={() => handleKunciJawaban(activeTab!)} className="w-full sm:flex-1 py-3 bg-[#3B368A] text-white font-bold rounded-xl text-xs hover:bg-[#2A2663]">
                        Kunci Jawaban 🔒
                      </button>
                    </div>

                  </div>
                )}
              </div>
            )}

            {/* Action Footer */}
            <footer className="w-full flex items-center justify-between py-4 border-t border-slate-200/60 mt-4">
              <button type="button" onClick={() => { if (activeTab) { setActiveTab(null); setFaseBelajar("materi"); } else { router.push("/student/pre-test"); } }} className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#3B368A] transition-colors">
                <ArrowLeft className="h-4 w-4" />
                <span>{activeTab ? "KEMBALI KE MENU MODUL" : "KEMBALI KE PRE-TEST"}</span>
              </button>

              <button type="button" onClick={handleLanjutKeLab} disabled={!materiSelesai.asam || !materiSelesai.basa} className="bg-[#3B368A] hover:bg-[#2A2663] text-white px-6 py-3 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all group uppercase tracking-wider">
                <span>LANJUT KE VIRTUAL LAB</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </footer>

          </div>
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