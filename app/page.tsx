import Link from "next/link";
import HeroAktor from "@/components/HeroAktor";
import {
  FlaskConical,
  Hand,
  HeartPulse,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  FileText,
  BarChart3,
} from "lucide-react";

const ALUR_BELAJAR = [
  {
    step: "01",
    title: "Masuk dengan Kode Kelas",
    desc: "Tanpa email atau HP. Siswa cukup masukkan Kode Kelas dari guru, NIS, dan Nama Lengkap.",
    color: "from-indigo-500 to-blue-600",
  },
  {
    step: "02",
    title: "Pre-Test Diagnostik",
    desc: "Mengukur pemahaman awal siswa tentang sifat asam-basa (terkunci 1× pengerjaan agar valid).",
    color: "from-purple-500 to-indigo-600",
  },
  {
    step: "03",
    title: "Praktikum Lab Virtual 3D",
    desc: "Campur hingga 3 dari 13 bahan harian, uji lakmus merah-biru, dan ukur pH pakai 5 gerakan tangan!",
    color: "from-teal-500 to-emerald-600",
  },
  {
    step: "04",
    title: "Jurnal Refleksi & LKPD",
    desc: "Catat hasil pengamatan, unduh Laporan Praktikum (PDF) berparaf guru, dan isi refleksi.",
    color: "from-amber-500 to-orange-600",
  },
  {
    step: "05",
    title: "Post-Test & Angket SUS",
    desc: "Evaluasi akhir otomatis menghitung N-Gain peningkatan belajar dan skor kegunaan SUS.",
    color: "from-rose-500 to-pink-600",
  },
];

