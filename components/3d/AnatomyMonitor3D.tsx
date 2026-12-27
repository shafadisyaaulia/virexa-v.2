"use client";

import React, { useState } from "react";
import {
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  Info,
  HeartPulse,
  ZoomIn,
  ZoomOut,
  ArrowLeft,
} from "lucide-react";

export interface AnatomyMonitor3DProps {
  gigiHealth: number; // 0 - 100
  lambungHealth: number; // 0 - 100
  ginjalHealth: number; // 0 - 100
  pHCampuran: number;
  tahapEksperimen: "scan" | "dicelup" | "prediksi_selesai" | "presisi";
  selectedOrgan?: "none" | "otak" | "gigi" | "lambung" | "ginjal";
  onSelectOrgan?: (organ: "none" | "otak" | "gigi" | "lambung" | "ginjal") => void;
}

type OrganTab = "all" | "gigi" | "lambung" | "ginjal";

interface OrganEducationInfo {
  id: OrganTab;
  title: string;
  emoji: string;
  image: string;
  bagianTerkena: string;
  isAffected: (pH: number, health: number) => boolean;
  statusAman: string;
  statusTerkena: string;
  penjelasanAman: string;
  penjelasanTerkena: (pH: number) => string;
  tipsSehat: string;
}

const ORGAN_EDUCATION: Record<OrganTab, OrganEducationInfo> = {
  all: {
    id: "all",
    title: "Tubuh Andi",
    emoji: "🧍",
    image: "/images/organs/andi-body.jpg",
    bagianTerkena: "Gigi, Lambung, dan Ginjal",
    isAffected: (pH) => pH < 5.5,
    statusAman: "Semua Organ Aman",
    statusTerkena: "Ada Organ Perlu Perhatian!",
    penjelasanAman:
      "Campuran makanan/minuman ini ramah bagi tubuh. Klik titik pada Gigi, Lambung, atau Ginjal di tubuh Andi untuk melihat tampilan zoom lebih dekat!",
    penjelasanTerkena: (pH) =>
      pH < 3.0
        ? `Larutan sangat asam (pH ${pH.toFixed(1)})! Gigi, lambung, dan ginjal terdampak jika terlalu sering dikonsumsi. Klik titik merah pada tubuh Andi untuk zoom!`
        : pH < 3.5
        ? `Larutan cukup asam (pH ${pH.toFixed(1)})! Gigi dan lambung perlu perhatian. Klik titik merah pada tubuh Andi untuk melihat detail zoom.`
        : `Larutan bersifat asam (pH ${pH.toFixed(1)}). Bagian yang paling pertama terdampak adalah deretan gigi. Klik titik pada mulut Andi untuk zoom!`,
    tipsSehat:
      "Klik langsung titik organ di tubuh Andi atau tombol tab di atas untuk melihat zoom detail!",
  },
  gigi: {
    id: "gigi",
    title: "Mulut & Deretan Gigi",
    emoji: "🦷",
    image: "/images/organs/zoom-gigi.jpg",
    bagianTerkena: "Lapisan Luar Gigi (Email)",
    isAffected: (pH, health) => pH < 5.5 || health < 80,
    statusAman: "Deretan Gigi Aman & Kuat",
    statusTerkena: "Lapisan Luar Gigi Bisa Terkikis!",
    penjelasanAman:
      "Nilai pH larutan berada di atas 5,5 sehingga seluruh deretan gigi tetap kuat, putih bersih, dan lapisan pelindungnya tidak terkikis asam.",
    penjelasanTerkena: (pH) =>
      `Nilai pH ${pH.toFixed(1)} di bawah batas aman gigi (5,5). Zat asam menempel di permukaan gigi dan perlahan menipiskan lapisan luarnya hingga gigi mudah ngilu atau berlubang.`,
    tipsSehat:
      "Tips: Setelah makan/minum yang asam, segera kumur dengan air putih dan tunggu 30 menit sebelum menyikat gigi.",
  },
  lambung: {
    id: "lambung",
    title: "Lambung & Usus",
    emoji: "🟠",
    image: "/images/organs/zoom-lambung.jpg",
    bagianTerkena: "Dinding Dalam Lambung",
    isAffected: (pH, health) => pH < 3.5 || health < 80,
    statusAman: "Lambung & Pencernaan Nyaman",
    statusTerkena: "Dinding Lambung Bisa Terasa Perih!",
    penjelasanAman:
      "Keasaman larutan masih dalam batas aman sehingga lambung bekerja nyaman mencerna makanan sebelum diteruskan ke usus halus dan usus besar.",
    penjelasanTerkena: (pH) =>
      `Nilai pH ${pH.toFixed(1)} sangat asam (di bawah 3,5). Dinding dalam lambung bisa teriritasi dan membuat perut terasa perih atau mulas, apalagi jika dikonsumsi saat perut kosong.`,
    tipsSehat:
      "Tips: Hindari minuman sangat asam saat perut kosong, dan imbangi dengan makanan bergizi serta air putih.",
  },
  ginjal: {
    id: "ginjal",
    title: "Sepasang Ginjal",
    emoji: "🫘",
    image: "/images/organs/zoom-ginjal.jpg",
    bagianTerkena: "Penyaring Cairan di Ginjal",
    isAffected: (pH, health) => pH < 3.0 || health < 80,
    statusAman: "Ginjal Bekerja Ringan",
    statusTerkena: "Ginjal Bekerja Lebih Keras!",
    penjelasanAman:
      "Kedua ginjal menyaring sisa cairan dengan ringan dan lancar menuju saluran kemih untuk menjaga tubuh tetap seimbang.",
    penjelasanTerkena: (pH) =>
      `Nilai pH ${pH.toFixed(1)} sangat asam (di bawah 3,0). Kedua ginjal harus bekerja ekstra untuk menyaring kelebihan zat asam agar keseimbangan cairan tubuh tetap terjaga.`,
    tipsSehat:
      "Tips: Biasakan minum air putih cukup (6–8 gelas sehari) agar kerja ginjal selalu ringan dan sehat.",
  },
};

