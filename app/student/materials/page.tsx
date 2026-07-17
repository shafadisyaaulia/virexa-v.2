"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  HelpCircle, 
  Brain, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  User, 
  BookOpen, 
  FlaskConical, 
  Award,
  ArrowLeft,
  ChevronRight,
  BookOpenCheck,
  FlameKindling,
  Activity,
  Timer,
  Lock,
  AlertTriangle
} from "lucide-react";

// ==========================================
// DATA MATERI LENGKAP (SESUAI DOKUMEN AJAR)
// ==========================================

const DATA_MATERI = {
  asam: {
    judul: "🧪 Petualangan Dunia Asam (Si Korosif Lincah)",
    deskripsi: "Asam adalah zat kimia yang menghasilkan ion hidrogen (H⁺) saat larut di dalam air. Rasanya cenderung masam dan punya sifat 'korosif' alias bisa merusak jaringan kulit, mata, bahkan bikin baju sobek kalau kena yang pekat! Tapi tenang, ada juga asam lemah yang aman dan sering kita konsumsi sehari-hari.",
    ciriCiri: [
      "Cenderung memiliki rasa asam.",
      "Derajat keasaman (pH) kurang dari 7.",
      "Mengubah warna kertas lakmus biru menjadi merah.",
      "Bersifat elektrolit (bisa menghantarkan listrik).",
      "Menghasilkan gas hidrogen saat bereaksi dengan unsur atau senyawa logam.",
      "Melepaskan ion H⁺ saat dilarutkan ke dalam air."
    ],
    kategori: [
      {
        grup: "Asam Kuat Laboratorium (⚠️ Berbahaya & Korosif Pekat)",
        items: [
          { nama: "Asam Sulfat (H₂SO₄)", detail: "Diproduksi luas untuk cairan aki mobil, pabrik tekstil, cat, kertas, plastik, hingga pembuatan microchip gadgetmu!" },
          { nama: "Asam Klorida (HCl)", detail: "Dalam kondisi encer sering dipakai buat ngebersihin kerak-kerak keras pada logam." },
          { nama: "Asam Nitrat (HNO₃)", detail: "Asam kuat laboratorium yang sangat reaktif dan harus digunakan dengan super hati-hati." }
        ]
      },
      {
        grup: "Asam Lemah (Aman & Sering Kamu Temui sehari-hari 🍏)",
        items: [
          { nama: "Asam Sitrat (C₆H₈O₇)", detail: "Zat segar yang ada di buah lemon atau jus buah." },
          { nama: "Asam Karbonat (H₂CO₃) & Asam Fosfat", detail: "Memberikan sensasi tajam 'nyelekit' yang ada di minuman bersoda." },
          { nama: "Asam Asetat", detail: "Nama ilmiah dari cuka masak di dapur rumahmu." },
          { nama: "Asam Askorbat (C₆H₈O₆) & Asam Salisilat (C₇H₆O₃)", detail: "Asam askorbat adalah Vitamin C buah, sedangkan asam salisilat adalah bahan obat aspirin." },
          { nama: "Asam Laktat & Asam Benzoat", detail: "Asam laktat ada di yogurt, sedangkan asam benzoat sering dipakai buat pengawet makanan." }
        ]
      },
      {
        grup: "Asam di Dalam Tubuh Manusia 🧬",
        items: [
          { nama: "Asam Lambung (HCl)", detail: "pH sekitar 1,5–3,5. Tugasnya keren banget: membantu mencerna makanan dan membunuh bakteri jahat yang ikut tertelan." },
          { nama: "Mantel Asam Kulit (Acid Mantle)", detail: "pH kulit sehat itu 4,5–5,75, fungsinya buat pelindung alami dari serangan bakteri dan jamur." },
          { nama: "Cairan Vagina", detail: "pH 3,8–4,5 yang dijaga ketat oleh bakteri baik Lactobacillus agar area sensitif terhindar dari infeksi." }
        ]
      }
    ]
  },
  basa: {
    judul: "🧼 Penjelajahan Dunia Basa (Si Kaustik Licin)",
    deskripsi: "Basa adalah senyawa kimia yang menghasilkan ion hidroksida (OH⁻) ketika masuk ke air. Kalau basa yang bisa larut dalam air, kita sebut sebagai 'Alkali'. Basa cenderung terasa pahit dan licin seperti sabun. Basa kuat punya sifat 'kaustik' yang bisa bikin kulitmu melepuh layaknya luka bakar kalau tersentuh tanpa sarung tangan!",
    ciriCiri: [
      "Cenderung memiliki rasa pahit.",
      "Derajat keasaman (pH) lebih dari 7 sampai 14.",
      "Memiliki sifat kaustik yang bisa merusak jaringan kulit.",
      "Mengubah warna kertas lakmus merah menjadi biru.",
      "Bersifat elektrolit (bisa menghantarkan listrik).",
      "Memiliki tekstur licin dan terasa bersabun saat disentuh.",
      "Melepaskan ion OH⁻ saat dilarutkan ke dalam air."
    ],
    kategori: [
      {
        grup: "Basa Kuat (⚠️ Perlu Alat Pelindung)",
        items: [
          { nama: "Natrium Hidroksida (NaOH)", detail: "Bahan utama pembuat sabun, deterjen, produk tekstil, plastik, hingga pengolahan bahan bakar." },
          { nama: "Kalsium Hidroksida (Ca(OH)₂)", detail: "Pahlawan para petani! Dipakai buat menetralkan tanah pertanian yang terlalu asam supaya zat hara naik dan tanaman tumbuh subur." },
          { nama: "Magnesium Hidroksida (Mg(OH)₂)", detail: "Senyawa andalan yang terkandung di dalam obat maag untuk meredakan nyeri lambung." }
        ]
      },
      {
        grup: "Basa Lemah & Bahan Rumah Tangga 🧽",
        items: [
          { nama: "Amonia (HN₃ / NH₄OH)", detail: "Bahan serbaguna untuk membuat pupuk tanaman, deterjen, dan cairan pembersih noda membandel." },
          { nama: "Natrium Karbonat (Na₂CO₃)", detail: "Bahan baku pembuatan kaca rumah serta deterjen bubuk cuci pakaian." },
          { nama: "Natrium Hidrogen Karbonat (NaHCO₃)", detail: "Ini dia soda kue! Gasnya bikin adonan kue buatanmu mengembang cantik saat dipanggang." }
        ]
      },
      {
        grup: "Basa di Dalam Tubuh & Alam 🌊",
        items: [
          { nama: "Darah Manusia", detail: "pH darah kita dijaga super ketat di angka 7,35–7,45 (agak basa) oleh sistem paru-paru, ginjal, dan larutan penyangga (buffer)." },
          { nama: "Air Liur (Saliva)", detail: "pH 6,5–7,5. Mengandung buffer fosfat yang bertugas menetralkan asam sisa-sisa makanan di sela gigi." },
          { nama: "Air Laut & Putih Telur", detail: "Air laut rata-rata punya pH 8 karena kaya mineral alkali. Putih telur juga bersifat sedikit basa." }
        ]
      }
    ]
  }
};

