"use client";

import React from "react";

interface AnimatedTestTubeProps {
  fillPercent: number; // 0 - 100
  liquidColor: string;
  kertasDiturunkan: boolean;
  showLitmusResult: boolean;
  warnaLakmusMerah: string;
  warnaLakmusBiru: string;
  isPouring?: boolean;
  pouringColor?: string;
  isStirring?: boolean;
}

export default function AnimatedTestTube({
  fillPercent,
  liquidColor,
  kertasDiturunkan,
  showLitmusResult,
  warnaLakmusMerah,
  warnaLakmusBiru,
  isPouring = false,
  pouringColor = "#6366F1",
  isStirring = false,
}: AnimatedTestTubeProps) {
  const clampedFill = Math.max(0, Math.min(100, fillPercent));
  const merahFinal =
    showLitmusResult && (warnaLakmusMerah === "#3B82F6" || warnaLakmusMerah === "biru")
      ? "#2563EB"
      : "#EF4444";
  const biruFinal =
    showLitmusResult && (warnaLakmusBiru === "#EF4444" || warnaLakmusBiru === "merah")
      ? "#EF4444"
      : "#2563EB";

  return (
    <div className="relative w-24 h-36 flex items-center justify-center shrink-0 select-none">
      {/* Aura cahaya lembut sesuai warna larutan */}
      <div
        className="absolute inset-2 rounded-full blur-xl opacity-35 transition-colors duration-700 pointer-events-none"
        style={{ backgroundColor: clampedFill > 0 ? liquidColor : "#818CF8" }}
      />

      {/* Aliran tuang cairan saat Thumb Up (👍) */}
      {isPouring && (
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-2.5 h-20 rounded-full animate-pulse z-10 pointer-events-none"
          style={{
            background: `linear-gradient(to bottom, ${pouringColor}, transparent)`,
          }}
        />
      )}

      {/* Bibir atas tabung kaca (3D rim) */}
      <div className="relative w-16 h-32 flex flex-col items-center">
        <div className="w-[70px] h-2.5 rounded-full bg-gradient-to-b from-white via-slate-200 to-slate-300 border border-slate-400/80 shadow-sm z-20" />

        {/* Badan Tabung Reaksi Kaca */}
        <div
          className={`relative w-14 h-28 -mt-1 bg-gradient-to-r from-white/75 via-sky-50/40 to-white/70 rounded-b-[28px] border-2 border-slate-300/90 shadow-[inset_0_2px_10px_rgba(255,255,255,0.9),0_8px_18px_rgba(30,41,59,0.12)] overflow-hidden flex flex-col justify-end ${
            isStirring ? "animate-tube-stir" : ""
          }`}
        >
          {/* Skala garis ukur ml di dinding tabung */}
          <div className="absolute right-1.5 top-5 bottom-6 flex flex-col justify-between z-20 pointer-events-none opacity-45">
            <span className="w-2.5 h-[1.5px] bg-slate-500 rounded" />
            <span className="w-1.5 h-[1.5px] bg-slate-500 rounded self-end" />
            <span className="w-2.5 h-[1.5px] bg-slate-500 rounded" />
            <span className="w-1.5 h-[1.5px] bg-slate-500 rounded self-end" />
            <span className="w-2.5 h-[1.5px] bg-slate-500 rounded" />
          </div>

          {/* Kertas Lakmus Merah (Animasi Celup + Bergoyang Lembut) */}
          <div
            className={`absolute top-0 left-2.5 w-3 h-20 rounded-b-sm shadow-md z-10 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] origin-top ${
              kertasDiturunkan ? "translate-y-7 animate-litmus-sway" : "-translate-y-11 opacity-85"
            }`}
            style={{
              background: kertasDiturunkan
                ? `linear-gradient(to bottom, #EF4444 0%, #EF4444 42%, ${merahFinal} 58%, ${merahFinal} 100%)`
                : "#EF4444",
            }}
            title="Kertas Lakmus Merah"
          >
            <span className="block text-[6.5px] font-black text-white/90 text-center pt-0.5">M</span>
          </div>

          {/* Kertas Lakmus Biru (Animasi Celup + Bergoyang Lembut) */}
          <div
            className={`absolute top-0 right-2.5 w-3 h-20 rounded-b-sm shadow-md z-10 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] origin-top ${
              kertasDiturunkan ? "translate-y-7 animate-litmus-sway-delayed" : "-translate-y-11 opacity-85"
            }`}
            style={{
              background: kertasDiturunkan
                ? `linear-gradient(to bottom, #2563EB 0%, #2563EB 42%, ${biruFinal} 58%, ${biruFinal} 100%)`
                : "#2563EB",
            }}
            title="Kertas Lakmus Biru"
          >
            <span className="block text-[6.5px] font-black text-white/90 text-center pt-0.5">B</span>
          </div>

          {/* Cairan Berombak & Bergelembung Hidup */}
          <div
            className="w-full relative transition-all duration-700 ease-out"
            style={{
              height: `${clampedFill}%`,
              backgroundColor: liquidColor || "#BAE6FD",
              opacity: clampedFill > 0 ? 0.92 : 0.15,
            }}
          >
            {/* Gelombang permukaan cairan bergerak */}
            {clampedFill > 0 && (
              <div className="absolute -top-2 left-0 w-[200%] h-3.5 animate-liquid-wave opacity-60 pointer-events-none">
                <svg viewBox="0 0 120 14" preserveAspectRatio="none" className="w-full h-full">
                  <path
                    d="M0,7 Q15,1 30,7 T60,7 T90,7 T120,7 L120,14 L0,14 Z"
                    fill="#FFFFFF"
                  />
                </svg>
              </div>
            )}

            {/* Gelembung naik secara kontinu */}
            {clampedFill > 0 && (
              <>
                <span
                  className="absolute bottom-1 left-2 w-2 h-2 rounded-full bg-white/75 animate-bubble-rise"
                  style={{ animationDuration: isStirring ? "0.9s" : "2.2s" }}
                />
                <span
                  className="absolute bottom-2 left-6 w-1.5 h-1.5 rounded-full bg-white/70 animate-bubble-rise"
                  style={{ animationDuration: isStirring ? "0.75s" : "1.8s", animationDelay: "0.5s" }}
                />
                <span
                  className="absolute bottom-1 right-2.5 w-2 h-2 rounded-full bg-white/65 animate-bubble-rise"
                  style={{ animationDuration: isStirring ? "1.0s" : "2.6s", animationDelay: "1.1s" }}
                />
              </>
            )}
          </div>

          {/* Kilau kaca 3D di sisi kiri */}
          <div className="absolute top-2 bottom-4 left-1.5 w-1.5 rounded-full bg-gradient-to-b from-white/85 via-white/40 to-transparent pointer-events-none z-20" />
        </div>

        {/* Alas rak tabung 3D kecil */}
        <div className="w-16 h-2 -mt-0.5 rounded-full bg-gradient-to-r from-indigo-200 via-indigo-300 to-indigo-200 shadow-inner" />
      </div>
    </div>
  );
}
