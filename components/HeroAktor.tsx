"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Anton, Fredoka } from "next/font/google";
import { ChevronDown, Sparkles, ZoomIn, RotateCcw } from "lucide-react";

const raksasa = Anton({ weight: "400", subsets: ["latin"] });
const bulat = Fredoka({ subsets: ["latin"] });

const LARUTAN = {
  asam: {
    nama: "Cuka / Jeruk",
    ph: "pH 3.1",
    bg: "radial-gradient(circle at 50% 35%, #ff5c93 0%, #d9266a 55%, #9d174d 100%)",
    cair: "#ff6fa5",
    ucap: "Uuh, asam! Lakmus biru jadi merah!",
  },
  netral: {
    nama: "Air Murni",
    ph: "pH 7.0",
    bg: "radial-gradient(circle at 50% 35%, #7357f6 0%, #5b3fe0 55%, #3b24a8 100%)",
    cair: "#a58bff",
    ucap: "Halo, saintis muda! Klik tabung reaksi kami!",
  },
  basa: {
    nama: "Soda Kue",
    ph: "pH 8.3",
    bg: "radial-gradient(circle at 50% 35%, #19b5a9 0%, #0e8f86 55%, #0a5c57 100%)",
    cair: "#4fe0b8",
    ucap: "Wah, basa! Lakmus merah jadi biru!",
  },
} as const;
type Jenis = keyof typeof LARUTAN;

const ikut = (d: number) => ({
  transform: `translate(calc(var(--mx,0) * ${d}px), calc(var(--my,0) * ${d}px))`,
});
const TINTA = "#2a1a4a";

