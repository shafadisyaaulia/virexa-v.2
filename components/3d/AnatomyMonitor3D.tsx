"use client";

import React, { useState, useEffect, useRef } from "react";
import * as THREE from "three";
import {
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  Info,
  HeartPulse,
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
    title: "Tubuh Kita (3 Organ)",
    emoji: "🧍",
    bagianTerkena: "Gigi, Lambung, dan Ginjal",
    isAffected: (pH) => pH < 5.5,
    statusAman: "Semua Organ Aman",
    statusTerkena: "Ada Organ Perlu Perhatian!",
    penjelasanAman:
      "Campuran makanan/minuman ini memiliki pH yang ramah bagi tubuh. Gigi, lambung, dan ginjal tetap bekerja dengan nyaman.",
    penjelasanTerkena: (pH) =>
      pH < 3.0
        ? `Larutan sangat asam (pH ${pH.toFixed(1)})! Gigi, lambung, dan ginjal bisa merasakan dampaknya jika dikonsumsi terlalu sering.`
        : pH < 3.5
          ? `Larutan cukup asam (pH ${pH.toFixed(1)})! Lapisan luar gigi dan dinding lambung perlu hati-hati jika sering mengonsumsinya.`
          : `Larutan bersifat asam (pH ${pH.toFixed(1)}). Bagian yang paling pertama terkena dampaknya adalah lapisan luar gigi (email).`,
    tipsSehat:
      "Klik tab Gigi, Lambung, atau Ginjal di atas untuk melihat tampilan 3D yang lebih dekat dan jelas!",
  },
  gigi: {
    id: "gigi",
    title: "Gigi",
    emoji: "🦷",
    bagianTerkena: "Lapisan Luar Gigi (Email)",
    isAffected: (pH, health) => pH < 5.5 || health < 80,
    statusAman: "Gigi Aman & Kuat",
    statusTerkena: "Lapisan Gigi Bisa Terkikis!",
    penjelasanAman:
      "Nilai pH larutan berada di atas 5,5 sehingga lapisan luar gigi tetap kuat, bersih, dan tidak mudah keropos.",
    penjelasanTerkena: (pH) =>
      `Nilai pH ${pH.toFixed(1)} berada di bawah batas aman gigi (5,5). Sifat asam dapat membuat lapisan luar gigi perlahan menipis dan terasa ngilu jika terlalu sering dikonsumsi.`,
    tipsSehat:
      "Tips: Setelah makan/minum yang asam, kumur dengan air putih dan tunggu 30 menit sebelum menyikat gigi.",
  },
  lambung: {
    id: "lambung",
    title: "Lambung",
    emoji: "🟠",
    bagianTerkena: "Dinding Dalam Lambung",
    isAffected: (pH, health) => pH < 3.5 || health < 80,
    statusAman: "Lambung Nyaman",
    statusTerkena: "Perut Bisa Terasa Perih!",
    penjelasanAman:
      "Keasaman larutan masih dalam batas wajar sehingga dinding lambung tetap terlindungi dan perut terasa nyaman.",
    penjelasanTerkena: (pH) =>
      `Nilai pH ${pH.toFixed(1)} sangat asam (di bawah 3,5). Jika terlalu sering masuk saat perut kosong, dinding dalam lambung bisa teriritasi dan perut terasa perih atau mulas.`,
    tipsSehat:
      "Tips: Jangan minum minuman sangat asam saat perut kosong, dan imbangi dengan makanan bergizi serta air putih.",
  },
  ginjal: {
    id: "ginjal",
    title: "Ginjal",
    emoji: "🫘",
    bagianTerkena: "Penyaring Cairan di Ginjal",
    isAffected: (pH, health) => pH < 3.0 || health < 80,
    statusAman: "Ginjal Bekerja Ringan",
    statusTerkena: "Ginjal Bekerja Lebih Keras!",
    penjelasanAman:
      "Ginjal dapat menyaring sisa makanan dan minuman dengan ringan untuk menjaga cairan tubuh tetap seimbang.",
    penjelasanTerkena: (pH) =>
      `Nilai pH ${pH.toFixed(1)} tergolong sangat asam (di bawah 3,0). Ginjal harus bekerja ekstra untuk menyaring kelebihan zat asam agar kondisi tubuh tetap seimbang.`,
    tipsSehat:
      "Tips: Perbanyak minum air putih setiap hari (minimal 6–8 gelas) supaya kerja ginjal tetap ringan dan sehat.",
  },
};