export default function AnatomyMonitor3D({
  gigiHealth,
  lambungHealth,
  ginjalHealth,
  pHCampuran,
  onSelectOrgan,
}: AnatomyMonitor3DProps) {
  const gigiAffected = pHCampuran < 5.5 || gigiHealth < 80;
  const lambungAffected = pHCampuran < 3.5 || lambungHealth < 80;
  const ginjalAffected = pHCampuran < 3.0 || ginjalHealth < 80;

  // Default mulai dari "Tubuh Andi" agar siswa langsung melihat letak organ dulu, lalu klik untuk zoom!
  const [activeTab, setActiveTab] = useState<OrganTab>("all");
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [transitioningTarget, setTransitioningTarget] = useState<OrganTab | null>(null);

  const switchTabSmooth = (nextTab: OrganTab) => {
    if (nextTab === activeTab) return;

    // Jika sedang di Tubuh Andi dan klik organ tertentu, mainkan animasi zoom-in ke arah organ tersebut dulu!
    if (activeTab === "all" && nextTab !== "all") {
      setTransitioningTarget(nextTab);
      setTimeout(() => {
        setActiveTab(nextTab);
        setZoomLevel(1);
        setTransitioningTarget(null);
      }, 320);
    } else {
      setActiveTab(nextTab);
      setZoomLevel(1);
      setTransitioningTarget(null);
    }

    if (onSelectOrgan) {
      onSelectOrgan(nextTab === "all" ? "none" : nextTab);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 7 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const currentInfo = ORGAN_EDUCATION[activeTab];
  const currentHealth =
    activeTab === "gigi"
      ? gigiHealth
      : activeTab === "lambung"
      ? lambungHealth
      : activeTab === "ginjal"
      ? ginjalHealth
      : Math.min(gigiHealth, lambungHealth, ginjalHealth);
  const currentAffected = currentInfo.isAffected(pHCampuran, currentHealth);

  // Transformasi animasi zoom mengarah tepat ke lokasi organ di tubuh Andi
  const getPreZoomTransform = () => {
    if (transitioningTarget === "gigi") return "scale(2.3) translateY(18%)";
    if (transitioningTarget === "lambung") return "scale(2.2) translate(-4%, -16%)";
    if (transitioningTarget === "ginjal") return "scale(2.1) translateY(-24%)";
    return `scale(${zoomLevel})`;
  };

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-b from-sky-50 via-white to-indigo-50/40 rounded-2xl overflow-hidden border border-indigo-200 shadow-lg relative">
      {/* 1. TAB PILIHAN ORGAN (JELAS & RAMAH SISWA SMP) */}
      <div className="px-3 py-2 bg-white/95 backdrop-blur-md border-b border-indigo-100 flex flex-wrap items-center justify-between gap-2 shrink-0 z-20">
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {(
            [
              { id: "all", label: "Tubuh Andi", emoji: "🧍", alert: gigiAffected || lambungAffected || ginjalAffected },
              { id: "gigi", label: "Zoom Gigi", emoji: "🦷", alert: gigiAffected },
              { id: "lambung", label: "Zoom Lambung & Usus", emoji: "🟠", alert: lambungAffected },
              { id: "ginjal", label: "Zoom Ginjal", emoji: "🫘", alert: ginjalAffected },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTabSmooth(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all select-none ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md scale-[1.02]"
                  : "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200"
              }`}
            >
              <span>{tab.emoji}</span>
              <span>{tab.label}</span>
              {tab.alert ? (
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" title="Terkena dampak asam" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-emerald-400" title="Aman" />
              )}
            </button>
          ))}
        </div>

        {/* Kontrol Zoom Manual +/- */}
        <div className="flex items-center gap-1">
          {activeTab !== "all" && (
            <button
              type="button"
              onClick={() => switchTabSmooth("all")}
              className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-[10px] font-extrabold flex items-center gap-1 border border-indigo-200 transition-colors mr-1"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Tubuh Penuh</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
            className="p-1.5 bg-slate-100 hover:bg-indigo-100 text-slate-700 rounded-lg border border-slate-200 transition-colors"
            title="Perkecil"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
            className="p-1.5 bg-slate-100 hover:bg-indigo-100 text-slate-700 rounded-lg border border-slate-200 transition-colors"
            title="Perbesar"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomLevel(1)}
            className="p-1.5 bg-slate-100 hover:bg-indigo-100 text-slate-700 rounded-lg border border-slate-200 transition-colors"
            title="Reset Zoom"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 2. VIEWPORT VISUAL 3D-ILLUSTRATED INTERAKTIF DENGAN HOTSPOT & ANIMASI DAMPAK NYATA */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="flex-1 w-full relative bg-[radial-gradient(circle_at_50%_40%,#ffffff_0%,#eef5ff_60%,#e0ecff_100%)] overflow-hidden flex items-center justify-center min-h-[250px] select-none"
      >
        {/* Status Badge Pojok Kiri Atas */}
        <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5 pointer-events-none">
          <div
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black shadow-md flex items-center gap-1.5 border ${
              currentAffected
                ? "bg-rose-500 text-white border-rose-300"
                : "bg-emerald-500 text-white border-emerald-300"
            }`}
          >
            {currentAffected ? (
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{currentAffected ? currentInfo.statusTerkena : currentInfo.statusAman}</span>
          </div>

          <div className="bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-indigo-100 text-[10px] font-bold text-slate-700 shadow-sm">
            Fokus: <span className="text-indigo-700">{currentInfo.bagianTerkena}</span>
          </div>
        </div>

        {/* STAGE GAMBAR DENGAN EFEK 3D PARALLAX & SMOOTH ZOOM */}
        <div
          className="relative h-full max-h-[300px] sm:max-h-[330px] aspect-[3/4] sm:aspect-square flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) ${getPreZoomTransform()}`,
          }}
        >
          <img
            key={currentInfo.image}
            src={currentInfo.image}
            alt={currentInfo.title}
            draggable={false}
            className="h-full w-auto max-w-full object-contain rounded-2xl drop-shadow-[0_12px_28px_rgba(30,58,138,0.14)] animate-claude-reveal"
          />

          {/* === A. HOTSPOT INTERAKTIF DI TUBUH ANDI (KLIK LANGSUNG UNTUK ZOOM) === */}
          {activeTab === "all" && !transitioningTarget && (
            <>
              {/* Hotspot 1: Mulut & Gigi */}
              <button
                type="button"
                onClick={() => switchTabSmooth("gigi")}
                style={{ top: "31%", left: "50%" }}
                className="absolute -translate-x-1/2 -translate-y-1/2 group z-20 flex items-center gap-1"
                title="Klik untuk zoom ke Mulut & Gigi"
              >
                <span className="relative flex h-6 w-6 items-center justify-center">
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                      gigiAffected ? "bg-rose-500" : "bg-emerald-400"
                    }`}
                  />
                  <span
                    className={`relative inline-flex rounded-full h-4 w-4 border-2 border-white shadow-md ${
                      gigiAffected ? "bg-rose-600" : "bg-emerald-500"
                    }`}
                  />
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/95 border border-slate-200 shadow-md text-[10px] font-black text-slate-800 group-hover:bg-indigo-600 group-hover:text-white transition-colors whitespace-nowrap">
                  🦷 Gigi {gigiAffected ? "⚠️" : "✓"}
                </span>
              </button>

              {/* Hotspot 2: Lambung & Usus */}
              <button
                type="button"
                onClick={() => switchTabSmooth("lambung")}
                style={{ top: "65%", left: "56%" }}
                className="absolute -translate-x-1/2 -translate-y-1/2 group z-20 flex items-center gap-1"
                title="Klik untuk zoom ke Lambung & Usus"
              >
                <span className="relative flex h-6 w-6 items-center justify-center">
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                      lambungAffected ? "bg-rose-500" : "bg-emerald-400"
                    }`}
                  />
                  <span
                    className={`relative inline-flex rounded-full h-4 w-4 border-2 border-white shadow-md ${
                      lambungAffected ? "bg-rose-600" : "bg-emerald-500"
                    }`}
                  />
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/95 border border-slate-200 shadow-md text-[10px] font-black text-slate-800 group-hover:bg-indigo-600 group-hover:text-white transition-colors whitespace-nowrap">
                  🟠 Lambung {lambungAffected ? "⚠️" : "✓"}
                </span>
              </button>

              {/* Hotspot 3: Ginjal */}
              <button
                type="button"
                onClick={() => switchTabSmooth("ginjal")}
                style={{ top: "76%", left: "34%" }}
                className="absolute -translate-x-1/2 -translate-y-1/2 group z-20 flex items-center gap-1"
                title="Klik untuk zoom ke Sepasang Ginjal"
              >
                <span className="px-2 py-0.5 rounded-full bg-white/95 border border-slate-200 shadow-md text-[10px] font-black text-slate-800 group-hover:bg-indigo-600 group-hover:text-white transition-colors whitespace-nowrap">
                  🫘 Ginjal {ginjalAffected ? "⚠️" : "✓"}
                </span>
                <span className="relative flex h-6 w-6 items-center justify-center">
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                      ginjalAffected ? "bg-amber-500" : "bg-emerald-400"
                    }`}
                  />
                  <span
                    className={`relative inline-flex rounded-full h-4 w-4 border-2 border-white shadow-md ${
                      ginjalAffected ? "bg-amber-500" : "bg-emerald-500"
                    }`}
                  />
                </span>
              </button>
            </>
          )}

          {/* === B. FEEDBACK VISUAL NYATA PADA ZOOM GIGI BERJEJER === */}
          {activeTab === "gigi" && (
            <>
              {gigiAffected ? (
                <>
                  {/* Aura asam oranye-merah melapisi deretan gigi atas & bawah */}
                  <div
                    className="absolute inset-x-[18%] top-[28%] h-[16%] rounded-full bg-amber-400/35 border-2 border-rose-500/80 animate-pulse pointer-events-none shadow-[0_0_24px_rgba(244,63,94,0.45)]"
                  />
                  <div
                    className="absolute inset-x-[24%] top-[60%] h-[14%] rounded-full bg-amber-400/30 border-2 border-rose-500/75 animate-pulse pointer-events-none"
                  />
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-rose-600/95 text-white text-[10px] font-black shadow-lg whitespace-nowrap pointer-events-none">
                    ⚠️ Permukaan deretan gigi terkena asam (pH {pHCampuran.toFixed(1)} &lt; 5,5)
                  </div>
                </>
              ) : (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-emerald-600/95 text-white text-[10px] font-black shadow-lg whitespace-nowrap pointer-events-none">
                  ✨ Lapisan email deretan gigi bersih & terlindungi
                </div>
              )}
            </>
          )}

          {/* === C. FEEDBACK VISUAL NYATA PADA ZOOM LAMBUNG & USUS === */}
          {activeTab === "lambung" && (
            <>
              {/* Label konteks Usus agar siswa langsung kenal bagian lambung vs usus */}
              <div
                style={{ top: "73%", left: "50%" }}
                className="absolute -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-white/90 border border-slate-200 text-slate-700 text-[9.5px] font-extrabold shadow-sm pointer-events-none whitespace-nowrap"
              >
                Usus Halus &amp; Usus Besar
              </div>

              {lambungAffected ? (
                <>
                  {/* Denyut merah-oranye tepat di area lambung berbentuk J */}
                  <div
                    style={{ top: "33%", left: "58%" }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-rose-500/30 border-2 border-rose-500 animate-pulse pointer-events-none shadow-[0_0_28px_rgba(239,68,68,0.55)]"
                  />
                  <div
                    style={{ top: "24%", left: "60%" }}
                    className="absolute -translate-x-1/2 px-2.5 py-1 rounded-full bg-rose-600 text-white text-[9.5px] font-black shadow-lg pointer-events-none whitespace-nowrap"
                  >
                    ⚠️ Dinding Lambung Teriritasi!
                  </div>
                </>
              ) : (
                <div
                  style={{ top: "32%", left: "58%" }}
                  className="absolute -translate-x-1/2 px-2.5 py-1 rounded-full bg-emerald-600/95 text-white text-[9.5px] font-black shadow-md pointer-events-none whitespace-nowrap"
                >
                  ✅ Lambung Nyaman
                </div>
              )}
            </>
          )}

          {/* === D. FEEDBACK VISUAL NYATA PADA ZOOM SEPASANG GINJAL === */}
          {activeTab === "ginjal" && (
            <>
              {ginjalAffected ? (
                <>
                  {/* Denyut oranye pada kedua ginjal kiri & kanan */}
                  <div
                    style={{ top: "38%", left: "29%" }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-20 h-24 rounded-full bg-amber-400/30 border-2 border-amber-500 animate-pulse pointer-events-none"
                  />
                  <div
                    style={{ top: "38%", left: "71%" }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-20 h-24 rounded-full bg-amber-400/30 border-2 border-amber-500 animate-pulse pointer-events-none"
                  />
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-amber-600 text-white text-[10px] font-black shadow-lg whitespace-nowrap pointer-events-none">
                    ⚠️ Kedua ginjal bekerja ekstra menyaring kelebihan asam
                  </div>
                </>
              ) : (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-emerald-600/95 text-white text-[10px] font-black shadow-lg whitespace-nowrap pointer-events-none">
                  ✅ Kedua ginjal menyaring cairan dengan ringan
                </div>
              )}
            </>
          )}
        </div>

        {/* Petunjuk Singkat Pojok Kanan Bawah */}
        <div className="absolute bottom-2.5 right-3 bg-white/85 backdrop-blur-md px-3 py-1 rounded-full border border-indigo-200 text-indigo-800 text-[10px] font-bold pointer-events-none shadow-sm flex items-center gap-1 z-20">
          <Sparkles className="h-3 w-3 text-indigo-500" />
          <span>
            {activeTab === "all"
              ? "Klik titik Gigi, Lambung, atau Ginjal untuk Zoom!"
              : "Gunakan tombol +/- untuk perbesar gambar"}
          </span>
        </div>
      </div>

      {/* 3. PANEL PENJELASAN BAHASA SMP (LANGSUNG DIPAHAMI) */}
      <div className="p-3 bg-white border-t border-indigo-100 text-left shrink-0 z-20 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{currentInfo.emoji}</span>
            <h4 className="text-xs sm:text-sm font-black text-slate-900">
              {currentInfo.title} — <span className="text-indigo-600">{currentInfo.bagianTerkena}</span>
            </h4>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-extrabold flex items-center gap-1">
            <HeartPulse className="h-3 w-3" />
            <span>pH Larutan: {pHCampuran.toFixed(1)}</span>
          </span>
        </div>

        <div
          className={`p-2.5 rounded-xl border text-[11px] leading-relaxed font-medium ${
            currentAffected
              ? "bg-rose-50 border-rose-200 text-rose-900"
              : "bg-emerald-50 border-emerald-200 text-emerald-900"
          }`}
        >
          <p className="font-bold mb-0.5">
            {currentAffected ? "⚠️ Akibat yang Bisa Terjadi:" : "✅ Kondisi Organ:"}
          </p>
          <p>
            {currentAffected
              ? currentInfo.penjelasanTerkena(pHCampuran)
              : currentInfo.penjelasanAman}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[10px] text-slate-600">
          <span className="font-semibold text-indigo-700">💡 {currentInfo.tipsSehat}</span>
          <span className="text-slate-400 flex items-center gap-1 shrink-0">
            <Info className="h-3 w-3" />
            <span>Pengingat belajar IPA, bukan diagnosis dokter.</span>
          </span>
        </div>
      </div>
    </div>
  );
}
