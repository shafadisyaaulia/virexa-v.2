"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Anton, Fredoka } from "next/font/google";
import { ChevronDown, Sparkles } from "lucide-react";

const raksasa = Anton({ weight: "400", subsets: ["latin"] });
const bulat = Fredoka({ subsets: ["latin"] });

const LARUTAN = {
  asam: {
    nama: "Cuka",
    ph: "pH 3.1",
    bg: "radial-gradient(circle at 50% 35%, #ff5c93 0%, #d9266a 55%, #9d174d 100%)",
    cair: "#ff6fa5",
    ucap: "Uuh, asam! Lakmus biru jadi merah!",
    filter: "hue-rotate(-50deg) saturate(1.15)",
  },
  netral: {
    nama: "Air",
    ph: "pH 7.0",
    bg: "radial-gradient(circle at 50% 35%, #7357f6 0%, #5b3fe0 55%, #3b24a8 100%)",
    cair: "#a58bff",
    ucap: "Halo, saintis muda! Yuk eksperimen!",
    filter: "none",
  },
  basa: {
    nama: "Soda kue",
    ph: "pH 8.3",
    bg: "radial-gradient(circle at 50% 35%, #19b5a9 0%, #0e8f86 55%, #0a5c57 100%)",
    cair: "#4fe0b8",
    ucap: "Wah, basa! Lakmus merah jadi biru!",
    filter: "hue-rotate(110deg) saturate(1.05)",
  },
} as const;
type Jenis = keyof typeof LARUTAN;

const ikut = (d: number) => ({
  transform: `translate(calc(var(--mx,0) * ${d}px), calc(var(--my,0) * ${d}px))`,
});
const TINTA = "#2a1a4a";