const DATA_INDIKATOR = [
  { tipe: "Kertas Lakmus", detail: "Indikator praktis penentu sifat. Lakmus MERAH jadi BIRU di larutan basa. Lakmus BIRU jadi MERAH di larutan asam. Kalau tetap, berarti larutan itu NETRAL (pH = 7) seperti air murni atau garam dapur (NaCl)." },
  { tipe: "Indikator Cair Lab", detail: "Cairan kimia khusus laboratorium seperti Metil Oranye, Metil Merah, Fenolftalein (PP), dan Bromtimol Biru (BTB)." },
  { tipe: "Indikator Alami 🌸", detail: "Bahan alam di sekitar kita yang punya pigmen warna sensitif asam-basa, contohnya: cairan kunyit, bunga kembang sepatu, buah bit, bunga mawar, bayam merah, dan kol ungu." }
];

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
      arti: "Asam lambung (HCl) yang terlalu tinggi dinetralkan seketika oleh zat basa lemah magnesium hidroksida pada obat maag, menghasilkan garam lambung yang aman dan air."
    }
  ]
};

const SKALA_PH_LENGKAP = [
  { ph: "0", bahan: "Air Aki (Asam sulfat pekat - super asam)" },
  { ph: "1", bahan: "Asam Lambung" },
  { ph: "2", bahan: "Jus Lemon, Cuka Dapur" },
  { ph: "3", bahan: "Jus Jeruk, Minuman Bersoda" },
  { ph: "4", bahan: "Jus Tomat, Hujan Asam (Polusi gas SO₂ & NOₓ)" },
  { ph: "5", bahan: "Kopi Hitam, Buah Pisang" },
  { ph: "6", bahan: "Suku Segar, Urin" },
  { ph: "7", bahan: "🌟 Air Murni / Akuades (NETRAL)" },
  { ph: "7.35 - 7.45", bahan: "Darah Manusia" },
  { ph: "8", bahan: "Air Laut, Putih Telur" },
  { ph: "9", bahan: "Pengembang Kue, Sabun Tangan" },
  { ph: "10", bahan: "Deterjen Bubuk" },
  { ph: "11", bahan: "Cairan Pembersih Rumah Tangga" },
  { ph: "12", bahan: "Cairan Amoniak Pekat" },
  { ph: "13", bahan: "Pemutih Pakaian" },
  { ph: "14", bahan: "Pembersih Saluran Air (Super basa / kaustik)" }
];

