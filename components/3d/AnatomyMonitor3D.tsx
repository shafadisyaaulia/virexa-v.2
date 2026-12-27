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

// Helper membangun Siluet Tubuh Hologram Ramah (NON-SERAM, seperti karakter sains 3D) dengan 3 organ di dalamnya
function buildFriendlyBodyWithOrgans(
  gigiAffected: boolean,
  lambungAffected: boolean,
  ginjalAffected: boolean
): THREE.Group {
  const root = new THREE.Group();

  // Material hologram kaca biru-mint lembut (sama sekali tidak seram!)
  const bodyGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x60a5fa,
    emissive: 0x2563eb,
    emissiveIntensity: 0.08,
    transparent: true,
    opacity: 0.24,
    roughness: 0.15,
    metalness: 0.05,
    clearcoat: 0.8,
    depthWrite: false,
  });

  // Kepala bulat ramah
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 28, 24), bodyGlassMat);
  head.position.set(0, 1.55, 0);
  root.add(head);

  // Leher
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.35, 20), bodyGlassMat);
  neck.position.set(0, 1.02, 0);
  root.add(neck);

  // Badan atas (rounded capsule torso)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.76, 1.35, 16, 28), bodyGlassMat);
  torso.scale.set(1.08, 1, 0.68);
  torso.position.set(0, -0.08, 0);
  root.add(torso);

  // Lengan kiri & kanan lembut
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.15, 12, 18), bodyGlassMat);
    arm.position.set(1.02 * side, -0.05, 0);
    arm.rotation.z = 0.12 * side;
    root.add(arm);
  });

  // 1. Organ Gigi di area mulut
  const miniTooth = buildToothMesh(gigiAffected);
  miniTooth.scale.setScalar(0.24);
  miniTooth.position.set(0, 1.32, 0.28);
  root.add(miniTooth);

  // 2. Organ Lambung di perut kiri atas
  const miniStomach = buildStomachMesh(lambungAffected);
  miniStomach.scale.setScalar(0.32);
  miniStomach.position.set(0.18, 0.18, 0.15);
  root.add(miniStomach);

  // 3. Organ Ginjal di area pinggang
  const miniKidneys = buildKidneysMesh(ginjalAffected);
  miniKidneys.scale.setScalar(0.28);
  miniKidneys.position.set(0, -0.52, -0.05);
  root.add(miniKidneys);

  // Alas pedestal hologram sains
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 1.48, 0.1, 40),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.55,
    })
  );
  pedestal.position.y = -1.52;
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

      // Animasi denyut efek visual pada organ yang terkena dampak
      modelGroup.traverse((child) => {
        if (child.name === "organ_fx") {
          child.rotation.y = -t * 1.4;
          const pulse = 1 + Math.sin(t * 4.5) * 0.06;
          child.scale.setScalar(pulse);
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
            Bagian diamati: <span className="text-indigo-700">{currentInfo.bagianTerkena}</span>
          </div>
        </div>

        {/* Badge Ringkasan Cepat 3 Organ saat di Tab "Tubuh Kita" */}
        {activeTab === "all" && (
          <div className="absolute top-3 right-3 z-10 hidden sm:flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => handleTabChange("gigi")}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border shadow-sm flex items-center gap-1.5 transition-transform hover:scale-105 ${
                gigiAffected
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
              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border shadow-sm flex items-center gap-1.5 transition-transform hover:scale-105 ${
                lambungAffected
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
              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border shadow-sm flex items-center gap-1.5 transition-transform hover:scale-105 ${
                ginjalAffected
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