export default function HeroAktor({
  aktor = "/images/hero-duo-nobg.png",
  mulai = "/student/identity",
}: {
  aktor?: string;
  mulai?: string;
}) {
  const [jenis, setJenis] = useState<Jenis>("netral");
  const [lompat, setLompat] = useState(0);
  const [zoomFocus, setZoomFocus] = useState<"none" | "left-tube" | "right-flask">("none");
  const [isPouring, setIsPouring] = useState(false);
  const root = useRef<HTMLElement>(null);
  const L = LARUTAN[jenis];

  const triggerReaction = (targetJenis: Jenis, focus: "none" | "left-tube" | "right-flask" = "none") => {
    setJenis(targetJenis);
    setZoomFocus(focus);
    setIsPouring(true);
    setTimeout(() => setIsPouring(false), 1600);
  };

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

  const getZoomTransform = () => {
    if (zoomFocus === "left-tube") return "scale(1.38) translate(16%, -6%) rotate(-2deg)";
    if (zoomFocus === "right-flask") return "scale(1.38) translate(-16%, -6%) rotate(2deg)";
    return "scale(1)";
  };

  return (
    <section
      ref={root}
      style={{ background: L.bg }}
      className={`${bulat.className} relative flex min-h-screen flex-col items-center justify-between overflow-hidden text-white transition-all duration-700`}
    >
      <style>{`
        @keyframes jatuh{from{translate:0 -110vh}70%{translate:0 24px}to{translate:0 0}}
        @keyframes masuk{from{translate:0 60px;opacity:0}65%{translate:0 -12px;opacity:1}to{translate:0 0;opacity:1}}
        @keyframes loncat{20%{scale:1.05 .95}50%{translate:0 -28px;scale:.97 1.04}80%{scale:1.02 .98}}
        @keyframes layang{50%{translate:0 -16px;rotate:7deg}}
        @keyframes heroFloat{0%,100%{transform:translateY(0px) rotate(0deg)}50%{transform:translateY(-12px) rotate(0.8deg)}}
        @keyframes pourDrop{0%{transform:translateY(0) scale(0.7);opacity:0}25%{opacity:1}100%{transform:translateY(75px) scale(1.1);opacity:0}}
        @keyframes sparkRise{0%{transform:translateY(0) scale(0.6);opacity:0}30%{opacity:1}100%{transform:translateY(-70px) scale(1.2);opacity:0}}
        @media (prefers-reduced-motion:reduce){section *{animation:none!important}}
      `}</style>

      {/* Dekorasi Grid Halus & Cahaya Bokeh */}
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
        className={`${raksasa.className} pointer-events-none select-none absolute inset-x-0 top-[8vh] flex justify-center text-[29vw] leading-none`}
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
          ["H₂O", "left-[6%] top-[18%]", 44],
          ["H⁺", "right-[9%] top-[15%]", -36],
          ["OH⁻", "right-[14%] top-[52%]", 54],
          ["pH", "left-[12%] top-[52%]", -48],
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

      {/* KARAKTER DUO TANPA BACKGROUND PUTIH — MELAYANG + INTERAKTIF ZOOM/TUANG TABUNG REAKSI */}
      <div
        key={lompat}
        className="relative z-20 mt-2 flex items-center justify-center"
        style={{ animation: lompat ? "loncat .7s" : "masuk .9s .25s both" }}
      >
        <div
          className="relative flex items-center justify-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={ikut(18)}
        >
          {/* Glow lembut di belakang duo karakter */}
          <div className="absolute inset-8 rounded-full bg-white/20 blur-3xl pointer-events-none" />

          <div
            className="relative w-[330px] sm:w-[470px] lg:w-[560px] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: getZoomTransform(),
            }}
          >
            <img
              src={aktor}
              alt="Duo Saintis Muda VIREXA memegang tabung reaksi dan labu percobaan"
              onClick={() => {
                if (zoomFocus !== "none") {
                  setZoomFocus("none");
                } else {
                  setLompat((n) => n + 1);
                }
              }}
              className="w-full h-auto object-contain cursor-pointer drop-shadow-[0_24px_38px_rgba(15,23,42,0.38)]"
              style={{
                animation: zoomFocus === "none" ? "heroFloat 5.2s ease-in-out infinite" : "none",
              }}
            />

            {/* HOTSPOT INTERAKTIF 1: TABUNG REAKSI BIRU (KIRI) -> ZOOM & TUANG BASA */}
            <button
              type="button"
              onClick={() =>
                triggerReaction("basa", zoomFocus === "left-tube" ? "none" : "left-tube")
              }
              style={{ left: "10%", top: "48%" }}
              className="absolute -translate-x-1/2 -translate-y-1/2 group z-30 flex items-center gap-1.5"
              title="Klik untuk Zoom & Tuang Tabung Reaksi Biru (Basa)"
            >
              <span className="relative flex h-8 w-8 items-center justify-center">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-300 opacity-75" />
                <span className="relative inline-flex rounded-full h-6 w-6 bg-cyan-400 border-2 border-white shadow-lg items-center justify-center text-slate-900">
                  <ZoomIn className="w-3.5 h-3.5" />
                </span>
              </span>
              <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-[11px] font-extrabold shadow-lg group-hover:scale-105 transition-transform whitespace-nowrap">
                🧪 Tuang Basa
              </span>
            </button>

            {/* HOTSPOT INTERAKTIF 2: LABU HIJAU (KANAN) -> ZOOM & TUANG ASAM */}
            <button
              type="button"
              onClick={() =>
                triggerReaction("asam", zoomFocus === "right-flask" ? "none" : "right-flask")
              }
              style={{ right: "6%", top: "58%" }}
              className="absolute translate-x-1/4 -translate-y-1/2 group z-30 flex items-center gap-1.5"
              title="Klik untuk Zoom & Tuang Labu Hijau (Asam)"
            >
              <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-[11px] font-extrabold shadow-lg group-hover:scale-105 transition-transform whitespace-nowrap">
                🧪 Tuang Asam
              </span>
              <span className="relative flex h-8 w-8 items-center justify-center">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75" />
                <span className="relative inline-flex rounded-full h-6 w-6 bg-amber-400 border-2 border-white shadow-lg items-center justify-center text-slate-900">
                  <ZoomIn className="w-3.5 h-3.5" />
                </span>
              </span>
            </button>

            {/* ANIMASI TETESAN CAIRAN & GELEMBUNG SAAT MENUANG */}
            {isPouring && (
              <div className="pointer-events-none absolute inset-0 z-30">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="absolute w-3.5 h-3.5 rounded-full border border-white/80 shadow-md"
                    style={{
                      backgroundColor: L.cair,
                      left: zoomFocus === "right-flask" ? `${82 + i * 2}%` : `${12 + i * 2}%`,
                      top: zoomFocus === "right-flask" ? "50%" : "44%",
                      animation: `pourDrop ${0.8 + i * 0.14}s ${i * 0.08}s ease-in infinite`,
                    }}
                  />
                ))}
                {[0, 1, 2].map((i) => (
                  <span
                    key={`b-${i}`}
                    className="absolute w-4 h-4 rounded-full bg-white/75"
                    style={{
                      left: zoomFocus === "right-flask" ? `${80 + i * 5}%` : `${11 + i * 5}%`,
                      top: "62%",
                      animation: `sparkRise ${1.0 + i * 0.2}s ${i * 0.15}s ease-out infinite`,
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Tombol Reset Zoom saat sedang di-zoom ke tabung */}
          {zoomFocus !== "none" && (
            <button
              type="button"
              onClick={() => setZoomFocus("none")}
              className="absolute -bottom-3 z-40 px-4 py-1.5 rounded-full bg-slate-950/85 hover:bg-slate-900 text-white text-xs font-bold border border-white/30 shadow-xl flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Zoom Karakter</span>
            </button>
          )}
        </div>
      </div>

      {/* Balon Ucapan Reaktif */}
      <p
        key={jenis}
        className="relative z-30 lg:absolute lg:right-[10%] lg:top-[22%] rounded-full lg:rounded-bl-none bg-white px-5 py-2.5 text-sm sm:text-base font-bold shadow-2xl mx-4"
        style={{ color: TINTA, animation: "masuk .45s" }}
      >
        {L.ucap}
      </p>

      {/* Bar Bawah Hero: CTA Kiri + Pilihan Larutan Kanan */}
      <div className="relative z-30 w-full max-w-7xl px-6 pb-8 pt-2 flex flex-col lg:flex-row items-center lg:items-end justify-between gap-6">
        <div className="max-w-sm text-center lg:text-left">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Media Pembelajaran IPA SMP • MediaPipe 3D</span>
          </span>
          <p className="text-2xl sm:text-3xl font-bold leading-tight">
            Ungkap rahasia dunia asam &amp; basa
          </p>
          <p className="mt-1.5 text-sm text-white/90">
            Klik tabung reaksi karakter di atas untuk zoom &amp; tuang, atau langsung mulai praktikum pakai gerakan tanganmu!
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

        {/* Pilihan Larutan Kanan */}
        <div className="rounded-3xl bg-white/20 p-4 backdrop-blur-md border border-white/30 shadow-2xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-white/90">
            Coba Tuang Larutan:
          </p>
          <div className="flex gap-2">
            {(Object.keys(LARUTAN) as Jenis[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() =>
                  triggerReaction(
                    k,
                    k === "asam" ? "right-flask" : k === "basa" ? "left-tube" : "none"
                  )
                }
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