// Helper membangun 3D Gigi (ramah & halus)
function buildToothMesh(isAffected: boolean): THREE.Group {
  const group = new THREE.Group();

  const enamelColor = isAffected ? 0xfde68a : 0xffffff;
  const enamelEmissive = isAffected ? 0xd97706 : 0x38bdf8;
  const enamelMat = new THREE.MeshPhysicalMaterial({
    color: enamelColor,
    emissive: enamelEmissive,
    emissiveIntensity: isAffected ? 0.22 : 0.08,
    roughness: isAffected ? 0.45 : 0.15,
    metalness: 0.05,
    clearcoat: isAffected ? 0.2 : 0.9,
    clearcoatRoughness: 0.15,
  });

  // Mahkota gigi (rounded molar crown)
  const crownGeo = new THREE.SphereGeometry(0.95, 32, 24);
  crownGeo.scale(1.05, 0.88, 0.92);
  const crown = new THREE.Mesh(crownGeo, enamelMat);
  crown.position.y = 0.55;
  group.add(crown);

  // Tonjolan atas gigi (4 cusps) agar bentuk gigi langsung dikenali anak SMP
  const cuspOffsets = [
    [-0.36, 1.08, -0.26],
    [0.36, 1.08, -0.26],
    [-0.36, 1.08, 0.26],
    [0.36, 1.08, 0.26],
  ];
  cuspOffsets.forEach(([x, y, z]) => {
    const cusp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), enamelMat);
    cusp.position.set(x, y, z);
    group.add(cusp);
  });

  // Gusi merah muda lembut di sekeliling pangkal gigi
  const gumMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    roughness: 0.45,
    metalness: 0.05,
  });
  const gum = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.22, 16, 32), gumMat);
  gum.rotation.x = Math.PI / 2;
  gum.position.y = 0.02;
  group.add(gum);

  // Dua akar gigi (roots)
  const rootMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    roughness: 0.4,
  });
  [-0.34, 0.34].forEach((xPos) => {
    const root = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.15, 20), rootMat);
    root.rotation.x = Math.PI;
    root.position.set(xPos, -0.58, 0);
    group.add(root);
  });

  // Efek visual feedback nyata: Tetesan asam / cincin pelindung
  const fxGroup = new THREE.Group();
  fxGroup.name = "organ_fx";
  if (isAffected) {
    // Cincin peringatan merah-oranye di lapisan email
    const warnRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.22, 0.045, 16, 48),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 })
    );
    warnRing.rotation.x = Math.PI / 2;
    warnRing.position.y = 0.72;
    fxGroup.add(warnRing);

    // Partikel tetesan asam kuning-merah menyerang permukaan email
    const dropMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xf97316,
      emissiveIntensity: 0.6,
      roughness: 0.2,
    });
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), dropMat);
      drop.position.set(Math.cos(angle) * 1.18, 0.7 + (i % 2) * 0.4, Math.sin(angle) * 1.18);
      fxGroup.add(drop);
    }
  } else {
    // Cincin pelindung hijau-biru berkilau
    const safeRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.04, 16, 48),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.75 })
    );
    safeRing.rotation.x = Math.PI / 2;
    safeRing.position.y = 0.65;
    fxGroup.add(safeRing);
  }
  group.add(fxGroup);

  return group;
}

