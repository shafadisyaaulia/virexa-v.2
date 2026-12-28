"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";

const bulat = Plus_Jakarta_Sans({ subsets: ["latin"] });

// [putih mata: cx, cy, rx, ry, iris: cx, cy, rx, ry] dalam piksel aktor.png
const MATA = [
  [299, 487, 30, 36, 308, 488, 20, 30],
  [440, 459, 37, 37, 446, 461, 24, 31],
  [877, 581, 32, 35, 876, 582, 22, 30],
  [1003, 607, 27, 34, 999, 608, 20, 30],
];

const TABUNG = [
  { nama: "Tabung reaksi", x: 140, y: 620, w: 150, h: 250, ph: 8.3, cair: "31,120,180", isi: "larutan soda kue", soda: true },
  { nama: "Labu biru", x: 175, y: 935, w: 200, h: 300, ph: 8.3, cair: "31,120,180", isi: "larutan soda kue", soda: true },
  { nama: "Labu hijau", x: 1130, y: 700, w: 190, h: 300, ph: 10, cair: "127,176,42", isi: "air sabun", soda: false },
];

const TETES = { Cuka: 3.1, Air: 7, "Soda kue": 8.3 } as const;
type Nama = keyof typeof TETES;

// Indikator kol ungu
const SKALA = [
  [2, 224, 51, 107],
  [4, 177, 74, 168],
  [7, 123, 79, 200],
  [8.3, 31, 120, 180],
  [10, 127, 176, 42],
];