export default function HeroAktor({
  aktor = "/images/hero-aktor-3d.jpg",
  mulai = "/student/identity",
}: {
  aktor?: string;
  mulai?: string;
}) {
  const [jenis, setJenis] = useState<Jenis>("netral");
  const [lompat, setLompat] = useState(0);
  const root = useRef<HTMLElement>(null);
  const L = LARUTAN[jenis];

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const huruf = el.querySelectorAll<HTMLElement>("[data-huruf]");
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      raf = 0,
      px = -999;

    const gerak = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      px = e.clientX;
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };

    const frame = () => {
      vx = (vx + (tx - x) * 0.06) * 0.82;
      vy = (vy + (ty - y) * 0.06) * 0.82;
      x += vx;
      y += vy;
      el.style.setProperty("--mx", String(x));
      el.style.setProperty("--my", String(y));
      huruf.forEach((h) => {
        const r = h.getBoundingClientRect();
        const dekat = Math.max(0, 1 - Math.abs(px - r.left - r.width / 2) / 320);
        h.style.transform = `scaleY(${1 + dekat * 0.28})`;
      });
      raf = requestAnimationFrame(frame);
    };

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      raf = requestAnimationFrame(frame);
    }
    el.addEventListener("pointermove", gerak);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", gerak);
    };
  }, []);

  return (
    <section
      ref={root}
      style={{ background: L.bg }}
      className={`${bulat.className} relative flex min-h-screen flex-col items-center justify-between overflow-hidden text-white transition-all duration-700`}
    >
      <style>{`
        @keyframes jatuh{from{translate:0 -110vh}70%{translate:0 24px}to{translate:0 0}}
        @keyframes masuk{from{translate:0 60px;opacity:0}65%{translate:0 -12px;opacity:1}to{translate:0 0;opacity:1}}
        @keyframes loncat{20%{scale:1.06 .94}50%{translate:0 -34px;scale:.96 1.05}80%{scale:1.03 .97}}
        @keyframes layang{50%{translate:0 -16px;rotate:7deg}}
        @media (prefers-reduced-motion:reduce){section *{animation:none!important}}
      `}</style>

      {/* Dekorasi Grid Halus & Cahaya Bokeh agar Tidak Polos */}
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.65) 1.5px, transparent 1.5px)",
          backgroundSize: "34px 34px",
        }}
      />
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/15 blur-3xl animate-claude-float" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-amber-300/20 blur-3xl animate-claude-float-delayed" />

      {/* Top Floating Navbar */}
      <header className="relative z-40 w-full max-w-7xl px-6 py-4 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 bg-white/95 px-4 py-1.5 rounded-full shadow-lg"
        >
          <img src="/images/virexa-logo.png" alt="VIREXA" className="h-8 w-auto object-contain" />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-white/90">
          <a href="#tentang" className="hover:text-white transition-colors">
            Tentang VIREXA
          </a>
          <a href="#alur" className="hover:text-white transition-colors">
            Alur Belajar
          </a>
          <a href="#gestur" className="hover:text-white transition-colors">
            5 Gestur
          </a>
          <a href="#organ" className="hover:text-white transition-colors">
            Organ 3D
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-sm font-semibold transition-all"
          >
            Portal Guru &amp; Admin
          </Link>
          <Link
            href={mulai}
            className="hidden sm:inline-block px-5 py-2 rounded-full bg-white text-sm font-bold shadow-lg transition-transform hover:scale-105"
            style={{ color: TINTA }}
          >
            Masuk Siswa
          </Link>
        </div>
      </header>

      {/* Tipografi Raksasa Kinetik VIREXA */}
      <h1
        aria-label="Virexa"
        className={`${raksasa.className} pointer-events-none select-none absolute inset-x-0 top-[9vh] flex justify-center text-[29vw] leading-none`}
        style={ikut(-14)}
      >
        {[..."VIREXA"].map((h, i) => (
          <span
            key={i}
            aria-hidden
            style={{ animation: `jatuh .8s ${i * 0.07}s both cubic-bezier(.3,.7,.4,1)` }}
          >
            <span
              data-huruf
              className="inline-block origin-bottom bg-gradient-to-b from-white/95 to-white/10 bg-clip-text text-transparent"
            >
              {h}
            </span>
          </span>
        ))}
      </h1>

      {/* Bola Molekul 3D Melayang Mengikuti Parallax Mouse */}
      {(
        [
          ["H₂O", "left-[7%] top-[20%]", 44],
          ["H⁺", "right-[10%] top-[16%]", -36],
          ["OH⁻", "right-[18%] top-[54%]", 54],
          ["pH", "left-[16%] top-[52%]", -48],
        ] as const
      ).map(([t, pos, d], i) => (
        <div key={t} className={`pointer-events-none absolute z-20 hidden sm:block ${pos}`} style={ikut(d)}>
          <span
            className="grid h-16 w-16 place-items-center rounded-full text-xl font-bold shadow-2xl border-2 border-white/50"
            style={{
              background: "radial-gradient(circle at 30% 25%,#fff,#ffd23f 45%,#e08a00)",
              color: TINTA,
              animation: `layang ${3 + i * 0.5}s ease-in-out infinite`,
            }}
          >
            {t}
          </span>
        </div>
      ))}

      {/* Karakter 3D Pixar Realistis di Tengah (Klik untuk Melompat!) */}
      <div
        key={lompat}
        onClick={() => setLompat((n) => n + 1)}
        title="Klik aku untuk melompat!"
        className="relative z-20 mt-4 mb-2 flex items-center justify-center cursor-pointer"
        style={{ animation: lompat ? "loncat .7s" : "masuk .9s .25s both" }}
      >
        <div className="relative flex items-center justify-center" style={ikut(16)}>
          {/* Ring Cahaya 3D & Bintang Dekoratif di Belakang Karakter */}
          <div className="absolute -inset-4 rounded-full bg-white/20 blur-2xl pointer-events-none" />
          <div className="relative w-[290px] h-[290px] sm:w-[370px] sm:h-[370px] lg:w-[430px] lg:h-[430px] rounded-[46px] p-2 bg-white/20 backdrop-blur-md border-2 border-white/40 shadow-[0_28px_70px_rgba(15,23,42,0.35)] overflow-hidden">
            <img
              src={aktor}
              alt="Saintis Muda VIREXA 3D"
              className="w-full h-full object-cover rounded-[38px] transition-all duration-700"
              style={{ filter: L.filter }}
            />
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-slate-950/55 backdrop-blur-md border border-white/25 text-[11px] font-bold text-white whitespace-nowrap flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Klik karakter • Gerakkan mouse</span>
            </div>
          </div>
        </div>
      </div>

      {/* Balon Ucapan Reaktif */}
      <p
        key={jenis}
        className="relative z-30 lg:absolute lg:right-[14%] lg:top-[25%] rounded-full lg:rounded-bl-none bg-white px-5 py-2.5 text-base sm:text-lg font-bold shadow-2xl mx-4"
        style={{ color: TINTA, animation: "masuk .45s" }}
      >
        {L.ucap}
      </p>

      {/* Bar Bawah Hero: CTA Kiri + Pilihan Larutan Kanan + Scroll Hint Tengah */}
      <div className="relative z-30 w-full max-w-7xl px-6 pb-8 pt-4 flex flex-col lg:flex-row items-center lg:items-end justify-between gap-6">
        {/* CTA Kiri */}
        <div className="max-w-sm text-center lg:text-left">
          <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-xs font-bold mb-2">
            ✨ Media Pembelajaran IPA SMP • MediaPipe 3D
          </span>
          <p className="text-2xl sm:text-3xl font-bold leading-tight">
            Ungkap rahasia dunia asam &amp; basa
          </p>
          <p className="mt-1.5 text-sm text-white/90">
            Praktikum 13 bahan harian, uji kertas lakmus, dan dampak 3 organ tubuh langsung pakai gerakan tanganmu!
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
            <Link
              href={mulai}
              className="inline-block rounded-full bg-white px-7 py-3.5 text-base font-bold shadow-xl transition-transform hover:scale-105 active:scale-95"
              style={{ color: TINTA }}
            >
              Mulai Eksperimen 🚀
            </Link>
            <a
              href="#tentang"
              className="inline-flex items-center gap-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 px-5 py-3.5 text-sm font-bold transition-all"
            >
              <span>Pelajari Fitur</span>
              <ChevronDown className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Pilihan Larutan Kanan (Ubah Warna & Suasana Live!) */}
        <div className="rounded-3xl bg-white/20 p-4 backdrop-blur-md border border-white/30 shadow-2xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-white/90">
            Coba Ubah Sifat Larutan di Labu:
          </p>
          <div className="flex gap-2">
            {(Object.keys(LARUTAN) as Jenis[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setJenis(k)}
                onPointerEnter={() => setJenis(k)}
                aria-pressed={jenis === k}
                className={`w-24 rounded-2xl py-2.5 px-1 text-xs font-bold transition-all ${
                  jenis === k
                    ? "-translate-y-2 bg-white shadow-xl"
                    : "bg-white/15 hover:bg-white/25"
                }`}
                style={jenis === k ? { color: TINTA } : undefined}
              >
                <span
                  className="mx-auto mb-1 block h-7 w-7 rounded-full rounded-tl-none rotate-45 border-2 border-white shadow-sm"
                  style={{ background: LARUTAN[k].cair }}
                />
                <div>{LARUTAN[k].nama}</div>
                <div className="text-[10px] opacity-75">{LARUTAN[k].ph}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
