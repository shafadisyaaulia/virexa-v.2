"use client";

import React from "react";

interface ReagentBottle2DProps {
  warnaHex: string;
  emoji: string;
  jenisZat: "Asam" | "Basa" | "Netral";
}

/**
 * Ilustrasi 2D botol/gelas lab berwarna cerah dengan cairan di dalamnya
 * + ikon bahan agar siswa SMP langsung mengenali sampel secara visual.
 */
export default function ReagentBottle2D({
  warnaHex,
  emoji,
  jenisZat,
}: ReagentBottle2DProps) {
  const capColor =
    jenisZat === "Asam"
      ? "#F43F5E"
      : jenisZat === "Basa"
      ? "#4F46E5"
      : "#10B981";

  return (
    <div className="relative w-10 h-11 flex items-center justify-center shrink-0">
      <svg
        viewBox="0 0 44 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-10 h-11 drop-shadow-sm"
      >
        {/* Tutup / leher botol 2D */}
        <rect x="15" y="2" width="14" height="5" rx="2.5" fill={capColor} />
        <rect
          x="17"
          y="7"
          width="10"
          height="5"
          fill="#E2E8F0"
          stroke="#94A3B8"
          strokeWidth="1.2"
        />
        {/* Badan labu / botol kaca 2D */}
        <path
          d="M16 12 H28 L36 27 C38 31 38 38 34 42 C31 45 13 45 10 42 C6 38 6 31 8 27 Z"
          fill="#FFFFFF"
          stroke="#94A3B8"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Cairan berwarna sesuai bahan */}
        <path
          d="M11.2 26.5 H32.8 L35.2 31.5 C36.6 34.8 36 39.2 33 41.4 C30.5 43.2 13.5 43.2 11 41.4 C8 39.2 7.4 34.8 8.8 31.5 Z"
          fill={warnaHex}
          fillOpacity="0.92"
        />
        {/* Permukaan atas cairan */}
        <ellipse
          cx="22"
          cy="26.5"
          rx="10.8"
          ry="2.2"
          fill="#FFFFFF"
          fillOpacity="0.45"
        />
        {/* Kilau kaca 2D */}
        <path
          d="M14.5 18 L11.5 28"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
        {/* Gelembung mini */}
        <circle cx="17" cy="36" r="1.4" fill="#FFFFFF" fillOpacity="0.7" />
        <circle cx="27" cy="33" r="1.1" fill="#FFFFFF" fillOpacity="0.65" />
      </svg>

      {/* Badge ikon bahan makanan/minuman di pojok kanan bawah botol */}
      <span className="absolute -bottom-0.5 -right-1 text-base leading-none drop-shadow-sm">
        {emoji}
      </span>
    </div>
  );
}
