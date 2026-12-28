"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Anton, Fredoka } from "next/font/google";

const raksasa = Anton({ weight: "400", subsets: ["latin"] });
const bulat = Fredoka({ subsets: ["latin"] });
const judul = `${raksasa.className} text-5xl uppercase leading-none md:text-7xl`;

const ANGKA = [["13", "Bahan makanan & minuman", "#5b3fe0", "80%"], ["5", "Gerakan tangan", "#0e9f6e", "55%"], ["3", "Visualisasi organ", "#e23d78", "40%"], ["100%", "Tersimpan real-time", "#e8930c", "100%"]];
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
    ["Super admin", "Pantau statistik penelitian dan ekspor data.", "#1b1640", [["Login pengelola", "/login"]]],
] as const;

// 21 titik tangan sesuai gestur
function tangan(j: readonly number[]) {
    const t = j[0] ? (j[1] ? [[-62, -45], [-80, -72], [-95, -95]] : [[-55, -60], [-62, -105], [-66, -148]]) : [[-60, -45], [-48, -68], [-18, -76]];
    const p = [[0, 0], [-35, -18], ...t];
    [[-28, -90, -16], [0, -95, 0], [25, -88, 13], [47, -72, 28]].forEach(([x, y, s], f) => {
        const buka = j[f + 1];
        p.push([x, y], [x + (buka ? s * 0.45 : 0), y - (buka ? 40 : 28)], [x + (buka ? s * 0.75 : 2), y - (buka ? 72 : 8)], [x + (buka ? s : 4), y - (buka ? 100 : -18)]);
    });
    return p;
}
const TULANG = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [0, 17, 18, 19, 20], [5, 9, 13, 17]];

const Ombak = ({ warna }: { warna: string }) => (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-10 h-11 overflow-hidden">
        <svg viewBox="0 0 2400 44" preserveAspectRatio="none" className="h-full w-[200%]" style={{ animation: "ombak 9s linear infinite" }}>
            <path d={"M0 22" + " q150-30 300 0 t300 0".repeat(4) + "V44H0Z"} fill={warna} />
        </svg>
    </div>
);