// Helper membangun 3D Lambung berbentuk huruf J (ramah & jelas)
function buildStomachMesh(isAffected: boolean): THREE.Group {
  const group = new THREE.Group();

  const baseColor = isAffected ? 0xf97316 : 0xf472b6;
  const emissiveColor = isAffected ? 0xdc2626 : 0xec4899;

  const stomachMat = new THREE.MeshPhysicalMaterial({
    color: baseColor,
    emissive: emissiveColor,
    emissiveIntensity: isAffected ? 0.35 : 0.1,
    roughness: 0.32,
    metalness: 0.05,
    clearcoat: 0.5,
  });

  // Kurva huruf J untuk lambung
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.35, 1.35, 0),   // kerongkongan atas
    new THREE.Vector3(-0.45, 0.75, 0.05), // bagian atas lambung
    new THREE.Vector3(-0.75, 0.05, 0.1),  // kantong besar (fundus/body)
    new THREE.Vector3(-0.2, -0.78, 0.08), // dasar lambung
    new THREE.Vector3(0.62, -0.58, 0),    // pilorus
    new THREE.Vector3(1.05, -0.15, -0.05),// saluran keluar
  ]);

  const tubeGeo = new THREE.TubeGeometry(curve, 48, 0.42, 24, false);
  const stomachTube = new THREE.Mesh(tubeGeo, stomachMat);
  group.add(stomachTube);

  // Kantong utama lambung agar terlihat penuh & natural
  const pouch = new THREE.Mesh(new THREE.SphereGeometry(0.68, 28, 24), stomachMat);
  pouch.scale.set(1.1, 1.15, 0.85);
  pouch.position.set(-0.48, 0.02, 0.08);
  group.add(pouch);

  // Efek visual feedback nyata: Gelembung asam naik & aura iritasi jika pH < 3.5
  const fxGroup = new THREE.Group();
  fxGroup.name = "organ_fx";
  if (isAffected) {
    const bubbleMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xef4444,
      emissiveIntensity: 0.7,
    });
    for (let i = 0; i < 9; i++) {
      const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.11 + (i % 3) * 0.03, 14, 14), bubbleMat);
      const angle = (i / 9) * Math.PI * 2;
      bubble.position.set(-0.35 + Math.cos(angle) * 0.85, -0.2 + (i % 4) * 0.35, Math.sin(angle) * 0.65);
      fxGroup.add(bubble);
    }
    const alertHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.3, 0.045, 16, 48),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.8 })
    );
    alertHalo.position.set(-0.15, 0.05, 0);
    fxGroup.add(alertHalo);
  } else {
    const calmHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.3, 0.038, 16, 48),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.65 })
    );
    calmHalo.position.set(-0.15, 0.05, 0);
    fxGroup.add(calmHalo);
  }
  group.add(fxGroup);

  return group;
}

// Helper membangun 3D Sepasang Ginjal berbentuk kacang (ramah & jelas)
function buildKidneysMesh(isAffected: boolean): THREE.Group {
  const group = new THREE.Group();

  const kidneyMat = new THREE.MeshPhysicalMaterial({
    color: isAffected ? 0xf59e0b : 0x8b5cf6,
    emissive: isAffected ? 0xd97706 : 0x6366f1,
    emissiveIntensity: isAffected ? 0.35 : 0.14,
    roughness: 0.3,
    clearcoat: 0.55,
  });

  const createBean = (side: -1 | 1) => {
    const bean = new THREE.Group();
    const topLobe = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 20), kidneyMat);
    topLobe.scale.set(0.85, 1.0, 0.68);
    topLobe.position.set(0.08 * side, 0.42, 0);
    bean.add(topLobe);

    const midLobe = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 20), kidneyMat);
    midLobe.scale.set(0.75, 1.05, 0.64);
    midLobe.position.set(0.22 * side, 0, 0);
    bean.add(midLobe);

    const botLobe = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 20), kidneyMat);
    botLobe.scale.set(0.85, 1.0, 0.68);
    botLobe.position.set(0.08 * side, -0.42, 0);
    bean.add(botLobe);

    bean.position.set(0.88 * side, 0.15, 0);
    return bean;
  };

  group.add(createBean(-1));
  group.add(createBean(1));

  // Pembuluh darah tengah (biru & merah lembut) + saluran ureter
  const veinMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35 });
  const arteryMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35 });
  const ureterMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.4 });

  const mainVein = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.0, 16), veinMat);
  mainVein.position.set(-0.14, 0, -0.05);
  group.add(mainVein);

  const mainArtery = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.0, 16), arteryMat);
  mainArtery.position.set(0.14, 0, -0.05);
  group.add(mainArtery);

  [-1, 1].forEach((side) => {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.72, 12), side === -1 ? veinMat : arteryMat);
    branch.rotation.z = Math.PI / 2;
    branch.position.set(0.46 * side, 0.15, 0);
    group.add(branch);

    const ureter = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.15, 12), ureterMat);
    ureter.position.set(0.58 * side, -0.58, 0.05);
    ureter.rotation.z = 0.22 * side;
    group.add(ureter);
  });

  // Efek visual feedback nyata
  const fxGroup = new THREE.Group();
  fxGroup.name = "organ_fx";
  const ringColor = isAffected ? 0xf59e0b : 0x38bdf8;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.52, 0.04, 16, 48),
    new THREE.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: 0.78 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.1;
  fxGroup.add(ring);

  // Tetesan air / ion yang disaring
  const dropletMat = new THREE.MeshStandardMaterial({
    color: isAffected ? 0xf97316 : 0x38bdf8,
    emissive: isAffected ? 0xf59e0b : 0x0ea5e9,
    emissiveIntensity: 0.5,
  });
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), dropletMat);
    drop.position.set(Math.cos(angle) * 1.48, -0.1 + Math.sin(angle * 2) * 0.25, Math.sin(angle) * 1.48);
    fxGroup.add(drop);
  }
  group.add(fxGroup);

  return group;
}