const LIMA_GESTUR = [
  {
    icon: "👆",
    name: "Jari Telunjuk",
    code: "Index Pointing",
    action: "Pilih Bahan (Dwell 800ms)",
    desc: "Arahkan ujung telunjuk ke salah satu dari 13 botol bahan makanan/minuman dan tahan 0,8 detik.",
    tone: "bg-indigo-50 border-indigo-200 text-indigo-900",
  },
  {
    icon: "👍",
    name: "Acung Jempol",
    code: "Thumb Up",
    action: "Konfirmasi & Tuang",
    desc: "Angkat jempol untuk menuangkan bahan terpilih ke dalam tabung reaksi atau melanjutkan tahap.",
    tone: "bg-emerald-50 border-emerald-200 text-emerald-900",
  },
  {
    icon: "🖐️",
    name: "Telapak Terbuka",
    code: "Open Palm",
    action: "Batalkan Pilihan",
    desc: "Buka kelima jari tangan untuk membatalkan bahan yang belum jadi dituangkan.",
    tone: "bg-rose-50 border-rose-200 text-rose-900",
  },
  {
    icon: "✌️",
    name: "Dua Jari (V)",
    code: "Peace Sign",
    action: "Celup Kertas Lakmus",
    desc: "Tunjukkan dua jari untuk mencelupkan kertas lakmus merah & biru lalu tebak perubahan warnanya.",
    tone: "bg-sky-50 border-sky-200 text-sky-900",
  },
  {
    icon: "✊",
    name: "Kepalan Tangan",
    code: "Fist",
    action: "Aduk & Cek Nilai pH",
    desc: "Kepalkan tangan untuk mengaduk larutan hingga homogen dan membuka nilai pH presisi serta organ 3D.",
    tone: "bg-amber-50 border-amber-200 text-amber-900",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#FAF9F7] text-slate-900">
      {/* 1. INTERACTIVE KINETIC HERO SECTION DENGAN DUO KARAKTER TANPA BACKGROUND */}
      <HeroAktor aktor="/images/hero-duo-nobg.png" mulai="/student/identity" />

      {/* 2. TENTANG VIREXA & KEUNGGULAN UTAMA */}
      <section id="tentang" className="max-w-7xl mx-auto px-6 py-20 space-y-12">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Apa Itu VIREXA?
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Virtual Interactive Reaction Experiment Laboratory
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            <strong>VIREXA</strong> adalah media pembelajaran IPA SMP materi{" "}
            <strong>Asam dan Basa</strong> berbasis <em>Virtual Laboratory</em> interaktif dengan
            kendali <strong>Hand Gesture (MediaPipe Hands 21 Keypoints)</strong>. Siswa belajar
            melalui bahan makanan &amp; minuman sehari-hari tanpa risiko bahan kimia berbahaya,
            tanpa perlu kartu fisik, dan langsung terhubung ke rekap nilai guru secara real-time.
          </p>
        </div>

        {/* 4 Highlight Angka Kunci */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { num: "13", label: "Bahan Makanan & Minuman", sub: "Referensi FDA, Reddy & PubChem", color: "text-indigo-600" },
            { num: "5", label: "Gerakan Tangan Alami", sub: "Deteksi MediaPipe 21 Keypoints", color: "text-emerald-600" },
            { num: "3", label: "Visualisasi Organ Tubuh", sub: "Gigi, Lambung & Usus, Ginjal", color: "text-rose-600" },
            { num: "100%", label: "Tersimpan Real-Time", sub: "MongoDB Atlas + Ekspor Excel 7 Sheet", color: "text-amber-600" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="lab-card-3d bg-white rounded-3xl p-6 border border-slate-200/80 text-center"
            >
              <div className={`font-display text-4xl font-black ${stat.color}`}>{stat.num}</div>
              <div className="text-sm font-extrabold text-slate-900 mt-1.5">{stat.label}</div>
              <div className="text-xs text-slate-500 mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. ALUR PEMBELAJARAN 5 LANGKAH */}
      <section id="alur" className="bg-white border-y border-slate-200/80 py-20">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-block px-4 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold uppercase tracking-wider">
              Alur Terstruktur
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              5 Langkah Belajar di VIREXA
            </h2>
            <p className="text-sm text-slate-600">
              Dirancang khusus untuk siswa SMP agar setiap tahapan praktikum tercatat otomatis dan mudah diikuti.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {ALUR_BELAJAR.map((item) => (
              <div
                key={item.step}
                className="claude-card rounded-3xl bg-[#FAF9F7] border border-slate-200 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <span
                    className={`inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br ${item.color} text-white font-black text-sm shadow-md mb-4`}
                  >
                    {item.step}
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-900 mb-1.5">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
                <div className="h-1.5 w-12 rounded-full bg-indigo-200" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. KENALI 5 GERAKAN TANGAN */}
      <section id="gestur" className="max-w-7xl mx-auto px-6 py-20 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-extrabold uppercase tracking-wider">
            <Hand className="w-3.5 h-3.5" />
            Interaksi Tanpa Mouse
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Kendalikan Lab dengan 5 Gestur Tangan
          </h2>
          <p className="text-sm text-slate-600">
            Cukup gunakan kamera laptop/komputer sekolah — MediaPipe Hands membaca 21 titik sendi tangan secara real-time.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {LIMA_GESTUR.map((g) => (
            <div
              key={g.name}
              className={`lab-card-3d rounded-3xl border-2 p-5 flex flex-col justify-between gap-3 ${g.tone}`}
            >
              <div>
                <div className="text-4xl mb-3">{g.icon}</div>
                <div className="text-[10px] font-black uppercase tracking-wider opacity-70">
                  {g.code}
                </div>
                <h3 className="text-base font-black mt-0.5">{g.name}</h3>
                <div className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-white/80 text-[11px] font-extrabold shadow-sm">
                  {g.action}
                </div>
                <p className="text-xs mt-3 leading-relaxed opacity-90">{g.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. VISUALISASI 3 ORGAN TUBUH INTERAKTIF */}
      <section id="organ" className="bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 text-white py-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-emerald-300">
              <HeartPulse className="w-3.5 h-3.5" />
              Visualisasi Dampak pH Interaktif
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
              Lihat Langsung Dampak Larutan pada 3 Organ Tubuh
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Setelah mencampur bahan dan mengukur pH logaritmik, siswa dapat memperbesar (zoom)
              tampilan organ <strong>Gigi Berjejer</strong>, <strong>Lambung &amp; Usus</strong>,
              serta <strong>Sepasang Ginjal</strong> dengan penjelasan bahasa SMP yang mudah dipahami.
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  <strong>Gigi (pH &lt; 5,5):</strong> Peringatan risiko terkikisnya lapisan luar gigi (Dawes, 2003).
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  <strong>Lambung (pH &lt; 3,5):</strong> Pengingat konseptual iritasi lambung saat perut kosong.
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  <strong>Ginjal (pH &lt; 3,0):</strong> Pengingat pentingnya minum air putih menjaga keseimbangan cairan.
                </span>
              </li>
            </ul>
            <p className="text-[11px] text-slate-400 italic">
              *Visualisasi ini merupakan pengingat edukatif pembelajaran IPA, bukan diagnosis medis.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { img: "/images/organs/andi-body.jpg", title: "Tubuh Andi" },
              { img: "/images/organs/zoom-gigi.jpg", title: "Zoom Gigi" },
              { img: "/images/organs/zoom-lambung.jpg", title: "Lambung & Usus" },
              { img: "/images/organs/zoom-ginjal.jpg", title: "Sepasang Ginjal" },
            ].map((o) => (
              <div
                key={o.title}
                className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-2.5 text-center space-y-2 hover:bg-white/15 transition-colors"
              >
                <div className="aspect-square rounded-2xl overflow-hidden bg-white">
                  <img
                    src={o.img}
                    alt={o.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-xs font-extrabold text-white">{o.title}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PORTAL 3 PERAN: SISWA, GURU IPA, & SUPER ADMIN */}
      <section className="max-w-7xl mx-auto px-6 py-20 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="font-display text-3xl font-extrabold text-slate-900">
            Siap Memulai Bersama VIREXA?
          </h2>
          <p className="text-sm text-slate-600">
            Pilih akses sesuai peranmu di sekolah.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Siswa */}
          <div className="lab-card-3d bg-white rounded-3xl p-6 border-2 border-indigo-100 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <FlaskConical className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">Siswa SMP</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Masuk langsung menggunakan <strong>Kode Kelas dari Guru</strong> dan <strong>NIS</strong>.
                Ikuti Pre-Test, praktikum Lab Virtual 3D, unduh Laporan PDF, refleksi, dan Post-Test.
              </p>
            </div>
            <Link
              href="/student/identity"
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-md transition-colors"
            >
              <span>Masuk Lab Siswa</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Guru IPA */}
          <div className="lab-card-3d bg-white rounded-3xl p-6 border-2 border-emerald-100 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">Guru IPA</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Buat banyak kelas per tahun ajaran dengan <strong>Kode Kelas unik</strong>, nilai
                LKPD siswa secara cepat, dan unduh rekap <strong>Excel 7-Sheet (.xlsx)</strong> kapan saja.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/login"
                className="py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black text-center shadow-sm transition-colors"
              >
                Login Guru
              </Link>
              <Link
                href="/register"
                className="py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-black text-center transition-colors"
              >
                Daftar Guru
              </Link>
            </div>
          </div>

          {/* Super Admin / Research Hub */}
          <div className="lab-card-3d bg-white rounded-3xl p-6 border-2 border-slate-200 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">Super Admin &amp; Research Hub</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Pantau seluruh statistik penelitian secara otomatis (N-Gain, Akurasi 5 Gestur, FPS,
                Respons Organ, Skor SUS Q1–Q10), setujui akun guru, dan ekspor data penelitian.
              </p>
            </div>
            <Link
              href="/login"
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black flex items-center justify-center gap-2 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Login Pengelola</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <img src="/images/virexa-logo.png" alt="VIREXA" className="h-8 w-auto object-contain" />
            <span>
              <strong>VIREXA</strong> — Virtual Interactive Reaction Experiment Laboratory
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-indigo-500" />
              RPL Universitas Syiah Kuala • SMP Negeri 8 Banda Aceh
            </span>
          </div>
        </div>
      </footer>
    </main>
  );
}
