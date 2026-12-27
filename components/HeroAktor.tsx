"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Anton, Fredoka } from "next/font/google";

const raksasa = Anton({ weight: "400", subsets: ["latin"] });
const bulat = Fredoka({ subsets: ["latin"] });

const LARUTAN = {
  asam: { nama: "Cuka", bg: "#e23d78", cair: "#ff6fa5", ucap: "Uuh, asam!" },
  netral: { nama: "Air", bg: "#5b3fe0", cair: "#a58bff", ucap: "Halo, ilmuwan!" },
  basa: { nama: "Soda kue", bg: "#0e8f86", cair: "#4fe0b8", ucap: "Wah, basa!" },
} as const;
type Jenis = keyof typeof LARUTAN;

// Lapisan yang bergeser mengikuti mouse; makin besar angkanya, makin dekat
const ikut = (d: number) => ({
  transform: `translate(calc(var(--mx,0) * ${d}px), calc(var(--my,0) * ${d}px))`,
});
const TINTA = "#2a1a4a";

export default function HeroAktor({
  aktor,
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
      className={`${bulat.className} relative flex min-h-screen flex-col items-center overflow-hidden text-white transition-colors duration-700`}
    >
      <style>{`
        @keyframes jatuh{from{translate:0 -110vh}70%{translate:0 24px}to{translate:0 0}}
        @keyframes masuk{from{translate:0 100%}65%{translate:0 -30px}to{translate:0 0}}
        @keyframes loncat{20%{scale:1.08 .9}50%{translate:0 -50px;scale:.95 1.06}80%{scale:1.05 .95}}
        @keyframes layang{50%{translate:0 -18px;rotate:8deg}}
        @keyframes kedip{0%,94%,100%{scale:1 1}97%{scale:1 .08}}
        @keyframes gelembung{to{translate:0 -110px;opacity:0}}
        @media (prefers-reduced-motion:reduce){section *{animation:none!important}}
      `}</style>

      {/* Top Floating Navbar (Bersih & Tetap Akses Mudah untuk Siswa, Guru, & Super Admin) */}
      <header className="relative z-40 w-full max-w-7xl px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 bg-white/95 px-3.5 py-1.5 rounded-full shadow-md">
          <img src="/images/virexa-logo.png" alt="VIREXA" className="h-8 w-auto object-contain" />
        </Link>
        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-sm font-semibold transition-all"
          >
            Portal Guru &amp; Admin
          </Link>
          <Link
            href={mulai}
            className="hidden sm:inline-block px-5 py-2 rounded-full bg-white text-sm font-bold shadow-md transition-transform hover:scale-105"
            style={{ color: TINTA }}
          >
            Masuk Siswa
          </Link>
        </div>
      </header>

      {/* Tipografi Raksasa Kinetik VIREXA */}
      <h1
        aria-label="Virexa"
        className={`${raksasa.className} pointer-events-none select-none absolute inset-x-0 top-[10vh] flex justify-center text-[31vw] leading-none`}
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
              className="inline-block origin-bottom bg-gradient-to-b from-white to-white/10 bg-clip-text text-transparent"
            >
              {h}
            </span>
          </span>
        ))}
      </h1>

      {/* Bola Molekul 3D Melayang Mengikuti Parallax Mouse */}
      {(
        [
          ["H₂O", "left-[8%] top-[18%]", 46],
          ["H⁺", "right-[12%] top-[14%]", -38],
          ["OH⁻", "right-[22%] top-[52%]", 60],
          ["pH", "left-[20%] top-[50%]", -55],
        ] as const
      ).map(([t, pos, d], i) => (
        <div key={t} className={`pointer-events-none absolute z-20 ${pos}`} style={ikut(d)}>
          <span
            className="grid h-16 w-16 place-items-center rounded-full text-xl font-bold shadow-2xl"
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

      {/* Karakter Aktor Tengah Interaktif (Klik untuk Melompat!) */}
      <div
        key={lompat}
        onClick={() => setLompat((n) => n + 1)}
        title="Klik aku untuk melompat!"
        className="relative z-10 mt-[4vh] h-[68vh] max-h-[650px] origin-bottom cursor-pointer lg:mt-auto lg:h-[82vh]"
        style={{ animation: lompat ? "loncat .7s" : "masuk 1s .4s both" }}
      >
        <div className="h-full" style={ikut(16)}>
          {aktor ? (
            <img src={aktor} alt="Siswi sedang praktikum" className="h-full w-auto object-contain" />
          ) : (
            <svg
              viewBox="0 0 400 520"
              className="h-full w-auto drop-shadow-2xl"
              role="img"
              aria-label="Siswi berjilbab memegang labu percobaan"
            >
              <path d="M70 520Q75 340 200 320Q325 340 330 520Z" fill="#fff" />
              <g style={ikut(8)}>
                <path
                  d="M200 36C92 36 72 135 84 228C90 285 68 325 92 368Q200 425 308 368C332 325 310 285 316 228C328 135 308 36 200 36Z"
                  fill="#ffc533"
                />
                <ellipse
                  cx="200"
                  cy="192"
                  rx="86"
                  ry="94"
                  fill="#f7c6a0"
                  stroke="#eda50f"
                  strokeWidth="10"
                />
                <path d="M112 128Q200 92 288 128" stroke={TINTA} strokeWidth="9" fill="none" />
                {[164, 236].map((cx) => (
                  <circle
                    key={cx}
                    cx={cx}
                    cy="112"
                    r="28"
                    fill="#bdeaff"
                    fillOpacity=".85"
                    stroke={TINTA}
                    strokeWidth="7"
                  />
                ))}
                <g style={ikut(7)}>
                  {[162, 238].map((cx, i) =>
                    jenis === "asam" ? (
                      <path
                        key={cx}
                        d={i ? "M254 176L224 192L254 206" : "M146 176L176 192L146 206"}
                        stroke={TINTA}
                        strokeWidth="8"
                        strokeLinecap="round"
                        fill="none"
                      />
                    ) : (
                      <g
                        key={cx}
                        style={{ animation: "kedip 4s infinite", transformOrigin: `${cx}px 192px` }}
                      >
                        <ellipse
                          cx={cx}
                          cy="192"
                          rx={jenis === "basa" ? 19 : 15}
                          ry={jenis === "basa" ? 22 : 19}
                          fill={TINTA}
                        />
                        <circle cx={cx + 5} cy="184" r="6" fill="#fff" />
                      </g>
                    )
                  )}
                  {jenis === "asam" && (
                    <path
                      d="M176 242q8-12 16 0t16 0t16 0"
                      stroke={TINTA}
                      strokeWidth="7"
                      strokeLinecap="round"
                      fill="none"
                    />
                  )}
                  {jenis === "netral" && <path d="M170 232Q200 278 230 232Z" fill={TINTA} />}
                  {jenis === "basa" && <ellipse cx="200" cy="248" rx="15" ry="19" fill={TINTA} />}
                </g>
                {[138, 262].map((cx) => (
                  <ellipse key={cx} cx={cx} cy="225" rx="19" ry="12" fill="#ff7d92" opacity=".55" />
                ))}
              </g>
              <path d="M160 355L200 395L240 355" fill="none" stroke="#c9c3e6" strokeWidth="7" />
              <path
                d="M186 330h28v45l52 86q8 22-18 24h-96q-26-2-18-24l52-86z"
                fill="#fff"
                fillOpacity=".55"
                stroke={TINTA}
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <path d="M161 420h78l23 40q6 16-16 18h-92q-22-2-16-18z" fill={L.cair} />
              {[175, 200, 222].map((cx, i) => (
                <circle
                  key={cx}
                  cx={cx}
                  cy="455"
                  r={5 + i}
                  fill="#fff"
                  style={{ animation: `gelembung ${1.6 + i * 0.4}s ${i * 0.3}s infinite` }}
                />
              ))}
              <rect x="178" y="322" width="44" height="12" rx="6" fill={TINTA} />
              {["M86 400Q70 500 142 452", "M314 400Q330 500 258 452"].map((d) => (
                <path
                  key={d}
                  d={d}
                  stroke="#e9e5fb"
                  strokeWidth="44"
                  strokeLinecap="round"
                  fill="none"
                />
              ))}
              {[145, 255].map((cx) => (
                <circle key={cx} cx={cx} cy="450" r="21" fill="#f7c6a0" />
              ))}
            </svg>
          )}
        </div>
      </div>

      {/* Balon Ucapan Reaktif */}
      <p
        key={jenis}
        className="absolute right-[8%] top-[28%] z-30 rounded-full rounded-bl-none bg-white px-5 py-3 text-xl font-semibold shadow-xl lg:right-[24%]"
        style={{ color: TINTA, animation: "masuk .5s" }}
      >
        {L.ucap}
      </p>

      {/* CTA Kiri Bawah */}
      <div className="z-30 m-6 max-w-sm lg:absolute lg:bottom-6 lg:left-6">
        <p className="text-3xl font-bold leading-tight">Ungkap rahasia dunia molekuler</p>
        <p className="mt-2 text-white/85">
          Praktikum asam dan basa langsung pakai gerakan tanganmu.
        </p>
        <Link
          href={mulai}
          className="mt-4 inline-block rounded-full bg-white px-8 py-4 text-lg font-bold shadow-xl transition-transform hover:scale-105 active:scale-95"
          style={{ color: TINTA }}
        >
          Mulai eksperimen
        </Link>
      </div>

      {/* Pilihan Larutan Kanan Bawah (Ubah Tema & Ekspresi Secara Live!) */}
      <div className="z-30 mb-6 rounded-3xl bg-white/20 p-4 backdrop-blur-md lg:absolute lg:bottom-6 lg:right-6 lg:mb-0 shadow-xl">
        <p className="mb-2 font-semibold">Tambahkan ke labunya</p>
        <div className="flex gap-2">
          {(Object.keys(LARUTAN) as Jenis[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setJenis(k)}
              onPointerEnter={() => setJenis(k)}
              aria-pressed={jenis === k}
              className={`w-24 rounded-2xl py-3 text-sm font-semibold transition-transform ${
                jenis === k ? "-translate-y-2 bg-white shadow-lg" : "bg-white/15 hover:bg-white/25"
              }`}
              style={jenis === k ? { color: TINTA } : undefined}
            >
              <span
                className="mx-auto mb-1 block h-8 w-8 rounded-full rounded-tl-none rotate-45 border-2 border-white"
                style={{ background: LARUTAN[k].cair }}
              />
              {LARUTAN[k].nama}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