// Helper membangun Karakter Anak 3D Lucu ("Andi 3D") terinspirasi ilustrasi edukatif ramah SMP dengan jendela organ transparan
function buildFriendlyBodyWithOrgans(
  gigiAffected: boolean,
  lambungAffected: boolean,
  ginjalAffected: boolean
): THREE.Group {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: 0xfcd5b5,
    roughness: 0.42,
    metalness: 0.02,
    clearcoat: 0.12,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x6b3e26,
    roughness: 0.65,
  });

  // Jendela dada/perut transparan kaca lembut agar organ terlihat jelas & lucu
  const torsoGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffe4cc,
    transparent: true,
    opacity: 0.34,
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.75,
    depthWrite: false,
  });

  // ===== 1. KEPALA LUCU BERGAYA 3D PIXAR =====
  const headGroup = new THREE.Group();
  headGroup.name = "andi_head";
  headGroup.position.set(0, 1.38, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 28), skinMat);
  head.scale.set(1.04, 0.96, 0.96);
  headGroup.add(head);

  // Rambut coklat bervolume & poni lucu
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.645, 28, 24, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hairCap.position.set(0, 0.06, -0.02);
  headGroup.add(hairCap);

  // Jambul / poni depan lucu
  const bangs = [
    [-0.36, 0.36, 0.44, 0.18],
    [-0.14, 0.44, 0.48, 0.2],
    [0.12, 0.44, 0.48, 0.2],
    [0.36, 0.36, 0.43, 0.18],
    [0.0, 0.56, 0.24, 0.22],
  ];
  bangs.forEach(([x, y, z, r]) => {
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), hairMat);
    tuft.scale.set(1.1, 0.75, 0.9);
    tuft.position.set(x, y, z);
    headGroup.add(tuft);
  });

  // Telinga kiri & kanan
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), skinMat);
    ear.scale.set(0.7, 1.0, 0.6);
    ear.position.set(0.62 * side, -0.02, 0);
    headGroup.add(ear);
  });

  // Mata besar ekspresif + kilau putih (bisa berkedip!)
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x3b1f14, roughness: 0.1 });
  const eyesGroup = new THREE.Group();
  eyesGroup.name = "andi_eyes";
  [-0.22, 0.22].forEach((x) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(x, 0.06, 0.53);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 16), eyeWhiteMat);
    sclera.scale.set(1, 1.05, 0.6);
    eyeGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.092, 18, 16), irisMat);
    iris.scale.set(1, 1.05, 0.6);
    iris.position.set(0, 0, 0.045);
    eyeGroup.add(iris);

    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), eyeWhiteMat);
    sparkle.position.set(0.035, 0.038, 0.095);
    eyeGroup.add(sparkle);

    eyesGroup.add(eyeGroup);
  });
  headGroup.add(eyesGroup);

  // Alis lucu
  [-0.22, 0.22].forEach((x) => {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.12, 8, 12), hairMat);
    brow.rotation.z = Math.PI / 2 + (x < 0 ? 0.1 : -0.1);
    brow.position.set(x, 0.23, 0.54);
    headGroup.add(brow);
  });

  // Pipi merona lembut
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.45 });
  [-0.36, 0.36].forEach((x) => {
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), blushMat);
    blush.scale.set(1.2, 0.7, 0.35);
    blush.position.set(x, -0.1, 0.5);
    headGroup.add(blush);
  });

  // Hidung mungil
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 12), skinMat);
  nose.position.set(0, -0.05, 0.61);
  headGroup.add(nose);

  // Mulut tersenyum + GIGI 3D TERLIHAT (menyala/berdenyut jika pH < 5.5!)
  const mouthBg = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0x991b1b })
  );
  mouthBg.scale.set(1.25, 0.62, 0.35);
  mouthBg.position.set(0, -0.24, 0.53);
  headGroup.add(mouthBg);

  // Barisan gigi putih (berubah kuning-oranye + aura jika pH < 5.5)
  const teethMat = new THREE.MeshStandardMaterial({
    color: gigiAffected ? 0xfde047 : 0xffffff,
    emissive: gigiAffected ? 0xf97316 : 0x38bdf8,
    emissiveIntensity: gigiAffected ? 0.65 : 0.15,
    roughness: 0.2,
  });
  const teethArc = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.065, 0.07), teethMat);
  teethArc.position.set(0, -0.21, 0.565);
  headGroup.add(teethArc);

  if (gigiAffected) {
    const teethAlertRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.025, 12, 32),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.9 })
    );
    teethAlertRing.name = "organ_fx";
    teethAlertRing.position.set(0, -0.22, 0.6);
    headGroup.add(teethAlertRing);
  }

  root.add(headGroup);

  // ===== 2. LEHER, BADAN, TANGAN & KAKI LUCU =====
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.26, 20), skinMat);
  neck.position.set(0, 0.76, 0);
  root.add(neck);

  // Trakea biru lembut di leher (mirip ilustrasi!)
  const trachea = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.34, 14),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })
  );
  trachea.position.set(0, 0.68, 0.05);
  root.add(trachea);

  // Torso kaca transparan hangat
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.56, 0.92, 16, 28), torsoGlassMat);
  torso.scale.set(1.06, 1.0, 0.68);
  torso.position.set(0, -0.08, 0);
  root.add(torso);

  // Lengan kiri & kanan dengan tangan bulat ramah
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.72, 12, 18), skinMat);
    arm.position.set(0.76 * side, -0.02, 0);
    arm.rotation.z = 0.24 * side;
    root.add(arm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), skinMat);
    hand.position.set(0.89 * side, -0.45, 0.02);
    root.add(hand);
  });

  // Kaki kiri & kanan lucu
  [-0.26, 0.26].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.65, 12, 18), skinMat);
    leg.position.set(x, -1.12, 0);
    root.add(leg);

    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), skinMat);
    foot.scale.set(0.95, 0.6, 1.35);
    foot.position.set(x, -1.52, 0.08);
    root.add(foot);
  });

  // ===== 3. ORGAN-ORGAN LUCU DI DALAM TUBUH ANDI =====
  // a) Paru-paru pink lembut (konteks visual ramah seperti ilustrasi)
  const lungMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.45, transparent: true, opacity: 0.72 });
  [-0.24, 0.24].forEach((x) => {
    const lung = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 16), lungMat);
    lung.scale.set(0.82, 1.25, 0.65);
    lung.position.set(x, 0.34, 0.02);
    root.add(lung);
  });

  // b) Jantung merah mungil (berdetak pelan)
  const heart = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 18, 16),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
  );
  heart.name = "andi_heart";
  heart.scale.set(0.95, 1.1, 0.8);
  heart.position.set(0.05, 0.28, 0.14);
  root.add(heart);

  // c) Hati coklat kemerahan lembut (sisi kanan tubuh Andi)
  const liver = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 18, 16),
    new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.45, transparent: true, opacity: 0.78 })
  );
  liver.scale.set(1.25, 0.72, 0.7);
  liver.position.set(-0.2, 0.02, 0.1);
  root.add(liver);

  // d) TARGET UTAMA 1: LAMBUNG 3D (menyala oranye-merah + gelembung jika pH < 3.5!)
  const miniStomach = buildStomachMesh(lambungAffected);
  miniStomach.scale.setScalar(0.24);
  miniStomach.position.set(0.2, -0.02, 0.14);
  root.add(miniStomach);

  // e) Usus pink lembut di bawah lambung
  const intestine = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.14, 0.048, 36, 10, 2, 3),
    new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.5, transparent: true, opacity: 0.75 })
  );
  intestine.position.set(0, -0.38, 0.12);
  root.add(intestine);

  // f) TARGET UTAMA 2: SEPASANG GINJAL 3D di pinggang kiri-kanan (menyala jika pH < 3.0!)
  const miniKidneys = buildKidneysMesh(ginjalAffected);
  miniKidneys.scale.setScalar(0.26);
  miniKidneys.position.set(0, -0.34, -0.04);
  root.add(miniKidneys);

  // Alas pedestal bulat cerah
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.08, 1.18, 0.09, 40),
    new THREE.MeshStandardMaterial({
      color: 0x818cf8,
      emissive: 0x4f46e5,
      emissiveIntensity: 0.22,
      transparent: true,
      opacity: 0.45,
    })
  );
  pedestal.position.y = -1.64;
  root.add(pedestal);

  return root;
}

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

  // Otomatis fokus ke organ yang paling terkena dampak atau semua organ jika aman
  const [activeTab, setActiveTab] = useState<OrganTab>(
    lambungAffected ? "lambung" : gigiAffected ? "gigi" : "all"
  );

  const mountRef = useRef<HTMLDivElement>(null);
  const rotationRef = useRef<{ x: number; y: number; zoom: number }>({
    x: 0.08,
    y: 0,
    zoom: 4.5,
  });
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleTabChange = (tab: OrganTab) => {
    setActiveTab(tab);
    rotationRef.current = { x: 0.08, y: 0, zoom: tab === "all" ? 4.8 : 3.9 };
    if (onSelectOrgan) {
      onSelectOrgan(tab === "all" ? "none" : tab);
    }
  };

  const resetCamera = () => {
    rotationRef.current = { x: 0.08, y: 0, zoom: activeTab === "all" ? 4.8 : 3.9 };
  };

  // Render 3D WebGL (Three.js) yang cerah, ringan, halus, dan responsif
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 300;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, rotationRef.current.zoom);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Pencahayaan studio cerah & bersahabat
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xc7d2fe, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(4, 6, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.8);
    fillLight.position.set(-5, 2, -4);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x34d399, 0.7, 12);
    rimLight.position.set(0, -3, 3);
    scene.add(rimLight);

    // Bangun model 3D sesuai tab aktif
    let modelGroup: THREE.Group;
    if (activeTab === "gigi") {
      modelGroup = buildToothMesh(gigiAffected);
      modelGroup.scale.setScalar(1.05);
    } else if (activeTab === "lambung") {
      modelGroup = buildStomachMesh(lambungAffected);
      modelGroup.scale.setScalar(1.02);
    } else if (activeTab === "ginjal") {
      modelGroup = buildKidneysMesh(ginjalAffected);
      modelGroup.scale.setScalar(0.95);
    } else {
      modelGroup = buildFriendlyBodyWithOrgans(gigiAffected, lambungAffected, ginjalAffected);
    }
    scene.add(modelGroup);

    // Event interaksi putar 360° & zoom
    const domEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      rotationRef.current.y += dx * 0.01;
      rotationRef.current.x = Math.max(-0.7, Math.min(0.7, rotationRef.current.x + dy * 0.008));
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      rotationRef.current.zoom = Math.max(2.6, Math.min(6.5, rotationRef.current.zoom + e.deltaY * 0.003));
    };

    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("wheel", onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 300;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Loop animasi lembut (bernapas & efek partikel nyata)
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDraggingRef.current) {
        rotationRef.current.y += 0.0055; // rotasi pelan otomatis
      }

      modelGroup.rotation.y = rotationRef.current.y;
      modelGroup.rotation.x = rotationRef.current.x;
      modelGroup.position.y = Math.sin(t * 2) * 0.06;

      // Animasi denyut efek visual + kedipan mata & detak jantung halus Andi 3D
      const blinkCycle = t % 4.2;
      const eyeScaleY = blinkCycle > 4.02 ? 0.12 : 1.0;

      modelGroup.traverse((child) => {
        if (child.name === "organ_fx") {
          child.rotation.y = -t * 1.4;
          const pulse = 1 + Math.sin(t * 4.5) * 0.06;
          child.scale.setScalar(pulse);
        } else if (child.name === "andi_eyes") {
          child.scale.y = eyeScaleY;
        } else if (child.name === "andi_heart") {
          const beat = 1 + Math.sin(t * 6.5) * 0.08;
          child.scale.set(0.95 * beat, 1.1 * beat, 0.8 * beat);
        } else if (child.name === "andi_head") {
          child.rotation.z = Math.sin(t * 1.6) * 0.045;
        }
      });

      camera.position.z += (rotationRef.current.zoom - camera.position.z) * 0.12;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [activeTab, gigiAffected, lambungAffected, ginjalAffected]);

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

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-b from-sky-50 via-indigo-50/70 to-white rounded-2xl overflow-hidden border border-indigo-200 shadow-lg relative">
      {/* 1. TAB PILIHAN ORGAN 3D (CERAH & RAMAH ANAK SMP) */}
      <div className="px-3 py-2 bg-white/95 backdrop-blur-md border-b border-indigo-100 flex flex-wrap items-center justify-between gap-2 shrink-0 z-10">
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {(
            [
              { id: "all", label: "Tubuh Kita", emoji: "🧍", alert: gigiAffected || lambungAffected || ginjalAffected },
              { id: "gigi", label: "Gigi", emoji: "🦷", alert: gigiAffected },
              { id: "lambung", label: "Lambung", emoji: "🟠", alert: lambungAffected },
              { id: "ginjal", label: "Ginjal", emoji: "🫘", alert: ginjalAffected },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all select-none ${activeTab === tab.id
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

        <button
          type="button"
          onClick={resetCamera}
          className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-100 text-slate-700 rounded-lg text-[10px] font-bold flex items-center gap-1 border border-slate-200 transition-colors"
          title="Kembalikan posisi kamera 3D"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset Posisi</span>
        </button>
      </div>

      {/* 2. VIEWPORT 3D INTERAKTIF THREE.JS (CERAH, HALUS, TIDAK SERAM) */}
      <div className="flex-1 w-full relative bg-[radial-gradient(circle_at_50%_40%,#ffffff_0%,#e0e7ff_55%,#c7d2fe_100%)] overflow-hidden min-h-[240px]">
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Badge Status Nyata di Pojok Kiri Atas */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 pointer-events-none">
          <div
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black shadow-md flex items-center gap-1.5 border ${currentAffected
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
            Bagian diamati: <span className="text-indigo-700">{currentInfo.bagianTerkena}</span>
          </div>
        </div>

        {/* Badge Ringkasan Cepat 3 Organ saat di Tab "Tubuh Kita" */}
        {activeTab === "all" && (
          <div className="absolute top-3 right-3 z-10 hidden sm:flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => handleTabChange("gigi")}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border shadow-sm flex items-center gap-1.5 transition-transform hover:scale-105 ${gigiAffected
                ? "bg-rose-50 text-rose-700 border-rose-300"
                : "bg-emerald-50 text-emerald-700 border-emerald-300"
                }`}
            >
              <span>🦷 Gigi:</span>
              <span>{gigiAffected ? "Hati-hati!" : "Aman"}</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("lambung")}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border shadow-sm flex items-center gap-1.5 transition-transform hover:scale-105 ${lambungAffected
                ? "bg-rose-50 text-rose-700 border-rose-300"
                : "bg-emerald-50 text-emerald-700 border-emerald-300"
                }`}
            >
              <span>🟠 Lambung:</span>
              <span>{lambungAffected ? "Perih!" : "Aman"}</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("ginjal")}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border shadow-sm flex items-center gap-1.5 transition-transform hover:scale-105 ${ginjalAffected
                ? "bg-amber-50 text-amber-800 border-amber-300"
                : "bg-emerald-50 text-emerald-700 border-emerald-300"
                }`}
            >
              <span>🫘 Ginjal:</span>
              <span>{ginjalAffected ? "Kerja Ekstra" : "Aman"}</span>
            </button>
          </div>
        )}

        {/* Petunjuk Putar 3D di Pojok Kanan Bawah */}
        <div className="absolute bottom-2.5 right-3 bg-white/85 backdrop-blur-md px-3 py-1 rounded-full border border-indigo-200 text-indigo-800 text-[10px] font-bold pointer-events-none shadow-sm flex items-center gap-1">
          <Sparkles className="h-3 w-3 text-indigo-500" />
          <span>Geser untuk putar 3D 360° • Scroll untuk perbesar</span>
        </div>
      </div>

      {/* 3. PANEL PENJELASAN BAHASA SMP (LANGSUNG DIPAHAMI, TANPA ISTILAH KEDOKTERAN RUMIT) */}
      <div className="p-3 bg-white border-t border-indigo-100 text-left shrink-0 z-10 space-y-2">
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
          className={`p-2.5 rounded-xl border text-[11px] leading-relaxed font-medium ${currentAffected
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
