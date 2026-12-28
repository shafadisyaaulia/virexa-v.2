"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";

const bulat = Plus_Jakarta_Sans({ subsets: ["latin"] });
const judul = "text-4xl font-extrabold tracking-tight md:text-5xl";

const ANGKA = [
  ["13", "Bahan makanan & minuman", "#5b3fe0", "80%"],
  ["5", "Gerakan tangan", "#0e9f6e", "55%"],
  ["3", "Visualisasi organ", "#3b82f6", "40%"],
  ["100%", "Tersimpan real-time", "#f59e0b", "100%"],
];

const LANGKAH = [
  ["Masuk kelas", "Kode kelas, NIS, dan nama. Tanpa email atau HP.", "#4f7df3"],
  ["Pre-test", "Cek pemahaman awal, sekali pengerjaan.", "#8b5cf6"],
  ["Lab virtual 3D", "Campur hingga 3 bahan, uji lakmus, ukur pH.", "#10b981"],
  ["Refleksi & LKPD", "Catat pengamatan dan unduh laporan PDF.", "#f59e0b"],
  ["Post-test & SUS", "N-Gain dan skor kegunaan dihitung otomatis.", "#e23d78"],
];

// nama, aksi, jari yang terbuka [jempol, telunjuk, tengah, manis, kelingking]
const GESTUR = [
  ["Jari telunjuk", "Tahan 0,8 detik untuk memilih bahan", [0, 1, 0, 0, 0]],
  ["Acung jempol", "Tuang bahan ke tabung reaksi", [1, 0, 0, 0, 0]],
  ["Telapak terbuka", "Batalkan pilihan", [1, 1, 1, 1, 1]],
  ["Dua jari", "Celupkan kertas lakmus", [0, 1, 1, 0, 0]],
  ["Kepalan", "Aduk larutan dan buka nilai pH", [0, 0, 0, 0, 0]],
] as const;

const AKSES = [
  ["Siswa SMP", "Pre-test, praktikum, laporan, refleksi, dan post-test.", "#5b3fe0", [["Masuk lab siswa", "/student/identity"]]],
  ["Guru IPA", "Buat kelas, nilai LKPD, dan unduh rekap Excel.", "#0e9f6e", [["Login guru", "/login"], ["Daftar", "/register"]]],
  ["Super admin", "Pantau statistik penelitian dan ekspor data.", "#1e1b4b", [["Login pengelola", "/login"]]],
] as const;

// 21 titik tangan sesuai gestur
function tangan(j: readonly number[]) {
  const t = j[0]
    ? j[1]
      ? [[-62, -45], [-80, -72], [-95, -95]]
      : [[-55, -60], [-62, -105], [-66, -148]]
    : [[-60, -45], [-48, -68], [-18, -76]];
  const p = [[0, 0], [-35, -18], ...t];
  [[-28, -90, -16], [0, -95, 0], [25, -88, 13], [47, -72, 28]].forEach(([x, y, s], f) => {
    const buka = j[f + 1];
    p.push(
      [x, y],
      [x + (buka ? s * 0.45 : 0), y - (buka ? 40 : 28)],
      [x + (buka ? s * 0.75 : 2), y - (buka ? 72 : 8)],
      [x + (buka ? s : 4), y - (buka ? 100 : -18)]
    );
  });
  return p;
}

