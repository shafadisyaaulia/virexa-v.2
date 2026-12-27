"use client";

import React, { ReactNode, useEffect, useRef, useState } from "react";
import { Download, ArrowRight, Maximize2, X } from "lucide-react";

export type MejaGesture = "point" | "thumb" | "palm" | "peace" | "fist" | null;

// Tabel 3.2 (13 Bahan Penelitian VIREXA)
export const MEJA_BAHAN = [
  ["Air jeruk nipis", 2.2, "#b7cf3a"],
  ["Minuman cola", 2.4, "#4a1d10"],
  ["Cuka apel", 3.1, "#c98a24"],
  ["Jus jeruk", 3.7, "#f39019"],
  ["Saus tomat", 3.9, "#b3261a"],
  ["Sari tomat", 4.6, "#df5b45"],
  ["Pisang (dihaluskan)", 4.9, "#ecd35a"],
  ["Susu sapi", 6.6, "#efeadb"],
  ["Air murni", 7.0, "#a9dcee"],
  ["Susu kedelai", 7.0, "#e6d8a8"],
  ["Tahu (dihaluskan)", 7.2, "#d9d2bf"],
  ["Putih telur", 8.0, "#dcebe4"],
  ["Larutan soda kue", 8.3, "#c3cde6"],
] as const;

// Persamaan (3.1), volume tiap bahan sama
export function hitungPhCampuran(ids: number[]): number {
  if (!ids.length) return 7.0;
  const d =
    ids.reduce((t, i) => t + 10 ** -MEJA_BAHAN[i][1] - 10 ** (MEJA_BAHAN[i][1] - 14), 0) /
    ids.length;
  return -Math.log10((d + Math.sqrt(d * d + 4e-14)) / 2);
}

export interface MejaLabStateSnapshot {
  bahanNames: string[];
  pH: number | null;
  tuang: boolean;
  lakmusDiuji: boolean;
  warnaLakmusMerah: string;
  warnaLakmusBiru: string;
  gigiHealth: number;
  lambungHealth: number;
  ginjalHealth: number;
}

interface MejaLabProps {
  camera: ReactNode; // <video> + <canvas> MediaPipe
  gesture: MejaGesture; // hasil Spatial Keypoint Comparison
  telunjuk: { x: number; y: number } | null; // landmark 8, belum dicermin
  handDetected: boolean;
  organ3D?: (ph: number | null) => ReactNode; // AnatomyMonitor3D
  onStateChange?: (snapshot: MejaLabStateSnapshot) => void;
  onGestureExecuted?: (g: Exclude<MejaGesture, null>) => void;
  onDownloadPdf?: () => void;
  onFinishLab?: () => void;
}

