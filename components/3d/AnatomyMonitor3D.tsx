"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Activity, 
  Sparkles, 
  RotateCcw, 
  ZoomIn, 
  Layers, 
  ExternalLink, 
  ShieldCheck, 
  AlertTriangle,
  Eye,
  CheckCircle2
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

interface SketchfabModelInfo {
  id: string;
  name: string;
  latin: string;
  modelId: string;
  source: string;
  description: string;
  clinicalNote: (pH: number, health: number) => string;
}

export default function AnatomyMonitor3D({
  gigiHealth,
  lambungHealth,
  ginjalHealth,
  pHCampuran,
  tahapEksperimen,
  selectedOrgan: externalSelectedOrgan,
  onSelectOrgan,
}: AnatomyMonitor3DProps) {
  // Pilihan tab organ yang aktif (default: lambung atau gigi tergantung keasaman)
  const [activeOrganTab, setActiveOrganTab] = useState<"gigi" | "lambung" | "ginjal" | "all">(
    pHCampuran < 3.5 ? "lambung" : pHCampuran < 5.5 ? "gigi" : "all"
  );
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);

  // Model-model 3D Sketchfab Medis Realistis & Photorealistic
  const SKETCHFAB_MODELS: Record<"gigi" | "lambung" | "ginjal" | "all", SketchfabModelInfo> = {
    gigi: {
      id: "gigi",
      name: "Email & Lapisan Gigi",
      latin: "Enamelum Dentis & Tooth Anatomy",
      modelId: "3f87469959c14079bdd69d0a72b2ac39",
      source: "Dental Medical 3D Anatomy",
      description: "Lapisan terluar gigi berupa kristal hidroksiapatit kalsium yang melindungi dentin dan pulpa saraf.",
      clinicalNote: (pH, health) =>
        pH < 5.5
          ? `⚠️ pH larutan ${pH.toFixed(1)} berada di bawah batas kritis (5.5). Ion H⁺ aktif melarutkan kalsium email (Demineralisasi / Erosi Gigi).`
          : "✓ Kondisi asam-basa netral/aman. Saliva menjaga integritas mineral email gigi dari pengikisan.",
    },
    lambung: {
      id: "lambung",
      name: "Dinding Mukosa Lambung",
      latin: "Gaster / Mucosa Gastrica",
      modelId: "a81f02baae2b416188c9dac98db101a9",
      source: "Univ. of Dundee CAHID Anatomy",
      description: "Organ pencernaan dengan kelenjar asam klorida (HCl) yang dilindungi oleh barier mukosa bikarbonat.",
      clinicalNote: (pH, health) =>
        pH < 3.5
          ? `⚠️ pH larutan ${pH.toFixed(1)} memicu hiperasiditas lambung, merusak lapisan mukosa pelindung, dan menimbulkan inflamasi mukosa lambung.`
          : "✓ Mukosa lambung stabil dan mampu menetralkan makanan tanpa memicu gastritis.",
    },
    ginjal: {
      id: "ginjal",
      name: "Filtrasi Glomerulus Ginjal",
      latin: "Ren / Glomerulus & Renal System",
      modelId: "5cfafb312f504815aa3fec55735607a6",
      source: "Z-Anatomy Open Medical Atlas",
      description: "Sistem filtrasi nefron untuk membersihkan sisa metabolisme dan mempertahankan kestabilan pH darah (7.35 - 7.45).",
      clinicalNote: (pH, health) =>
        health < 80
          ? "⚠️ Beban ekskresi nefron meningkat untuk membuang kelebihan ion dan menjaga keseimbangan homeostasis tubuh."
          : "✓ Laju filtrasi glomerulus ginjal bekerja optimal dalam kesetimbangan cairan tubuh.",
    },
    all: {
      id: "all",
      name: "Seluruh Organ Dalam Tubuh",
      latin: "Visceral Splanchnology Anatomy",
      modelId: "5cfafb312f504815aa3fec55735607a6",
      source: "Z-Anatomy Human Body",
      description: "Sistem organ dalam manusia (gigi, lambung, ginjal, hati, dan usus) dalam anatomi 3D nyata.",
      clinicalNote: (pH) =>
        `Simulasi pengaruh konsumsi zat pH ${pH.toFixed(1)} terhadap kesatuan homeostasis organ tubuh manusia.`,
    },
  };

  const currentModel = SKETCHFAB_MODELS[activeOrganTab];

  const handleTabChange = (tab: "gigi" | "lambung" | "ginjal" | "all") => {
    setIsIframeLoaded(false);
    setActiveOrganTab(tab);
    if (onSelectOrgan) {
      onSelectOrgan(tab === "all" ? "none" : tab);
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-900 rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl relative">
      
      {/* 1. BILAH KONTROL ATAS: TAB ORGAN 3D & INDIKATOR KLINIS */}
      <div className="px-3 py-2 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0 z-10">
        
        {/* Tombol Pemilihan Organ 3D Realistis */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          <button
            onClick={() => handleTabChange("gigi")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all select-none ${
              activeOrganTab === "gigi"
                ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md shadow-orange-950/50 scale-102"
                : "bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700"
            }`}
          >
            <span>🦷</span>
            <span>Email Gigi</span>
            {gigiHealth < 80 && (
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
            )}
          </button>

          <button
            onClick={() => handleTabChange("lambung")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all select-none ${
              activeOrganTab === "lambung"
                ? "bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-md shadow-rose-950/50 scale-102"
                : "bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700"
            }`}
          >
            <span>🫁</span>
            <span>Dinding Lambung</span>
            {lambungHealth < 80 && (
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
            )}
          </button>

          <button
            onClick={() => handleTabChange("ginjal")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all select-none ${
              activeOrganTab === "ginjal"
                ? "bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-md shadow-purple-950/50 scale-102"
                : "bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700"
            }`}
          >
            <span>💧</span>
            <span>Glomerulus Ginjal</span>
            {ginjalHealth < 80 && (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            )}
          </button>

          <button
            onClick={() => handleTabChange("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all select-none ${
              activeOrganTab === "all"
                ? "bg-gradient-to-r from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-950/50 scale-102"
                : "bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700"
            }`}
          >
            <span>🧍</span>
            <span>Semua Organ</span>
          </button>
        </div>

        {/* Badge Sumber & Kualitas Medis */}
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 bg-indigo-950/80 text-indigo-300 border border-indigo-700/50 rounded-lg text-[10px] font-bold flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-indigo-400" />
            <span>Sketchfab 3D Realistis</span>
          </span>
        </div>

      </div>

      {/* 2. AREA VIEWPORT 3D SKETCHFAB INTERAKTIF (WARNA KONTRAS & NYATA) */}
      <div className="flex-1 w-full relative bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 overflow-hidden flex items-center justify-center min-h-[300px]">
        
        {/* Loading Spinner saat model 3D dimuat */}
        {!isIframeLoaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 z-10 text-white gap-3">
            <div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <div className="flex flex-col items-center">
              <span className="text-xs font-bold text-slate-200">
                Memuat Model 3D Realistis ({currentModel.name})...
              </span>
              <span className="text-[10px] text-slate-400">
                Pencahayaan & tekstur anatomi resolusi tinggi
              </span>
            </div>
          </div>
        )}

        {/* IFRAME 3D SKETCHFAB VIEWER (INTERAKTIF 360°, ZOOM, PANNING) */}
        <iframe
          key={currentModel.modelId}
          title={currentModel.name}
          src={`https://sketchfab.com/models/${currentModel.modelId}/embed?autostart=1&ui_theme=dark&ui_controls=1&ui_infos=0&ui_stop=0&ui_watermark=0&transparent=1`}
          className="w-full h-full border-0 absolute inset-0 z-0"
          allow="autoplay; fullscreen; xr-spatial-tracking"
          onLoad={() => setIsIframeLoaded(true)}
        />

        {/* Petunjuk Interaksi Floating (Pojok Kanan Bawah) */}
        <div className="absolute bottom-2 right-2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/15 text-white text-[9.5px] font-semibold pointer-events-none z-10 flex items-center gap-1.5 shadow-lg">
          <ZoomIn className="h-3.5 w-3.5 text-indigo-400" />
          <span>Klik & seret untuk putar 360° • Scroll untuk zoom</span>
        </div>

      </div>

      {/* 3. BILAH DESKRIPSI MEDIS & RESPON FISIOLOGIS (KONTRAST TINGGI & JELAS) */}
      <div className="p-3 bg-slate-950/95 backdrop-blur-md border-t border-slate-800 text-left shrink-0 z-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-white">{currentModel.name}</span>
            <span className="text-[10px] font-semibold text-indigo-300 italic">({currentModel.latin})</span>
          </div>
          <span className="text-[9.5px] text-slate-400">
            Sumber Anatomi: <strong className="text-slate-300">{currentModel.source}</strong>
          </span>
        </div>

        <p className="text-[10.5px] text-slate-300 leading-relaxed mb-2">
          {currentModel.description}
        </p>

        {/* Respon Terhadap Nilai pH Larutan Praktikum */}
        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-[10px] text-slate-200 flex items-center gap-2">
          <Activity className="h-4 w-4 text-amber-400 shrink-0" />
          <span className="leading-snug">
            {currentModel.clinicalNote(
              pHCampuran,
              activeOrganTab === "gigi" ? gigiHealth : activeOrganTab === "lambung" ? lambungHealth : ginjalHealth
            )}
          </span>
        </div>
      </div>

    </div>
  );
}