const TULANG = [
  [0, 1, 2, 3, 4],
  [0, 5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
  [0, 17, 18, 19, 20],
  [5, 9, 13, 17],
];

export default function BagianLab({
  organ = [
    "/images/organs/andi-body.jpg",
    "/images/organs/zoom-gigi.jpg",
    "/images/organs/zoom-lambung.jpg",
    "/images/organs/zoom-ginjal.jpg",
  ],
}) {
  const root = useRef<HTMLDivElement>(null);
  const alur = useRef<HTMLElement>(null);
  const [maju, setMaju] = useState(0);
  const [g, setG] = useState(0);
  const [diam, setDiam] = useState(false);
  const [ph, setPh] = useState(7);

  useEffect(() => {
    const rootEl = root.current;
    const alurEl = alur.current;
    if (!rootEl || !alurEl) return;

    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && e.target.setAttribute("data-tampil", "")),
      { threshold: 0.2 }
    );
    rootEl.querySelectorAll("[data-lihat]").forEach((el) => io.observe(el));

    const gulir = () => {
      const r = alurEl.getBoundingClientRect();
      setMaju(Math.min(Math.max((window.innerHeight * 0.8 - r.top) / (r.height * 0.8), 0), 1));
    };
    window.addEventListener("scroll", gulir, { passive: true });
    gulir();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", gulir);
    };
  }, []);

  useEffect(() => {
    if (diam) return;
    const t = setInterval(() => setG((n) => (n + 1) % 5), 2200);
    return () => clearInterval(t);
  }, [diam]);

  return (
    <div ref={root} className={`${bulat.className} overflow-x-clip text-[#2a1a4a]`}>
      <style>{`
        [data-lihat]{opacity:0;translate:0 60px;transition:opacity .7s,translate .8s cubic-bezier(.3,1.5,.5,1)}
        [data-lihat][data-tampil]{opacity:1;translate:0}
        .isi{height:0;transition:height 1.8s .3s cubic-bezier(.3,1.2,.5,1)}
        [data-tampil] .isi{height:var(--t)}
        @keyframes ombak{to{transform:translateX(-50%)}}
        @keyframes naik{from{translate:0 0;opacity:1}to{translate:0 -110px;opacity:0}}
        @media (prefers-reduced-motion:reduce){[data-lihat]{opacity:1;translate:0}svg,i{animation:none!important}}
      `}</style>

      <section id="tentang" className="relative bg-white px-6 py-24 text-center">
        <h2 className={`${judul} text-[#2a1a4a]`}>Lab tanpa takut tumpah</h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
          VIREXA (Virtual Interactive Reaction Experiment Laboratory) mengajak siswa SMP belajar asam dan basa lewat bahan sehari-hari, cukup dengan gerakan tangan.
        </p>
        <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-8 md:grid-cols-4">
          {ANGKA.map(([n, teks, c, t]) => (
            <div key={teks} data-lihat>
              <div className="relative mx-auto h-56 w-24 overflow-hidden rounded-b-full border-4 border-t-8 border-indigo-200 bg-white shadow-sm">
                <div className="isi absolute inset-x-0 bottom-0" style={{ background: c, ["--t" as string]: t }}>
                  {[20, 50, 70].map((x, i) => (
                    <i
                      key={x}
                      className="absolute bottom-2 h-2.5 w-2.5 rounded-full bg-white/70"
                      style={{ left: `${x}%`, animation: `naik ${2 + i * 0.6}s ${i * 0.4}s infinite` }}
                    />
                  ))}
                </div>
                <b className="absolute inset-x-0 bottom-8 text-4xl font-extrabold text-white [text-shadow:0_2px_0_#2a1a4a,0_0_8px_#2a1a4a]">
                  {n}
                </b>
              </div>
              <p className="mt-3 font-semibold">{teks}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="alur" ref={alur} className="overflow-hidden bg-white px-6 pt-24 text-center">
        <h2 className={judul}>
          Lima Langkah <span className="text-[#5b3fe0]">Jadi Ilmuwan</span>
        </h2>
        <p className="mt-3 text-slate-500">Scroll atau tekan kartunya untuk memutar.</p>
        <div className="relative mx-auto mt-14 h-[440px] max-w-6xl">
          <div
            aria-hidden
            className="absolute left-1/2 top-24 h-[1040px] w-[1040px] -translate-x-1/2 rounded-full border-[120px] border-indigo-50"
          />
          {LANGKAH.map(([nama, teks], i) => {
            const k = i - Math.round(maju * 4);
            return (
              <button
                key={nama}
                onClick={() => setMaju(i / 4)}
                className={`absolute left-1/2 top-0 -ml-28 h-72 w-56 rounded-[2.5rem] border p-6 text-left transition-all duration-700 ${
                  k === 0
                    ? "z-10 border-indigo-300 bg-gradient-to-b from-[#6546f0] via-[#5b3fe0] to-[#3f26b3] text-white shadow-2xl"
                    : "border-indigo-200 bg-indigo-50/80 text-[#2a1a4a]"
                }`}
                style={{ transform: `rotate(${k * 29}deg) scale(${k ? 0.85 : 1})`, transformOrigin: "50% 580px" }}
              >
                <b className={`text-6xl font-extrabold ${k === 0 ? "text-[#ffd23f]" : "text-[#5b3fe0]/70"}`}>{i + 1}</b>
                <span className="mt-6 block text-xl font-bold">{nama}</span>
                <span className="mt-2 block text-sm opacity-85">{teks}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section id="gestur" className="overflow-hidden bg-white py-24 text-center">
        <h2 className={judul}>
          Tanganmu <span className="text-[#5b3fe0]">Alat Labnya</span>
        </h2>
        <div className="relative mx-auto mt-12 h-[460px]" onPointerLeave={() => setDiam(false)}>
          {GESTUR.map(([nama, aksi, jari], i) => {
            const k = ((i - g + 7) % 5) - 2;
            const titik = tangan(jari);
            return (
              <button
                key={nama}
                onClick={() => {
                  setG(i);
                  setDiam(true);
                }}
                aria-pressed={k === 0}
                className="absolute left-1/2 top-0 -ml-36 flex h-[440px] w-72 flex-col items-center justify-between rounded-[3rem] border border-indigo-300 bg-gradient-to-b from-[#6546f0] via-[#5b3fe0] to-[#2a1a4a] p-7 text-white shadow-xl transition-all duration-700"
                style={{
                  transform: `translateX(${k * 250}px) scale(${k ? 0.76 : 1})`,
                  opacity: k ? 0.45 : 1,
                  zIndex: 5 - Math.abs(k),
                }}
              >
                <svg viewBox="-130 -215 240 240" className="w-full" aria-hidden>
                  <path
                    d={TULANG.map((j) => "M" + j.map((n) => titik[n].join(" ")).join("L")).join("")}
                    fill="none"
                    stroke="#fff"
                    strokeWidth="5"
                    strokeLinejoin="round"
                  />
                  {titik.map(([x, y], n) => (
                    <circle key={n} cx={x} cy={y} r="6" fill="#ffd23f" stroke="#2a1a4a" strokeWidth="2" />
                  ))}
                </svg>
                <span>
                  <b className="block text-2xl">{nama}</b>
                  <span className="mt-1 block text-sm text-white/85">{aksi}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section id="organ" className="relative bg-white px-6 py-24 text-center">
        <h2 className={judul}>
          Apa kata <span className="text-[#5b3fe0]">tubuhmu?</span>
        </h2>
        <p className="mt-4 text-lg text-slate-600">Geser pH untuk melihat respons edukatif pada gigi, lambung, dan ginjal.</p>
        <input
          type="range"
          min="2"
          max="10"
          step="0.1"
          value={ph}
          onChange={(e) => setPh(+e.target.value)}
          aria-label="Nilai pH"
          className="mt-8 h-4 w-full max-w-xl cursor-pointer appearance-none rounded-full bg-[linear-gradient(90deg,#ef4444,#f59e0b,#10b981,#3b82f6,#5b3fe0)] accent-[#2a1a4a]"
        />
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
          <p className="text-6xl font-extrabold text-[#2a1a4a]">pH {ph.toFixed(1)}</p>
          <span
            className={`rounded-full px-4 py-1.5 text-sm font-bold text-white ${
              ph < 5.5
                ? "bg-amber-500"
                : ph < 6.95
                ? "bg-yellow-500 text-[#2a1a4a]"
                : ph <= 7.05
                ? "bg-emerald-600"
                : "bg-[#5b3fe0]"
            }`}
          >
            {ph < 4 ? "Asam Kuat" : ph < 6.95 ? "Asam Lemah" : ph <= 7.05 ? "Netral" : "Basa"}
          </span>
        </div>
        <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-5 lg:grid-cols-4">
          {[
            {
              nama: "Tubuh",
              status: ph < 5.5 ? "Waspada Asam" : ph > 7.5 ? "Sifat Basa" : "Kondisi Netral",
              teks:
                ph < 5.5
                  ? "Larutan cukup asam — perhatikan efeknya pada gigi, lambung, dan ginjal."
                  : ph > 7.5
                  ? "Larutan bersifat basa — lihat bagaimana organ menjaga keseimbangan pH."
                  : "Mendekati netral — relatif aman dan seimbang bagi tubuh.",
              aktif: ph < 5.5 ? "border-indigo-300 bg-indigo-50 text-[#2a1a4a]" : ph > 7.5 ? "border-blue-300 bg-blue-50 text-[#2a1a4a]" : "border-emerald-200 bg-emerald-50/70 text-[#2a1a4a]",
              badge: ph < 5.5 ? "bg-indigo-600 text-white" : ph > 7.5 ? "bg-blue-600 text-white" : "bg-emerald-600 text-white",
            },
            {
              nama: "Email gigi",
              status: ph < 5.5 ? "Risiko Erosi (< 5,5)" : "Aman (≥ 5,5)",
              teks:
                ph < 5.5
                  ? "Berisiko terkikis (demineralisasi) karena berada di bawah batas kritis pH 5,5."
                  : "Aman — berada di atas batas kritis pengikisan email gigi (pH 5,5).",
              aktif: ph < 5.5 ? "border-amber-500 bg-amber-500 text-white shadow-lg" : "border-indigo-200 bg-indigo-50/70 text-[#2a1a4a]",
              badge: ph < 5.5 ? "bg-white text-amber-700" : "bg-emerald-600 text-white",
            },
            {
              nama: "Lambung",
              status: ph < 4 ? "Asam Tinggi" : ph > 8 ? "Menetralkan" : "Stabil",
              teks:
                ph < 4
                  ? "Konsumsi asam kuat berlebih dapat memicu perih pada lambung sensitif."
                  : ph > 8
                  ? "Bersifat basa — dapat membantu menetralkan kelebihan asam sementara."
                  : "Lambung secara alami asam (pH 1,5–3,5); satu makanan tidak menentukan kondisinya.",
              aktif:
                ph < 4
                  ? "border-orange-400 bg-orange-500 text-white shadow-lg"
                  : ph > 8
                  ? "border-sky-400 bg-sky-600 text-white shadow-lg"
                  : "border-indigo-200 bg-indigo-50/70 text-[#2a1a4a]",
              badge: ph < 4 ? "bg-white text-orange-700" : ph > 8 ? "bg-white text-sky-700" : "bg-indigo-600 text-white",
            },
            {
              nama: "Ginjal",
              status: ph < 5.5 ? "Buang Ion H⁺" : ph > 8 ? "Atur HCO₃⁻" : "Seimbang",
              teks:
                ph < 5.5
                  ? "Ikut mengekskresikan kelebihan ion H⁺ agar pH darah tetap stabil (7,35–7,45)."
                  : ph > 8
                  ? "Menyesuaikan ion bikarbonat (HCO₃⁻) untuk menjaga keseimbangan asam-basa darah."
                  : "Menjaga keseimbangan asam-basa darah tetap stabil di kisaran 7,35–7,45.",
              aktif:
                ph < 5.5
                  ? "border-indigo-500 bg-[#5b3fe0] text-white shadow-lg"
                  : ph > 8
                  ? "border-teal-500 bg-teal-600 text-white shadow-lg"
                  : "border-indigo-200 bg-indigo-50/70 text-[#2a1a4a]",
              badge: ph < 5.5 ? "bg-[#ffd23f] text-[#2a1a4a]" : ph > 8 ? "bg-white text-teal-700" : "bg-emerald-600 text-white",
            },
          ].map((item, i) => (
            <figure
              key={item.nama}
              data-lihat
              className={`rounded-[2.5rem] border p-3 transition-all duration-300 ${item.aktif}`}
              style={{ transitionDelay: `${i * 0.1}s` }}
            >
              <img
                src={organ[i]}
                alt={item.nama}
                className="aspect-square w-full rounded-[2rem] bg-white object-cover transition-transform duration-500 hover:scale-110"
              />
              <figcaption className="mt-3 px-1">
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${item.badge}`}>
                  {item.status}
                </span>
                <b className="mt-1.5 block text-lg">{item.nama}</b>
                <span className="mt-1 block text-xs leading-relaxed opacity-90">{item.teks}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-8 text-sm text-slate-500">Pengingat edukatif, bukan diagnosis medis.</p>
      </section>

      <section className="relative bg-white px-6 py-24 text-center">
        <h2 className={`${judul} text-[#2a1a4a]`}>
          Pilih <span className="text-[#5b3fe0]">pintu labmu</span>
        </h2>
        <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">
          {AKSES.map(([nama, teks, c, tombol], i) => (
            <div key={nama} data-lihat style={{ transitionDelay: `${i * 0.12}s` }}>
              <div className="group relative h-full overflow-hidden rounded-[2.5rem] border border-indigo-200 bg-white p-7 shadow-sm">
                <div
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-3 transition-all duration-700 group-hover:h-full"
                  style={{ background: c }}
                />
                <div className="relative flex h-full flex-col transition-colors duration-500 group-hover:text-white">
                  <h3 className="text-2xl font-bold">{nama}</h3>
                  <p className="mb-6 mt-2 flex-1">{teks}</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {tombol.map(([label, url]) => (
                      <Link
                        key={label}
                        href={url}
                        className="rounded-full border-2 border-[#2a1a4a] bg-[#ffd23f] px-5 py-3 font-bold text-[#2a1a4a] transition-transform hover:scale-105 active:scale-95"
                      >
                        {label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