export default function MejaLab({
  camera,
  gesture,
  telunjuk,
  handDetected,
  organ3D,
  onStateChange,
  onGestureExecuted,
  onDownloadPdf,
  onFinishLab,
}: MejaLabProps) {
  const [isi, setIsi] = useState<number[]>([]);
  const [tuang, setTuang] = useState(false);
  const [ph, setPh] = useState<number | null>(null);
  const [lakmus, setLakmus] = useState(false);
  const [lakmusPernahDiuji, setLakmusPernahDiuji] = useState(false);
  const [tahan, setTahan] = useState({ id: "", p: 0 });
  const [showOrganZoomModal, setShowOrganZoomModal] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // Area tengah kamera (15%–85%) dipetakan ke 0%–100% seluruh meja lab agar tepi mudah dijangkau telunjuk
  const batas = (v: number) => Math.min(Math.max((v - 0.15) / 0.7, 0), 1);
  const titik =
    telunjuk && gesture === "point"
      ? { x: batas(1 - telunjuk.x), y: batas(telunjuk.y) }
      : null;
  const titikRef = useRef(titik);
  titikRef.current = titik;

  const aksi = useRef((_g: MejaGesture) => {});
  aksi.current = (g) => {
    if (!g) return;
    if (g === "palm") {
      if (showOrganZoomModal) {
        setShowOrganZoomModal(false);
        onGestureExecuted?.("palm");
        return;
      }
      if (lakmus) {
        setLakmus(false);
        onGestureExecuted?.("palm");
        return;
      }
      setIsi([]);
      setTuang(false);
      setPh(null);
      setLakmusPernahDiuji(false);
      onGestureExecuted?.("palm");
      return;
    }
    if (g === "thumb" && isi.length > 0 && !tuang) {
      setTuang(true);
      onGestureExecuted?.("thumb");
      return;
    }
    if (g === "fist" && tuang) {
      setPh(hitungPhCampuran(isi));
      onGestureExecuted?.("fist");
      return;
    }
    if (g === "peace" && tuang) {
      setLakmus(true);
      setLakmusPernahDiuji(true);
      onGestureExecuted?.("peace");
    }
  };

  const pilih = useRef((_i: number) => {});
  pilih.current = (i) => {
    if (!tuang) {
      setIsi((s) =>
        s.includes(i) ? s.filter((x) => x !== i) : s.length < 3 ? [...s, i] : s
      );
      onGestureExecuted?.("point");
    }
  };

  // Stabilisasi 500ms sebelum eksekusi aksi gesture (anti-trigger berulang)
  useEffect(() => {
    if (!gesture || gesture === "point") return;
    const t = setTimeout(() => aksi.current(gesture), 500);
    return () => clearTimeout(t);
  }, [gesture]);

  // Index Pointing: dwell 800 ms langsung memilih botol bahan tanpa mouse
  useEffect(() => {
    let raf = 0;
    let id = "";
    let mulai = 0;
    let sudah = false;
    const loop = (now: number) => {
      const p = titikRef.current;
      const r = root.current?.getBoundingClientRect();
      const el =
        p && r
          ? document.elementFromPoint(r.left + p.x * r.width, r.top + p.y * r.height)
          : null;
      const kena = el?.closest<HTMLElement>("[data-bahan]")?.dataset.bahan ?? "";
      if (kena !== id) {
        id = kena;
        mulai = now;
        sudah = false;
      }
      const prog = id && !sudah ? Math.min((now - mulai) / 800, 1) : 0;
      if (prog === 1) {
        sudah = true;
        pilih.current(Number(id));
      }
      setTahan((t) => (t.id === id && t.p === prog ? t : { id, p: prog }));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const hasil = ph ?? (isi.length ? hitungPhCampuran(isi) : 7);
  const sifat = hasil < 6.95 ? "Asam" : hasil > 7.05 ? "Basa" : "Netral";
  const risikoGigi = ph !== null && ph < 5.5;
  const risikoLambung = ph !== null && ph < 3.5;
  const risikoGinjal = ph !== null && ph < 3.0;

  const warnaLakmusMerah = hasil > 7.05 ? "#3B82F6" : "#EF4444";
  const warnaLakmusBiru = hasil < 6.95 ? "#EF4444" : "#3B82F6";

  // Sinkronkan state ke parent (untuk autosave MongoDB & PDF)
  useEffect(() => {
    onStateChange?.({
      bahanNames: isi.map((i) => MEJA_BAHAN[i][0]),
      pH: ph,
      tuang,
      lakmusDiuji: lakmusPernahDiuji,
      warnaLakmusMerah,
      warnaLakmusBiru,
      gigiHealth: risikoGigi ? 70 : 100,
      lambungHealth: risikoLambung ? 75 : 100,
      ginjalHealth: risikoGinjal ? 80 : 100,
    });
  }, [isi, ph, tuang, lakmusPernahDiuji, warnaLakmusMerah, warnaLakmusBiru, risikoGigi, risikoLambung, risikoGinjal, onStateChange]);

  const panduan: [MejaGesture, string, string][] = [
    ["point", "☝️", "Pilih bahan (800ms)"],
    ["thumb", "👍", "Tuang bahan"],
    ["fist", "✊", "Aduk & lihat pH"],
    ["peace", "✌️", "Uji lakmus"],
    ["palm", "🖐️", "Batal / Tutup"],
  ];

  return (
    <div
      ref={root}
      className="relative w-full h-full flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-slate-300/80 shadow-xl text-slate-900 select-none"
      style={{
        backgroundColor: "#eef3f1",
        backgroundImage:
          "linear-gradient(#d5dfdc 1.5px, transparent 1.5px), linear-gradient(90deg, #d5dfdc 1.5px, transparent 1.5px)",
        backgroundSize: "48px 48px",
      }}
    >
      <style>{`
        @keyframes aduk {
          50% { transform: translateX(26px) rotate(-14deg); }
        }
      `}</style>

      {/* ===== MEJA LAB 3 KOLOM: KAMERA+TABUNG | RAK 13 BOTOL | MONITOR ORGAN ===== */}
      <div className="flex-1 min-h-0 overflow-y-auto grid gap-4 p-4 lg:grid-cols-[1.05fr_1.35fr_290px] items-start">
        {/* KOLOM 1: KAMERA BESAR + TABUNG REAKSI KACA DI RAK KAYU */}
        <section className="space-y-3 flex flex-col items-center">
          <div className="w-full relative aspect-[4/3] -scale-x-100 overflow-hidden rounded-2xl border-[6px] border-slate-800 bg-slate-950 shadow-lg [&>video]:absolute [&>video]:inset-0 [&>video]:h-full [&>video]:w-full [&>video]:object-cover [&>canvas]:absolute [&>canvas]:inset-0 [&>canvas]:h-full [&>canvas]:w-full [&>canvas]:object-cover">
            {camera}
          </div>

          <div className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-white/90 border border-slate-200 text-[11px] font-bold shadow-sm">
            <span className="flex items-center gap-1.5">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  handDetected ? "bg-emerald-500 animate-pulse" : "bg-amber-400"
                }`}
              />
              {handDetected ? "Tangan Terdeteksi (21 Keypoints)" : "Arahkan tangan ke kamera"}
            </span>
            <span className="text-indigo-700 font-extrabold">
              {isi.length}/3 Bahan
            </span>
          </div>

          {/* Tabung Reaksi Kaca + Batang Pengaduk + Rak Kayu */}
          <div className="w-full bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200/90 p-3 shadow-sm flex items-center justify-around gap-3">
            <div className="relative h-52 w-32 shrink-0">
              {ph !== null && (
                <span
                  className="absolute left-11 top-0 z-10 h-40 w-2 rounded-full bg-slate-400/90 shadow-sm"
                  style={{ animation: "aduk 0.5s 4" }}
                />
              )}
              <div className="absolute left-1/2 top-4 h-44 w-16 -translate-x-1/2 overflow-hidden rounded-b-full border-4 border-t-8 border-slate-500/75 bg-white/75 shadow-inner">
                <div
                  className="absolute inset-x-0 bottom-0 transition-all duration-1000"
                  style={{
                    height: tuang ? `${22 + isi.length * 22}%` : 0,
                    background:
                      ph === null && isi.length > 1
                        ? `linear-gradient(${isi.map((i) => MEJA_BAHAN[i][2]).join(",")})`
                        : MEJA_BAHAN[isi[0] ?? 8][2],
                  }}
                >
                  {tuang && (
                    <>
                      <span className="absolute bottom-2 left-2 w-2 h-2 rounded-full bg-white/70 animate-bubble-rise" />
                      <span
                        className="absolute bottom-3 right-3 w-1.5 h-1.5 rounded-full bg-white/70 animate-bubble-rise"
                        style={{ animationDelay: "0.7s" }}
                      />
                    </>
                  )}
                </div>
                <span className="absolute left-2 top-2 h-32 w-2 rounded-full bg-white/65" />
              </div>
              {/* Rak kayu tabung reaksi */}
              <div className="absolute inset-x-1 bottom-2 h-6 rounded-md bg-[#a8703f] shadow-md border-b-4 border-[#7c4f28]" />
            </div>

            <div className="text-left space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Hasil Pengukuran
              </div>
              <p aria-live="polite" className="text-3xl font-black tabular-nums text-slate-900 leading-none">
                {ph === null ? "pH ?" : `pH ${ph.toFixed(2)}`}
              </p>
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                  ph === null
                    ? "bg-slate-200 text-slate-700"
                    : sifat === "Asam"
                    ? "bg-rose-100 text-rose-700"
                    : sifat === "Basa"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {ph === null
                  ? tuang
                    ? "Kepalkan ✊ untuk aduk"
                    : `${isi.length} dari 3 bahan`
                  : sifat}
              </span>
              {isi.length > 0 && (
                <p className="text-[11px] font-semibold text-slate-600 max-w-[140px] leading-snug">
                  {isi.map((i) => MEJA_BAHAN[i][0]).join(" + ")}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* KOLOM 2: RAK 13 BOTOL BAHAN 2D (TUNJUK ☝️ 800ms UNTUK PILIH) */}
        <section className="grid grid-cols-3 sm:grid-cols-4 gap-x-2.5 gap-y-4 content-start">
          {MEJA_BAHAN.map(([nama, p, warna], i) => {
            const selected = isi.includes(i);
            const hovering = tahan.id === String(i);
            return (
              <div
                key={nama}
                data-bahan={i}
                className={`relative flex flex-col items-center rounded-xl border-b-8 border-slate-700 pt-2 pb-1 px-1 transition-all duration-200 ${
                  selected
                    ? "-translate-y-2 bg-amber-200/95 ring-2 ring-amber-500 shadow-lg"
                    : hovering
                    ? "bg-white ring-2 ring-sky-500 shadow-md scale-[1.03]"
                    : "bg-white/65 shadow-sm"
                }`}
              >
                {/* Tutup & Leher Botol */}
                <span className="h-3 w-7 rounded-sm bg-slate-800" />
                <span className="h-2 w-5 bg-white/90 border-x border-slate-300" />
                {/* Badan Botol Kaca + Label pH */}
                <span className="relative h-24 w-16 overflow-hidden rounded-t-2xl rounded-b-md border-2 border-slate-400 bg-white/80 shadow-inner">
                  <span
                    className="absolute inset-x-0 bottom-0 h-4/5"
                    style={{ background: warna }}
                  />
                  <span className="absolute inset-x-0 top-8 bg-white/95 py-0.5 text-center text-xs font-black text-slate-900 shadow-sm">
                    pH {p}
                  </span>
                  <span className="absolute left-1.5 top-2 h-16 w-1.5 rounded-full bg-white/55" />
                </span>
                {/* Nama Bahan */}
                <span className="mt-1 min-h-[2rem] px-1 text-center text-[11px] font-bold leading-tight text-slate-900 flex items-center justify-center">
                  {nama}
                </span>

                {/* Dwell Progress Bar 800ms */}
                {hovering && (
                  <span
                    className="absolute bottom-0 left-0 h-1.5 bg-sky-500 rounded-bl"
                    style={{ width: `${tahan.p * 100}%` }}
                  />
                )}
              </div>
            );
          })}
        </section>

        {/* KOLOM 3: MONITOR ORGAN & TOMBOL LAPORAN PDF + SELESAI */}
        <aside className="space-y-3 rounded-2xl bg-white p-3.5 shadow-lg border border-slate-200/90 flex flex-col">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-sm text-slate-900">Monitor Organ</h2>
            {organ3D && (
              <button
                type="button"
                onClick={() => setShowOrganZoomModal(true)}
                className="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-extrabold flex items-center gap-1 border border-indigo-200"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Perbesar</span>
              </button>
            )}
          </div>

          {/* Mini Preview Organ Interaktif (Klik Perbesar untuk Zoom Gigi / Lambung / Ginjal) */}
          <div
            onClick={() => setShowOrganZoomModal(true)}
            className="relative rounded-xl overflow-hidden border border-indigo-100 bg-sky-50/70 cursor-pointer group h-40 flex items-center justify-center"
            title="Klik untuk membuka tampilan Zoom Organ (Gigi, Lambung & Usus, Ginjal)"
          >
            <img
              src="/images/organs/andi-body.jpg"
              alt="Tubuh Andi"
              className="h-full w-auto object-contain group-hover:scale-105 transition-transform duration-300"
            />
            <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-full bg-indigo-600/90 text-white text-[9px] font-bold shadow">
              Klik untuk Zoom Organ
            </span>
          </div>

          <p
            className={`rounded-xl p-2.5 text-xs leading-relaxed ${
              risikoGigi
                ? "bg-amber-100 border border-amber-300 text-amber-950"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            <b>🦷 Email gigi: </b>
            {ph === null
              ? "menunggu hasil pH (aduk dengan ✊)."
              : risikoGigi
              ? "berisiko terkikis (pH di bawah 5,5)."
              : "aman, tidak melewati batas kritis pH 5,5."}
          </p>

          <p
            className={`rounded-xl p-2.5 text-xs leading-relaxed ${
              risikoLambung
                ? "bg-rose-100 border border-rose-300 text-rose-950"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            <b>🟠 Lambung: </b>
            {ph === null
              ? "secara alami sudah asam; pH makanan ekstrem (< 3,5) dapat memicu rasa perih."
              : risikoLambung
              ? "pH sangat asam (< 3,5) bisa memicu perut perih bila sering saat perut kosong."
              : "kondisi nyaman dan aman."}
          </p>

          <p
            className={`rounded-xl p-2.5 text-xs leading-relaxed ${
              risikoGinjal
                ? "bg-amber-100 border border-amber-300 text-amber-950"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            <b>🫘 Ginjal: </b>
            {risikoGinjal
              ? "bekerja lebih keras menyaring kelebihan asam (pH < 3,0). Perbanyak air putih."
              : "ikut menjaga keseimbangan asam-basa cairan tubuh dengan ringan."}
          </p>

          {/* Tombol Unduh PDF & Selesai Praktikum */}
          {ph !== null && (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              {onDownloadPdf && (
                <button
                  type="button"
                  onClick={onDownloadPdf}
                  className="w-full py-2.5 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Laporan (PDF)</span>
                </button>
              )}
              {onFinishLab && (
                <button
                  type="button"
                  onClick={onFinishLab}
                  className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                >
                  <span>Selesai &amp; Lanjut Refleksi</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* ===== BAR PANDUAN 5 GESTUR DI BAWAH (HIGHLIGHT REAL-TIME) ===== */}
      <ul className="grid grid-cols-5 bg-slate-900 text-white shrink-0">
        {panduan.map(([g, ikon, teks]) => (
          <li
            key={teks}
            className={`py-2.5 px-1 text-center text-xs transition-colors ${
              gesture === g ? "bg-sky-500 font-black" : "font-semibold text-slate-200"
            }`}
          >
            <span className="block text-xl leading-tight">{ikon}</span>
            <span className="line-clamp-1">{teks}</span>
          </li>
        ))}
      </ul>

      {/* ===== MODAL UJI KERTAS LAKMUS (✌️ PEACE, TUTUP DENGAN 🖐️ PALM) ===== */}
      {lakmus && (
        <div
          role="dialog"
          className="absolute inset-0 z-30 grid place-items-center bg-slate-900/65 backdrop-blur-sm p-4"
        >
          <div className="rounded-3xl bg-white p-6 max-w-md w-full text-center shadow-2xl border border-slate-200 animate-claude-reveal">
            <h2 className="text-xl font-black text-slate-900">Uji Kertas Lakmus</h2>
            <p className="text-xs text-slate-500 mt-1">
              Bagian atas = warna asli • Bagian bawah = warna setelah dicelup
            </p>
            <div className="my-5 flex justify-center gap-12">
              {[
                ["Merah", "#d7382b", hasil > 7.05 ? "#2f62c9" : "#d7382b"],
                ["Biru", "#2f62c9", hasil < 6.95 ? "#d7382b" : "#2f62c9"],
              ].map(([n, awal, akhir]) => (
                <figure key={n} className="flex flex-col items-center">
                  <div className="mx-auto flex h-40 w-11 flex-col overflow-hidden rounded-lg border-2 border-slate-200 shadow-md">
                    <span className="flex-1" style={{ background: awal }} />
                    <span className="flex-1" style={{ background: akhir }} />
                  </div>
                  <figcaption className="mt-2 text-xs font-extrabold text-slate-800">
                    Lakmus {n.toLowerCase()}
                  </figcaption>
                  <span className="text-[11px] font-bold text-indigo-700">
                    {awal === akhir ? `Tetap ${n}` : `Jadi ${n === "Merah" ? "Biru" : "Merah"}`}
                  </span>
                </figure>
              ))}
            </div>
            <p className="text-lg font-black text-slate-900">
              Larutan bersifat {sifat.toLowerCase()}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Buka telapak tangan 🖐️ atau klik tombol di bawah untuk menutup
            </p>
            <button
              type="button"
              onClick={() => setLakmus(false)}
              className="mt-4 px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold"
            >
              Tutup Uji Lakmus
            </button>
          </div>
        </div>
      )}

      {/* ===== MODAL PERBESAR ORGAN INTERAKTIF (ANDI + ZOOM GIGI / LAMBUNG & USUS / GINJAL) ===== */}
      {showOrganZoomModal && organ3D && (
        <div
          role="dialog"
          className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
        >
          <div className="bg-white rounded-3xl max-w-4xl w-full h-[540px] max-h-full p-4 shadow-2xl border border-indigo-100 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900">
                Eksplorasi Zoom Organ Tubuh (Gigi, Lambung &amp; Usus, Ginjal)
              </h3>
              <button
                type="button"
                onClick={() => setShowOrganZoomModal(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{organ3D(ph)}</div>
          </div>
        </div>
      )}

      {/* ===== KURSOR TELUNJUK MENGAMBANG DI SELURUH MEJA LAB ===== */}
      {titik && (
        <span
          className="pointer-events-none absolute z-50 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-sky-500 bg-sky-300/40 shadow-md"
          style={{ left: `${titik.x * 100}%`, top: `${titik.y * 100}%` }}
        />
      )}
    </div>
  );
}