// ==========================================
// DATA SOAL KUIS SEMAKIN LENGKAP & SERU
// ==========================================

const KUIS_ASAM = [
  {
    id: "asam_1",
    tanya: "Kamu lagi ngebantu Ibu di dapur dan gak sengaja ngeliat cuka masak. Secara kimiawi, kenapa cuka dapur atau lemon dikelompokkan sebagai zat asam?",
    opsi: [
      "Because rasanya manis-manis gurih",
      "Karena menghasilkan ion hidroksida (OH⁻) saat masuk ke air",
      "Karena menghasilkan ion hidrogen (H⁺) saat dilarutkan ke air",
      "Karena bisa mengubah kertas lakmus merah menjadi warna biru"
    ],
    benar: 2,
    alasan: "Betul banget! Karakteristik utama zat asam adalah melepaskan ion hidrogen (H⁺) saat dia menyatu dengan air."
  },
  {
    id: "asam_2",
    tanya: "Waduh! Perut kamu perih akibat telat makan atau kebanyakan minum soda pas perut kosong, kata dokter kamu kena asam lambung (Gastritis/GERD). Zat apa sih yang bikin perih di lambung itu?",
    opsi: [
      "Asam Klorida (HCl) yang merestart pH lambung jadi sangat asam (1.5 - 3.5)",
      "Asam Sitrat yang berasal dari perasan jeruk nipis alami",
      "Natrium Hidroksida yang bikin lambung terasa licin dan bersabun",
      "Air murni netral yang menumpuk di area nefron ginjal"
    ],
    benar: 0,
    alasan: "Tepat sekali! Lambung kita secara alami memproduksi Asam Klorida (HCl) berkadar pH rendah untuk mencerna makanan. Kalau berlebih, rasanya bakal perih membakar!"
  }
];

const KUIS_BASA = [
  {
    id: "basa_1",
    tanya: "Petani sering banget menebar kapur pertanian (Kalsium Hidroksida) ke lahan sawah mereka sebelum mulai menanam. Buat apa sih tindakan itu dilakukan?",
    opsi: [
      "Biar tanah pertaniannya berubah warna jadi kebiru-biruan",
      "Menetralkan kondisi tanah yang terlalu asam agar zat hara bisa diserap tanaman",
      "Membunuh cacing tanah secara masal dengan sifat korosif asam",
      "Biar pH tanahnya turun drastis menyentuh angka skala 0"
    ],
    benar: 1,
    alasan: "Keren! Tanah yang terlalu asam itu miskin hara. Makanya dinetralkan pakai zat basa kalsium hidroksida supaya tanamannya tumbuh subur!"
  },
  {
    id: "basa_2",
    tanya: "Obat maag cair di UKS sekolah biasanya mengandung zat basa Magnesium Hidroksida (Mg(OH)₂). Pas masuk ke lambung kita yang asam, terjadi reaksi seru apa di sana?",
    opsi: [
      "Reaksi pembekuan darah menjadi padat",
      "Reaksi oksidasi yang melahirkan gas hidrogen murni",
      "Reaksi netralisasi yang mengubah asam dan basa menjadi garam dan air",
      "Reaksi pembentukan lapisan kaustik yang mengikis dinding usus"
    ],
    benar: 2,
    alasan: "Yash! Asam ketemu basa bakal memicu reaksi netralisasi yang memproduksi garam dan air, sehingga lambung kita gak perih lagi."
  }
];