export default function BagianLab({ organ = ["/images/organs/andi-body.jpg", "/images/organs/zoom-gigi.jpg", "/images/organs/zoom-lambung.jpg", "/images/organs/zoom-ginjal.jpg"] }) {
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

    const titik = tangan(GESTUR[g][2]);
    const tulang = TULANG.map((j) => "M" + j.map((i) => titik[i].join(" ")).join("L")).join("");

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

            <section id="tentang" className="relative bg-[#f6f3ff] px-6 py-24 text-center">
                <Ombak warna="#f6f3ff" />
                <h2 className={`${judul} text-[#5b3fe0]`}>Lab tanpa takut tumpah</h2>
                <p className="mx-auto mt-5 max-w-2xl text-lg">VIREXA (Virtual Interactive Reaction Experiment Laboratory) mengajak siswa SMP belajar asam dan basa lewat bahan sehari-hari, cukup dengan gerakan tangan.</p>
                <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-8 md:grid-cols-4">
                    {ANGKA.map(([n, teks, c, t]) => (
                        <div key={teks} data-lihat>
                            <div className="relative mx-auto h-56 w-24 overflow-hidden rounded-b-full border-4 border-t-8 border-[#2a1a4a] bg-white">
                                <div className="isi absolute inset-x-0 bottom-0" style={{ background: c, ["--t" as string]: t }}>
                                    {[20, 50, 70].map((x, i) => <i key={x} className="absolute bottom-2 h-2.5 w-2.5 rounded-full bg-white/70" style={{ left: `${x}%`, animation: `naik ${2 + i * 0.6}s ${i * 0.4}s infinite` }} />)}
                                </div>
                                <b className={`${raksasa.className} absolute inset-x-0 bottom-8 text-4xl text-white [text-shadow:0_2px_0_#2a1a4a,0_0_8px_#2a1a4a]`}>{n}</b>
                            </div>
                            <p className="mt-3 font-semibold">{teks}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section id="alur" ref={alur} className="relative bg-[#ffd23f] px-6 py-24">
                <Ombak warna="#ffd23f" />
                <h2 className={`${judul} text-center`}>5 langkah jadi ilmuwan</h2>
                <div className="relative mx-auto mt-16 grid max-w-6xl gap-10 lg:grid-cols-5">
                    <div className="absolute left-[10%] right-[10%] top-14 hidden h-5 overflow-hidden rounded-full border-4 border-[#2a1a4a] bg-white lg:block">
                        <div className="h-full bg-[#5b3fe0] transition-all duration-300" style={{ width: `${maju * 100}%` }} />
                    </div>
                    {LANGKAH.map(([nama, teks, c], i) => {
                        const aktif = maju >= i / 4.2 && maju > 0;
                        return (
                            <div key={nama} className="relative text-center">
                                <div className={`relative mx-auto h-32 w-32 overflow-hidden rounded-full border-4 border-[#2a1a4a] bg-white transition-transform duration-500 ${aktif ? "scale-110" : ""}`}>
                                    <div className="absolute inset-x-0 bottom-0 transition-all duration-700" style={{ height: aktif ? "70%" : "8%", background: c }} />
                                    <b className={`${raksasa.className} relative text-5xl leading-[7.5rem]`}>{i + 1}</b>
                                </div>
                                <h3 className="mt-6 text-xl font-bold">{nama}</h3>
                                <p className="mt-2">{teks}</p>
                            </div>
                        );
                    })}
                </div>
            </section>

            <section id="gestur" className="relative bg-[#5b3fe0] px-6 py-24 text-white">
                <Ombak warna="#5b3fe0" />
                <h2 className={`${judul} text-center`}>Tanganmu alat labnya</h2>
                <div className="mx-auto mt-12 grid max-w-5xl items-center gap-10 md:grid-cols-2">
                    <svg viewBox="-130 -215 240 240" className="mx-auto w-full max-w-sm" role="img" aria-label={GESTUR[g][0]}>
                        <path d={tulang} fill="none" stroke="#ffd23f" strokeOpacity=".25" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" style={{ d: `path("${tulang}")`, transition: "d .5s" } as import("react").CSSProperties} />
                        <path d={tulang} fill="none" stroke="#fff" strokeWidth="4" style={{ d: `path("${tulang}")`, transition: "d .5s" } as import("react").CSSProperties} />
                        {titik.map(([x, y], i) => <circle key={i} r="6" fill="#ffd23f" stroke="#2a1a4a" strokeWidth="2" style={{ transform: `translate(${x}px,${y}px)`, transition: "transform .5s" }} />)}
                    </svg>
                    <div className="space-y-3" onPointerLeave={() => setDiam(false)}>
                        {GESTUR.map(([nama, aksi], i) => (
                            <button key={nama} onClick={() => { setG(i); setDiam(true); }} onPointerEnter={() => { setG(i); setDiam(true); }} aria-pressed={g === i}
                                className={`block w-full rounded-2xl px-6 py-4 text-left transition-all ${g === i ? "translate-x-4 bg-white text-[#2a1a4a]" : "bg-white/10"}`}>
                                <b className="text-xl">{nama}</b><span className="block">{aksi}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            <section id="organ" className="relative bg-[#17113a] px-6 py-24 text-center text-white">
                <Ombak warna="#17113a" />
                <h2 className={judul}>Apa kata tubuhmu?</h2>
                <p className="mt-4 text-lg">Geser pH dan perhatikan email gigi.</p>
                <input type="range" min="2" max="10" step="0.1" value={ph} onChange={(e) => setPh(+e.target.value)} aria-label="Nilai pH"
                    className="mt-8 h-4 w-full max-w-xl cursor-pointer appearance-none rounded-full bg-[linear-gradient(90deg,#e0336b,#b14aa8,#7b4fc8,#1f78b4,#7fb02a)] accent-white" />
                <p className={`${raksasa.className} mt-3 text-6xl`}>pH {ph.toFixed(1)}</p>
                <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-5 lg:grid-cols-4">
                    {[["Tubuh", "Kenali letak tiga bagian yang dipelajari."],
                    ["Email gigi", ph < 5.5 ? "Berisiko terkikis: di bawah pH 5,5." : "Di atas batas kritis pH 5,5."],
                    ["Lambung", "Secara alami asam. Satu makanan tidak menentukan kondisinya."],
                    ["Ginjal", "Ikut menjaga keseimbangan asam-basa."]].map(([n, teks], i) => (
                        <figure key={n} data-lihat className={`rounded-3xl p-3 transition-colors ${i === 1 && ph < 5.5 ? "bg-[#e23d78]" : "bg-white/10"}`} style={{ transitionDelay: `${i * 0.1}s` }}>
                            <img src={organ[i]} alt={n} className="aspect-square w-full rounded-2xl bg-white object-cover transition-transform duration-500 hover:scale-110" />
                            <figcaption className="mt-3"><b className="block text-lg">{n}</b><span className="text-sm">{teks}</span></figcaption>
                        </figure>
                    ))}
                </div>
                <p className="mt-8 text-sm text-white/60">Pengingat edukatif, bukan diagnosis medis.</p>
            </section>

            <section className="relative bg-[#f6f3ff] px-6 py-24 text-center">
                <Ombak warna="#f6f3ff" />
                <h2 className={`${judul} text-[#5b3fe0]`}>Pilih pintu labmu</h2>
                <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">
                    {AKSES.map(([nama, teks, c, tombol], i) => (
                        <div key={nama} data-lihat style={{ transitionDelay: `${i * 0.12}s` }}>
                            <div className="group relative h-full overflow-hidden rounded-[2rem] border-4 border-[#2a1a4a] bg-white p-7">
                                <div aria-hidden className="absolute inset-x-0 bottom-0 h-3 transition-all duration-700 group-hover:h-full" style={{ background: c }} />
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