function warna(ph: number) {
  const p = Math.min(Math.max(ph, 2), 10);
  const i = Math.max(1, SKALA.findIndex((s) => s[0] >= p));
  const a = SKALA[i - 1],
    b = SKALA[i],
    t = (p - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map((c) => Math.round(a[c] + (b[c] - a[c]) * t)).join(",");
}

function campur(list: number[]) {
  const d = list.reduce((t, p) => t + 10 ** -p - 10 ** (p - 14), 0) / list.length;
  return -Math.log10((d + Math.sqrt(d * d + 4e-14)) / 2);
}

export default function HeroAktor({
  aktor = "/images/aktor.png",
  mulai = "/student/identity",
}: {
  aktor?: string;
  mulai?: string;
}) {
  const [buka, setBuka] = useState<number | null>(null);
  const [isi, setIsi] = useState<number[]>([]);
  const [soda, setSoda] = useState(false);
  const [busa, setBusa] = useState(false);
  const root = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const iris = useRef<(SVGGElement | null)[]>([]);
  const badan = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const m = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const pos = MATA.map(() => ({ x: 0, y: 0 }));
    let raf = 0,
      rx = 0,
      ry = 0;

    const gerak = (e: PointerEvent) => {
      m.x = e.clientX;
      m.y = e.clientY;
    };

    const frame = () => {
      if (svg.current && badan.current && root.current) {
        const r = svg.current.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          const vx = ((m.x - r.left) / r.width) * 1254;
          const vy = ((m.y - r.top) / r.height) * 1058 + 60;
          MATA.forEach((e, i) => {
            const dx = vx - e[4],
              dy = vy - e[5],
              d = Math.hypot(dx, dy) || 1,
              k = Math.min(d / 250, 1);
            pos[i].x += ((dx / d) * 10 * k - pos[i].x) * 0.18;
            pos[i].y += ((dy / d) * 7 * k - pos[i].y) * 0.18;
            iris.current[i]?.setAttribute("transform", `translate(${pos[i].x} ${pos[i].y})`);
          });
        }
        rx += (m.x / window.innerWidth - 0.5 - rx) * 0.05;
        ry += (m.y / window.innerHeight - 0.5 - ry) * 0.05;
        badan.current.style.transform = `perspective(1200px) rotateY(${rx * 14}deg) rotateX(${-ry * 6}deg) translateX(${rx * 30}px)`;
        root.current.style.setProperty("--x", String(rx));
      }
      raf = requestAnimationFrame(frame);
    };

    const esc = (e: KeyboardEvent) => e.key === "Escape" && setBuka(null);
    window.addEventListener("pointermove", gerak);
    window.addEventListener("keydown", esc);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", gerak);
      window.removeEventListener("keydown", esc);
    };
  }, []);

  const pilih = (i: number) => {
    setBuka(i);
    setIsi([TABUNG[i].ph]);
    setSoda(TABUNG[i].soda);
    setBusa(false);
  };

  const tetes = (n: Nama) => {
    if (isi.length >= 6) return;
    // Gas CO2 muncul saat cuka bertemu soda kue
    setBusa((n === "Cuka" && soda) || (n === "Soda kue" && isi.includes(3.1)));
    if (n === "Soda kue") setSoda(true);
    setIsi([...isi, TETES[n]]);
  };

  const t = buka === null ? null : TABUNG[buka];
  const ph = isi.length ? campur(isi) : 7;
  const cair = t && isi.length === 1 ? t.cair : warna(ph);
  const titik = (x: number, y: number) => `${(x / 1254) * 100}% ${((y - 60) / 1058) * 100}%`;

  return (
    <section
      ref={root}
      className={`${bulat.className} relative min-h-screen overflow-hidden rounded-b-[3rem] bg-[radial-gradient(120%_90%_at_75%_20%,#6b2a72,#2b1248_55%,#170a2e)] text-white`}
    >
      <style>{`
        @keyframes jatuh{from{translate:0 -100vh}70%{translate:0 24px}}
        @keyframes muncul{from{translate:0 40%;opacity:0}70%{translate:0 -12px}}
        @keyframes napas{50%{scale:1 1.012}}
        @keyframes kedip{0%,93%,100%{transform:scaleY(0)}96%{transform:scaleY(1)}}
        @keyframes denyut{50%{scale:1.35;opacity:.2}}
        @keyframes tetes{from{translate:0 0}to{translate:0 190px;opacity:0}}
        @keyframes naik{from{opacity:1}to{translate:0 -170px;opacity:0}}
        @keyframes kocok{25%{rotate:-7deg}55%{rotate:6deg}80%{rotate:-3deg}}
        @media (prefers-reduced-motion:reduce){section *{animation:none!important;transition:none!important}}
      `}</style>

      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(rgba(255,150,200,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,150,200,.12)_1px,transparent_1px)] bg-[size:46px_46px] [mask-image:linear-gradient(#000,transparent_70%)]"
      />
      <div
        aria-hidden
        className="absolute -bottom-[52vh] right-[-8vw] aspect-square w-[min(80vw,130vh)] rounded-full border-[28px] border-[#1d0c36] bg-[#f283b6] shadow-[0_0_0_2px_#4b6bff,0_-20px_90px_#4b6bff]"
        style={{ translate: "calc(var(--x,0) * -40px)" }}
      />

      <nav className="relative z-20 mx-auto mt-5 flex w-[calc(100%-2rem)] max-w-6xl items-center justify-between rounded-full border border-pink-300/40 bg-white/10 p-2 backdrop-blur-md">
        <Link href="/" className="rounded-full bg-white px-4 py-1.5">
          <img src="/images/virexa-logo.png" alt="VIREXA" className="h-8 w-auto" />
        </Link>
        <div className="hidden gap-8 text-sm font-semibold md:flex">
          {[
            ["Tentang", "#tentang"],
            ["Alur", "#alur"],
            ["Gestur", "#gestur"],
            ["Organ", "#organ"],
          ].map(([n, u]) => (
            <a key={u} href={u} className="transition-colors hover:text-pink-300">
              {n}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Link href="/login" className="hidden rounded-full border border-white/60 px-5 py-2.5 transition-colors hover:bg-white/10 sm:block">
            Guru &amp; admin
          </Link>
          <Link href={mulai} className="rounded-full bg-white px-5 py-2.5 text-[#2b1248] transition-transform hover:scale-105">
            Masuk siswa
          </Link>
        </div>
      </nav>

      <div
        className="absolute bottom-0 right-0 w-full lg:right-[3%] lg:w-[min(60vw,96vh)]"
        style={{ animation: "muncul 1s .4s both" }}
      >
        <div
          className="transition-transform duration-500"
          style={{ transform: t ? "scale(2)" : "none", transformOrigin: t ? titik(t.x, t.y) : "50% 100%" }}
        >
          <div ref={badan} className="relative">
            <div style={{ animation: "napas 3.5s ease-in-out infinite", transformOrigin: "bottom" }}>
              <svg ref={svg} viewBox="0 60 1254 1058" className="block w-full" role="img" aria-label="Dua siswa sedang praktikum">
                <defs>
                  <radialGradient id="iris">
                    <stop offset=".35" stopColor="#140a08" />
                    <stop offset=".75" stopColor="#4a2a1d" />
                    <stop offset="1" stopColor="#1c0e0a" />
                  </radialGradient>
                  {MATA.map((e, i) => (
                    <clipPath key={i} id={`mata${i}`}>
                      <ellipse cx={e[0]} cy={e[1]} rx={e[2]} ry={e[3]} />
                    </clipPath>
                  ))}
                </defs>
                <image href={aktor} width="1254" height="1254" />
                {MATA.map(([cx, cy, rx, ry, ix, iy, a, b], i) => (
                  <g key={i} clipPath={`url(#mata${i})`}>
                    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#f6efec" />
                    <g
                      ref={(n) => {
                        iris.current[i] = n;
                      }}
                    >
                      <ellipse cx={ix} cy={iy} rx={a} ry={b} fill="url(#iris)" />
                      <circle cx={ix - 5} cy={iy - 13} r="7" fill="#fff" />
                      <circle cx={ix + 7} cy={iy + 12} r="3" fill="#fff" opacity=".7" />
                    </g>
                    <rect
                      x={cx - rx}
                      y={cy - ry}
                      width={rx * 2}
                      height={ry * 2}
                      fill="#f2bc97"
                      style={{
                        animation: "kedip 4.5s infinite",
                        transformOrigin: `${cx}px ${cy - ry}px`,
                        transform: "scaleY(0)",
                      }}
                    />
                  </g>
                ))}
              </svg>
            </div>
            {TABUNG.map((tb, i) => (
              <button
                key={tb.nama}
                onClick={() => pilih(i)}
                aria-label={`Buka ${tb.nama}`}
                className="group absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  left: `${(tb.x / 1254) * 100}%`,
                  top: `${((tb.y - 60) / 1058) * 100}%`,
                  width: `${(tb.w / 1254) * 100}%`,
                  height: `${(tb.h / 1058) * 100}%`,
                }}
              >
                <span className="absolute left-1/2 top-1/2 h-6 w-6 rounded-full bg-white" style={{ animation: "denyut 1.4s infinite" }} />
                <span className="absolute inset-0 rounded-full border-4 border-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-xl p-6 lg:absolute lg:left-[max(1.5rem,calc(50vw-36rem))] lg:top-[24vh]">
        <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight xl:text-6xl">
          Ungkap Rahasia<span className="block text-[#f283b6]">Dunia Molekuler</span>
        </h1>
        <p className="mt-5 max-w-sm leading-relaxed text-white/80">
          Tekan tabung yang mereka pegang untuk melihat reaksinya, lalu praktikum dengan gerakan tanganmu sendiri.
        </p>
        <Link
          href={mulai}
          className="group mt-7 inline-flex items-center gap-6 rounded-full border border-pink-300/70 bg-pink-400/20 py-2 pl-7 pr-2 font-semibold backdrop-blur transition-colors hover:bg-pink-400/30"
        >
          Mulai eksperimen
          <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-xl text-[#2b1248] transition-transform group-hover:rotate-[-45deg]">
            →
          </span>
        </Link>
      </div>

      {t && (
        <div
          role="dialog"
          aria-label={t.nama}
          className="fixed inset-0 z-50 grid place-items-center bg-[#1b0f4a]/80 p-4 backdrop-blur-sm"
          style={{ animation: "muncul .5s .3s both" }}
        >
          <div className="w-full max-w-md rounded-[2rem] bg-white p-5 text-center text-[#2a1a4a]">
            <div className="flex items-center justify-between">
              <b className="text-xl">{t.nama}</b>
              <button onClick={() => setBuka(null)} className="rounded-full bg-slate-100 px-4 py-2 font-semibold hover:bg-slate-200">
                Tutup
              </button>
            </div>
            <svg viewBox="0 0 300 360" className="mx-auto h-[42vh]" aria-hidden>
              <g key={isi.length} style={{ animation: "kocok .7s .45s", transformOrigin: "150px 330px" }}>
                <path d="M125 90h50v70l80 140q12 36-28 40H73q-40-4-28-40l80-140z" fill="#eef2ff" />
                <path d="M87 230h126l42 70q12 36-28 40H73q-40-4-28-40z" style={{ fill: `rgb(${cair})`, transition: "fill 1s .4s" }} />
                {Array.from({ length: busa ? 36 : 7 }, (_, i) => (
                  <circle
                    key={i}
                    cx={90 + ((i * 47) % 120)}
                    cy={325 - (i % 4) * 14}
                    r={4 + (i % 5) * (busa ? 3 : 1)}
                    fill="#fff"
                    opacity=".85"
                    style={{ animation: `naik ${0.8 + (i % 6) * 0.2}s ${0.5 + (i % 9) * 0.12}s ${busa ? 4 : "infinite"} both` }}
                  />
                ))}
                {busa &&
                  Array.from({ length: 16 }, (_, i) => (
                    <circle
                      key={i}
                      cx={125 + ((i * 29) % 52)}
                      cy={110 - (i % 3) * 8}
                      r={10 + (i % 4) * 4}
                      fill="#fff"
                      stroke={`rgb(${cair})`}
                      style={{ animation: `naik 1.6s ${0.7 + i * 0.1}s both` }}
                    />
                  ))}
                <path
                  d="M125 90h50v70l80 140q12 36-28 40H73q-40-4-28-40l80-140zM115 90h70"
                  fill="none"
                  stroke="#2a1a4a"
                  strokeWidth="7"
                  strokeLinejoin="round"
                />
                {[95, 150, 200].map((x, i) => (
                  <text
                    key={x}
                    x={x}
                    y={300 - i * 12}
                    fontSize="22"
                    fontWeight="700"
                    fill="#fff"
                    style={{ animation: `naik 2.2s ${i * 0.5}s infinite both` }}
                  >
                    {busa ? "CO₂" : ph < 6.8 ? "H⁺" : ph > 7.2 ? "OH⁻" : "H₂O"}
                  </text>
                ))}
              </g>
              {isi.length > 1 && (
                <circle key={`t${isi.length}`} cx="150" cy="40" r="11" fill="#7cc7ff" style={{ animation: "tetes .5s ease-in forwards" }} />
              )}
            </svg>
            <p className="text-3xl font-bold tabular-nums">pH {ph.toFixed(1)}</p>
            <p aria-live="polite" className="min-h-12 text-sm">
              {busa
                ? "Berbusa! Cuka dan soda kue bereaksi menghasilkan gas CO₂."
                : isi.length === 1
                ? `Isinya ${t.isi}. Coba teteskan sesuatu.`
                : ph < 6.95
                ? "Sekarang larutannya asam."
                : ph > 7.05
                ? "Larutannya masih basa."
                : "Larutannya netral."}
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(Object.keys(TETES) as Nama[]).map((n) => (
                <button
                  key={n}
                  onClick={() => tetes(n)}
                  disabled={isi.length >= 6}
                  className="rounded-2xl bg-[#d9468f] py-3 font-semibold text-white active:scale-95 disabled:opacity-40"
                >
                  + {n}
                </button>
              ))}
            </div>
            <button onClick={() => pilih(buka!)} className="mt-3 text-sm font-semibold underline">
              Ulangi
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