export default function MaterialsPage() {
  const router = useRouter();
  const [studentInfo, setStudentInfo] = useState<{ nama: string; kelas: string } | null>(null);
  const [activeTab, setActiveTab] = useState<"asam" | "basa" | null>(null);
  const [faseBelajar, setFaseBelajar] = useState<"materi" | "kuis">("materi");
  const [jawabanAsam, setJawabanAsam] = useState<Record<string, number>>({});
  const [jawabanBasa, setJawabanBasa] = useState<Record<string, number>>({});
  const [materiSelesai, setMateriSelesai] = useState({ asam: false, basa: false });
  const [errorPesan, setErrorPesan] = useState<{ tipe: "asam" | "basa"; teks: string } | null>(null);

  useEffect(() => {
    const session = localStorage.getItem("virexa_student_session");
    if (session) {
      setStudentInfo(JSON.parse(session));
      const parsed = JSON.parse(session);
      if (parsed.materiSelesai) {
        setMateriSelesai(parsed.materiSelesai);
      }
    } else {
      router.push("/student/identity");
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

  // 🛠️ FUNGSI YANG TADI KETINGGALAN SUDAH HADIR DI SINI:
  const handleLanjutKeLab = () => {
    if (materiSelesai.asam && materiSelesai.basa) {
      router.push("/student/virtual-lab");
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f0ff] text-[#0b1c30] flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Top Navigation Bar */}
      <header className="flex justify-between items-center w-full px-6 py-4 z-50 sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="flex items-center gap-2">
          <img src="/images/virexa-logo.png" alt="VIREXA Logo" className="h-12 w-auto object-contain" />
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-indigo-50 px-4 py-1.5 rounded-full border border-indigo-100">
            <span className="text-xs font-bold text-indigo-700">Kelas: {studentInfo?.kelas || "IX"}</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
            <User className="h-5 w-5" />
          </div>
        </div>
      </header>

      <div className="flex flex-1 relative">
        
        {/* Left Side Navigation Bar */}
        <nav className="fixed left-0 top-16 h-[calc(100vh-64px)] flex flex-col pt-6 pb-6 z-40 bg-white border-r border-slate-100 w-64 hidden md:flex">
          <div className="px-4 mb-6">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                🔬
              </div>
              <div>
                <h3 className="font-display text-sm text-indigo-600 leading-tight font-bold">Lab Asam Basa</h3>
                <p className="text-[11px] text-slate-500 font-medium">IPA SMP Kelas IX</p>
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-1 overflow-y-auto px-2">
            <button onClick={() => router.push("/student/identity")} className="w-full text-slate-600 hover:bg-slate-50 rounded-lg px-4 py-3 flex items-center gap-3 transition-all text-left">
              <User className="h-5 w-5 text-slate-400" />
              <span className="text-xs tracking-wider font-semibold">1. Identitas Diri</span>
            </button>
            <button onClick={() => router.push("/student/pre-test")} className="w-full text-slate-600 hover:bg-slate-50 rounded-lg px-4 py-3 flex items-center gap-3 transition-all text-left">
              <HelpCircle className="h-5 w-5 text-slate-400" />
              <span className="text-xs tracking-wider font-semibold">2. Tantangan Pre-Test</span>
            </button>
            <div className="bg-indigo-50 text-indigo-600 font-bold rounded-lg px-4 py-3 flex items-center gap-3 border border-indigo-100 transition-all cursor-default">
              <BookOpen className="h-5 w-5 text-indigo-500" />
              <span className="text-xs tracking-wider">3. Eksplorasi Materi</span>
            </div>

            {materiSelesai.asam && materiSelesai.basa ? (
              <button onClick={() => router.push("/student/virtual-lab")} className="w-full text-slate-600 hover:bg-slate-50 rounded-lg px-4 py-3 flex items-center gap-3 transition-all text-left">
                <FlaskConical className="h-5 w-5 text-indigo-500" />
                <span className="text-xs tracking-wider font-bold text-slate-700">4. Laboratorium Virtual</span>
              </button>
            ) : (
              <div className="text-slate-300 rounded-lg px-4 py-3 flex items-center justify-between gap-3 select-none cursor-not-allowed">
                <div className="flex items-center gap-3">
                  <FlaskConical className="h-5 w-5 text-slate-200" />
                  <span className="text-xs tracking-wider font-medium">4. Laboratorium Virtual</span>
                </div>
                <Lock className="h-3.5 w-3.5 text-slate-300" />
              </div>
            )}

            {materiSelesai.asam && materiSelesai.basa ? (
              <button onClick={() => router.push("/student/post-test")} className="w-full text-slate-600 hover:bg-slate-50 rounded-lg px-4 py-3 flex items-center gap-3 transition-all text-left">
                <Award className="h-5 w-5 text-indigo-500" />
                <span className="text-xs tracking-wider font-bold text-slate-700">5. Evaluasi Post-Test</span>
              </button>
            ) : (
              <div className="text-slate-300 rounded-lg px-4 py-3 flex items-center justify-between gap-3 select-none cursor-not-allowed">
                <div className="flex items-center gap-3">
                  <Award className="h-5 w-5 text-slate-200" />
                  <span className="text-xs tracking-wider font-medium">5. Evaluasi Post-Test</span>
                </div>
                <Lock className="h-3.5 w-3.5 text-slate-300" />
              </div>
            )}
          </div>

          <div className="px-4 pt-4 mt-auto">
            <div className="w-full py-2.5 px-4 rounded-xl bg-emerald-50 text-emerald-800 text-[11px] font-semibold flex items-center gap-2 border border-emerald-100">
              <Sparkles className="h-4 w-4 text-emerald-500" />
              <span>LKPD Cetak Siap di Meja!</span>
            </div>
          </div>
        </nav>

        {/* Main Workspace Canvas */}
        <main className="flex-1 md:ml-64 p-6 md:p-12 flex flex-col items-center relative overflow-hidden">
          
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-[#E8E5FF]/40 rounded-full blur-[100px] opacity-40 pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-[#E2F9F3]/30 rounded-full blur-[100px] opacity-30 pointer-events-none" />

          <div className="w-full max-w-5xl flex flex-col gap-8 relative z-10">
            
            {/* Header Deskripsi */}
            <div className="text-left">
              <span className="bg-indigo-100 text-indigo-800 text-xs px-3 py-1 rounded-full font-bold">Materi Bab 5 - Kurikulum Merdeka</span>
              <h2 className="text-3xl font-extrabold text-indigo-600 font-display mt-2">Langkah 3: Misi Eksplorasi Asam &amp; Basa</h2>
              <p className="text-base text-slate-600 mt-2 max-w-3xl leading-relaxed font-medium">
                Hai, **{studentInfo?.nama || "Kadet Sains"}**! Yuk kita kepoin sifat-sifat larutan kimia yang sering kita jumpai sehari-hari. Pelajari dua modul utama di bawah ini, taklukkan kuis serunya, dan buka gerbang Lab Virtual! 🚀
              </p>
            </div>

            {/* SEKTOR MENU UTAMA */}
            {!activeTab ? (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                  
                  {/* Card Asam */}
                  <div className={`p-8 rounded-[2.5rem] border transition-all duration-300 flex flex-col text-left ${
                    materiSelesai.asam ? "bg-emerald-50/40 border-emerald-100 shadow-sm" : "bg-[#FFEFE8]/70 border-rose-100 hover:shadow-xl"
                  }`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2 text-rose-600">
                        <FlameKindling className="h-5 w-5" />
                        <span className="text-xs font-bold uppercase tracking-wider">Modul 01: Senyawa Asam</span>
                      </div>
                      {materiSelesai.asam && <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200">✓ Misi Sukses</span>}
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-800 mb-2">{DATA_MATERI.asam.judul}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed mb-6">Membahas ion H⁺, zat korosif lab, asam lambung alami, hingga buah segar ber-pH rendah.</p>
                    <button onClick={() => { setActiveTab("asam"); setFaseBelajar("materi"); setErrorPesan(null); }} className="w-full py-4 bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 font-bold rounded-2xl text-xs transition-all">
                      {materiSelesai.asam ? "Baca Ulang Modul Asam" : "Buka Modul & Tantangan Kuis"}
                    </button>
                  </div>

                  {/* Card Basa */}
                  <div className={`p-8 rounded-[2.5rem] border transition-all duration-300 flex flex-col text-left ${
                    materiSelesai.basa ? "bg-emerald-50/40 border-emerald-100 shadow-sm" : "bg-[#E3F2FD]/70 border-blue-100 hover:shadow-xl"
                  }`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2 text-blue-600">
                        <BookOpenCheck className="h-5 w-5" />
                        <span className="text-xs font-bold uppercase tracking-wider">Modul 02: Senyawa Basa</span>
                      </div>
                      {materiSelesai.basa && <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200">✓ Misi Sukses</span>}
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-800 mb-2">{DATA_MATERI.basa.judul}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed mb-6">Mempelajari ion OH⁻, sifat kaustik sabun dan deterjen, kapur tani, hingga kestabilan pH darah.</p>
                    <button onClick={() => { setActiveTab("basa"); setFaseBelajar("materi"); setErrorPesan(null); }} className="w-full py-4 bg-white hover:bg-blue-50 border border-blue-200 text-blue-700 font-bold rounded-2xl text-xs transition-all">
                      {materiSelesai.basa ? "Baca Ulang Modul Basa" : "Buka Modul & Tantangan Kuis"}
                    </button>
                  </div>
                </div>

                {/* INFO PENDUKUNG: INDIKATOR DAN NETRALISASI */}
                <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 text-left shadow-sm">
                  <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-6">🎨 Alat Ukur &amp; Indikator Asam-Basa</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {DATA_INDIKATOR.map((ind, i) => (
                      <div key={i} className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                        <h4 className="font-bold text-indigo-600 text-sm mb-2">{ind.tipe}</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">{ind.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* BOX NETRALISASI */}
                <div className="bg-indigo-900 text-white rounded-[2.5rem] p-8 text-left shadow-lg">
                  <h3 className="text-xl font-bold flex items-center gap-2 text-amber-300">{DATA_NETRALISASI.judul}</h3>
                  <p className="text-sm text-indigo-200 mt-2 mb-6">{DATA_NETRALISASI.deskripsi}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {DATA_NETRALISASI.contoh.map((c, ci) => (
                      <div key={ci} className="bg-indigo-950/60 p-5 rounded-2xl border border-indigo-700/50">
                        <h4 className="text-xs text-amber-400 font-bold uppercase tracking-wider mb-2">{c.nama}</h4>
                        <div className="bg-indigo-900 px-3 py-2 rounded-lg font-mono text-xs text-emerald-300 mb-2 border border-indigo-800">
                          {c.rumus}
                        </div>
                        <p className="text-xs text-indigo-200 font-sans">{c.arti}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* BOX SKALA PH */}
                <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 text-left shadow-sm">
                  <h3 className="text-xl font-bold text-slate-800 mb-2">📊 Peta Skala pH Bahan Kimia Sehari-hari</h3>
                  <p className="text-xs text-slate-500 mb-6">Makin kecil angkanya makin asam ekstrem, makin besar angkanya makin basa kuat!</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {SKALA_PH_LENGKAP.map((s, si) => (
                      <div key={si} className="p-3 rounded-xl bg-slate-50 border border-slate-100 hover:bg-indigo-50/50 transition-colors">
                        <span className="text-xs font-extrabold text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-md">pH {s.ph}</span>
                        <p className="text-[11px] font-semibold text-slate-700 mt-2 leading-tight">{s.bahan}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* MODUL INTERAKTIF AKTIF */
              <div className="w-full bg-white rounded-[2.5rem] shadow-xl border border-slate-100 p-8 text-left animate-[fadeIn_0.3s_ease-out]">
                
                {/* Header Sub-Menu */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-6 mb-8 gap-4">
                  <div className="flex items-center gap-3">
                    <button onClick={() => { setActiveTab(null); setFaseBelajar("materi"); }} className="p-2.5 rounded-full hover:bg-slate-50 text-slate-500 transition-colors">
                      <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div>
                      <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">
                        Misi Aktif Kamu
                      </span>
                      <h3 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                        {DATA_MATERI[activeTab].judul}
                      </h3>
                    </div>
                  </div>

                  <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100 self-start sm:self-auto">
                    <button onClick={() => setFaseBelajar("materi")} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${faseBelajar === "materi" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
                      📖 Lembar Materi
                    </button>
                    <button onClick={() => setFaseBelajar("kuis")} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${faseBelajar === "kuis" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
                      ✍️ Kuis Penguji Sektor
                    </button>
                  </div>
                </div>

                {/* TAMPILAN MATERI */}
                {faseBelajar === "materi" ? (
                  <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
                    
                    <div className="p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100/40">
                      <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-wider mb-2">Ringkasan Konsep Dasar</h4>
                      <p className="text-sm text-slate-700 leading-relaxed font-medium">
                        {DATA_MATERI[activeTab].deskripsi}
                      </p>
                    </div>

                    {/* Ciri-ciri */}
                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                      <h4 className="font-display text-sm font-extrabold text-slate-800 mb-3 uppercase tracking-wider">🎯 Ciri-ciri Karakteristik Utama:</h4>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700 font-medium">
                        {DATA_MATERI[activeTab].ciriCiri.map((c, ci) => (
                          <li key={ci} className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200/60">
                            <span className="text-emerald-500">✔</span> {c}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Pembagian Kategori Detail */}
                    <div className="space-y-6">
                      <h4 className="font-display text-sm font-extrabold text-slate-800 uppercase tracking-wider">🔎 Contoh Bahan &amp; Perannya Menurut Kurikulum Merdeka:</h4>
                      {DATA_MATERI[activeTab].kategori.map((kat, ki) => (
                        <div key={ki} className="border border-slate-100 rounded-2xl p-5 bg-slate-50/30">
                          <h5 className="text-xs font-bold text-indigo-600 mb-3 border-b pb-1.5">{kat.grup}</h5>
                          <div className="grid grid-cols-1 gap-3">
                            {kat.items.map((it, itIdx) => (
                              <div key={itIdx} className="bg-white p-4 rounded-xl shadow-xs border border-slate-200/50 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                                <span className="text-xs font-extrabold text-slate-800 bg-slate-100 px-2 py-1 rounded-md shrink-0 sm:self-start">{it.nama}</span>
                                <p className="text-xs text-slate-600 font-medium sm:text-left flex-1 sm:pl-4">{it.detail}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Bottom CTA */}
                    <div className="bg-indigo-50/50 p-6 rounded-3xl border border-indigo-100/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-3 text-indigo-700">
                        <Brain className="h-5 w-5 text-indigo-500" />
                        <span className="text-xs font-bold">Materi sudah dibaca semua? Yuk langsung uji pemahamanmu di menu kuis!</span>
                      </div>
                      <button onClick={() => setFaseBelajar("kuis")} className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm">
                        Lanjut ke Kuis Sektor
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>

                  </div>
                ) : (
                  /* TAMPILAN KUIS PARSIAL */
                  <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
                    
                    <div className="flex items-start gap-4 p-5 bg-amber-50 rounded-2xl border border-amber-200/60 text-left">
                      <Timer className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-amber-800 uppercase tracking-widest mb-1">Misi Uji Sektor Belajar</h4>
                        <p className="text-[11px] font-medium text-amber-700 leading-relaxed">
                          Jawablah semua pertanyaan di bawah ini dengan tepat untuk membuktikan pemahaman analisismu.
                        </p>
                      </div>
                    </div>

                    {/* Form Soal */}
                    <div className="space-y-8">
                      {(activeTab === "asam" ? KUIS_ASAM : KUIS_BASA).map((soal, sIdx) => (
                        <div key={soal.id} className="p-6 rounded-[2rem] border border-slate-100 bg-slate-50/40 space-y-4">
                          <div className="flex items-start gap-3">
                            <span className="inline-flex items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 font-bold px-2.5 py-1 text-xs shrink-0">
                              Soal {sIdx + 1}
                            </span>
                            <h4 className="font-semibold text-slate-800 text-sm leading-relaxed text-left">
                              {soal.tanya}
                            </h4>
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:pl-12">
                            {soal.opsi.map((opsi, oIdx) => {
                              const isSel = (activeTab === "asam" ? jawabanAsam[soal.id] : jawabanBasa[soal.id]) === oIdx;
                              const labelLetter = String.fromCharCode(65 + oIdx);

                              return (
                                <button key={oIdx} type="button" onClick={() => handlePilihOpsi(activeTab!, soal.id, oIdx)} className={`flex items-center justify-between p-4 bg-white border-2 rounded-xl transition-all duration-200 text-left group ${isSel ? "border-indigo-600 bg-indigo-50/50" : "border-transparent border-slate-200/60 hover:border-slate-300"}`}>
                                  <div className="flex items-center gap-4">
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${isSel ? "bg-indigo-600 text-white" : "bg-slate-50 text-indigo-600"}`}>
                                      {labelLetter}
                                    </div>
                                    <span className="text-xs font-semibold text-slate-700 leading-tight">{opsi}</span>
                                  </div>
                                  <CheckCircle2 className={`h-5 w-5 text-indigo-600 ${isSel ? "opacity-100" : "opacity-0"}`} />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Tampilan Pesan Salah */}
                    {errorPesan?.tipe === activeTab && (
                      <div className="p-4 bg-rose-50 text-rose-800 text-xs font-semibold rounded-2xl border border-rose-100 flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 shrink-0" />
                        <span>{errorPesan.teks}</span>
                      </div>
                    )}

                    {/* Tombol Aksi Kuis */}
                    <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-slate-100">
                      <button onClick={() => setFaseBelajar("materi")} className="w-full sm:flex-1 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl text-xs hover:bg-slate-200 transition-colors">
                        Intip Kembali Materi
                      </button>
                      <button onClick={() => handleKunciJawaban(activeTab!)} className="w-full sm:flex-2 px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl text-xs tracking-wider shadow-md hover:bg-indigo-700 transition-colors">
                        Kunci &amp; Selesaikan Sektor Kuis
                      </button>
                    </div>

                  </div>
                )}
              </div>
            )}

            {/* Action Footer Navigation Bar */}
            <footer className="w-full flex flex-col sm:flex-row items-center justify-between py-6 border-t border-slate-200/50 mt-6 gap-4">
              <button type="button" onClick={() => { if (activeTab) { setActiveTab(null); setFaseBelajar("materi"); } else { router.push("/student/pre-test"); } }} className="flex items-center gap-2 text-slate-600 font-bold hover:text-indigo-600 transition-colors">
                <ArrowLeft className="h-5 w-5" />
                <span>{activeTab ? "Kembali ke Menu Utama Modul" : "Kembali ke Sesi Pre-Test"}</span>
              </button>

              <button type="button" onClick={handleLanjutKeLab} disabled={!materiSelesai.asam || !materiSelesai.basa} className="w-full sm:w-auto group flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-8 py-4 font-bold text-white shadow-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-all">
                <span>Lanjut ke Meja Lab Virtual</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </button>
            </footer>

          </div>
        </main>
      </div>
    </div>
  );
}