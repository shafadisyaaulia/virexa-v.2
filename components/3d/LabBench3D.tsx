"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RotateCcw, Sparkles, Eye, Info, Volume2, Beaker } from "lucide-react";

export interface LabBench3DProps {
  bahanList: string[];
  warnaCampuranHex: string;
  isPouring?: boolean;
  pouringReagent?: { nama: string; warnaHex: string } | null;
  tahapEksperimen: "scan" | "dicelup" | "prediksi_selesai" | "presisi";
  kertasDiturunkan: boolean;
  warnaLakmusMerah: string;
  warnaLakmusBiru: string;
  isStirring?: boolean;
  pHCampuran: number;
  onStirringComplete?: () => void;
  onPouringComplete?: () => void;
  onReset?: () => void;
}

export default function LabBench3D({
  bahanList,
  warnaCampuranHex,
  isPouring = false,
  pouringReagent = null,
  tahapEksperimen,
  kertasDiturunkan,
  warnaLakmusMerah,
  warnaLakmusBiru,
  isStirring = false,
  pHCampuran,
  onStirringComplete,
  onPouringComplete,
  onReset,
}: LabBench3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webGLSupported, setWebGLSupported] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  // Three.js internal references
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Dynamic mesh references
  const liquidMeshRef = useRef<THREE.Mesh | null>(null);
  const meniscusMeshRef = useRef<THREE.Mesh | null>(null);
  const bubblesGroupRef = useRef<THREE.Group | null>(null);
  const litmusRedStripRef = useRef<THREE.Mesh | null>(null);
  const litmusBlueStripRef = useRef<THREE.Mesh | null>(null);
  const litmusGroupRef = useRef<THREE.Group | null>(null);
  const stirringRodRef = useRef<THREE.Mesh | null>(null);
  const pouringFlaskGroupRef = useRef<THREE.Group | null>(null);
  const pourStreamMeshRef = useRef<THREE.Mesh | null>(null);
  const vortexMeshRef = useRef<THREE.Mesh | null>(null);

  // Target values for smooth animation
  const targetLiquidHeightRef = useRef<number>(0);
  const currentLiquidHeightRef = useRef<number>(0);
  const targetColorRef = useRef<THREE.Color>(new THREE.Color(warnaCampuranHex));
  const currentColorRef = useRef<THREE.Color>(new THREE.Color(warnaCampuranHex));
  const targetLitmusYRef = useRef<number>(2.5); // 2.5: up, 0.4: dipped into fluid
  const currentLitmusYRef = useRef<number>(2.5);

  // Pouring animation state
  const pouringProgressRef = useRef<number>(0);
  const isPouringActiveRef = useRef<boolean>(false);

  // Stirring animation state
  const stirringAngleRef = useRef<number>(0);
  const isStirringActiveRef = useRef<boolean>(false);

  // Calculate target liquid height based on number of reagents (0, 1, 2, 3)
  useEffect(() => {
    const maxFluidHeight = 2.4; // Max height inside tube
    const count = Math.min(3, bahanList.length);
    if (count === 0) {
      targetLiquidHeightRef.current = 0;
    } else if (count === 1) {
      targetLiquidHeightRef.current = 0.8;
    } else if (count === 2) {
      targetLiquidHeightRef.current = 1.6;
    } else {
      targetLiquidHeightRef.current = maxFluidHeight;
    }
  }, [bahanList.length]);

  // Update target liquid color
  useEffect(() => {
    targetColorRef.current.set(warnaCampuranHex);
  }, [warnaCampuranHex]);

  // Update litmus dip position
  useEffect(() => {
    if (kertasDiturunkan || tahapEksperimen === "dicelup") {
      targetLitmusYRef.current = 0.6; // Dip into fluid
    } else if (tahapEksperimen === "prediksi_selesai" || tahapEksperimen === "presisi") {
      targetLitmusYRef.current = 1.6; // Lifted up showing result
    } else {
      targetLitmusYRef.current = 2.6; // Stored up
    }
  }, [kertasDiturunkan, tahapEksperimen]);

  // Handle pouring trigger
  useEffect(() => {
    if (isPouring) {
      isPouringActiveRef.current = true;
      pouringProgressRef.current = 0;
    }
  }, [isPouring]);

  // Handle stirring trigger
  useEffect(() => {
    if (isStirring) {
      isStirringActiveRef.current = true;
      stirringAngleRef.current = 0;
    }
  }, [isStirring]);

  // Reset Camera View
  const handleResetCamera = useCallback(() => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(0, 1.8, 4.8);
    controlsRef.current.target.set(0, 0.9, 0);
    controlsRef.current.update();
  }, []);

  // Initialize Three.js Scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Check WebGL availability
    try {
      const testCanvas = document.createElement("canvas");
      const gl = testCanvas.getContext("webgl") || testCanvas.getContext("experimental-webgl");
      if (!gl) {
        setWebGLSupported(false);
        return;
      }
    } catch (e) {
      setWebGLSupported(false);
      return;
    }

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 240;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Subtle dark-laboratory gradient background
    scene.background = new THREE.Color("#0c1322");
    scene.fog = new THREE.FogExp2(0x0c1322, 0.08);

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 1.8, 4.8);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    rendererRef.current = renderer;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // 4. OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 2.5;
    controls.maxDistance = 7.0;
    controls.maxPolarAngle = Math.PI / 2 + 0.05; // Don't go below table
    controls.minPolarAngle = Math.PI / 6;
    controls.target.set(0, 0.9, 0);
    controlsRef.current = controls;

    // 5. Lighting Setup (Cinematic Studio Lab)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.8);
    keyLight.position.set(3, 5, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 15;
    keyLight.shadow.bias = -0.001;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x818cf8, 1.2);
    rimLight.position.set(-3, 3, -3);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0x38bdf8, 1.0, 6);
    fillLight.position.set(0, 1.5, 2);
    scene.add(fillLight);

    // 6. Laboratory Environment & Countertop
    const tableGeo = new THREE.CylinderGeometry(3.5, 3.5, 0.2, 48);
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0x141e33,
      roughness: 0.35,
      metalness: 0.2,
    });
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.position.y = -0.1;
    tableMesh.receiveShadow = true;
    scene.add(tableMesh);

    // Grid guide ring on the table surface
    const gridHelper = new THREE.PolarGridHelper(3.2, 16, 0x38bdf8, 0x1e293b);
    gridHelper.position.y = 0.005;
    scene.add(gridHelper);

    // 7. Test Tube Stand / Rack
    const standGroup = new THREE.Group();

    // Base plate
    const baseGeo = new THREE.BoxGeometry(2.0, 0.12, 1.0);
    const acrylicMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      metalness: 0.1,
      roughness: 0.2,
      transmission: 0.4,
      transparent: true,
      opacity: 0.85,
    });
    const baseMesh = new THREE.Mesh(baseGeo, acrylicMat);
    baseMesh.position.y = 0.06;
    baseMesh.receiveShadow = true;
    standGroup.add(baseMesh);

    // Vertical metal rods
    const rodGeo = new THREE.CylinderGeometry(0.035, 0.035, 2.0, 16);
    const rodMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.9,
      roughness: 0.15,
    });
    const leftRod = new THREE.Mesh(rodGeo, rodMat);
    leftRod.position.set(-0.8, 1.0, 0);
    standGroup.add(leftRod);

    const rightRod = new THREE.Mesh(rodGeo, rodMat);
    rightRod.position.set(0.8, 1.0, 0);
    standGroup.add(rightRod);

    // Upper support ring holding the test tube
    const ringGeo = new THREE.TorusGeometry(0.38, 0.04, 16, 32);
    const ringMesh = new THREE.Mesh(ringGeo, rodMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.set(0, 1.6, 0);
    standGroup.add(ringMesh);

    // Bottom support socket
    const socketGeo = new THREE.CylinderGeometry(0.42, 0.36, 0.15, 32);
    const socketMesh = new THREE.Mesh(socketGeo, acrylicMat);
    socketMesh.position.set(0, 0.15, 0);
    standGroup.add(socketMesh);

    scene.add(standGroup);

    // 8. Test Tube (Realistic Glass Geometry)
    const tubeGroup = new THREE.Group();
    tubeGroup.position.set(0, 0.2, 0); // Sits on socket

    const tubeRadius = 0.32;
    const tubeHeight = 2.4;

    // Glass cylinder body
    const glassBodyGeo = new THREE.CylinderGeometry(tubeRadius, tubeRadius, tubeHeight, 48, 1, true);
    // Glass bottom hemisphere
    const glassHemisphereGeo = new THREE.SphereGeometry(tubeRadius, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    glassHemisphereGeo.scale(1, -1, 1); // Flip inward/outward
    // Glass upper lip/rim
    const glassRimGeo = new THREE.TorusGeometry(tubeRadius + 0.02, 0.025, 16, 32);
    glassRimGeo.rotateX(Math.PI / 2);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.92,
      opacity: 1.0,
      transparent: true,
      roughness: 0.08,
      ior: 1.52,
      thickness: 0.25,
      specularIntensity: 1.0,
      specularColor: 0xffffff,
      envMapIntensity: 1.2,
    });

    const glassBody = new THREE.Mesh(glassBodyGeo, glassMat);
    glassBody.position.y = tubeHeight / 2;
    glassBody.castShadow = true;
    tubeGroup.add(glassBody);

    const glassBottom = new THREE.Mesh(glassHemisphereGeo, glassMat);
    glassBottom.position.y = 0;
    tubeGroup.add(glassBottom);

    const glassRim = new THREE.Mesh(glassRimGeo, glassMat);
    glassRim.position.y = tubeHeight;
    tubeGroup.add(glassRim);

    // Measurement scale marks on tube (graduated markings)
    for (let m = 1; m <= 3; m++) {
      const markGeo = new THREE.RingGeometry(tubeRadius + 0.005, tubeRadius + 0.015, 32, 1, 0, Math.PI * 0.7);
      markGeo.rotateX(Math.PI / 2);
      const markMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd, side: THREE.DoubleSide });
      const markMesh = new THREE.Mesh(markGeo, markMat);
      markMesh.position.y = m * 0.7;
      tubeGroup.add(markMesh);
    }

    // 9. Chemical Liquid Column (Animatable Height & Color)
    const fluidRadius = tubeRadius * 0.94;
    const maxLiquidHeight = tubeHeight;

    const liquidGeo = new THREE.CylinderGeometry(fluidRadius, fluidRadius, 1, 36);
    // Pivot at bottom so scaling Y scales from bottom up
    liquidGeo.translate(0, 0.5, 0);

    const liquidMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(warnaCampuranHex),
      transmission: 0.35,
      roughness: 0.15,
      transparent: true,
      opacity: 0.92,
      metalness: 0.05,
      ior: 1.33,
    });

    const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
    liquidMesh.position.y = 0.02;
    liquidMesh.scale.set(1, 0.001, 1); // Start empty
    tubeGroup.add(liquidMesh);
    liquidMeshRef.current = liquidMesh;

    // Meniscus top cap disk
    const meniscusGeo = new THREE.CircleGeometry(fluidRadius, 36);
    meniscusGeo.rotateX(-Math.PI / 2);
    const meniscusMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(warnaCampuranHex),
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.95,
    });
    const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
    meniscusMesh.position.y = 0;
    meniscusMesh.visible = false;
    tubeGroup.add(meniscusMesh);
    meniscusMeshRef.current = meniscusMesh;

    // Liquid surface vortex (swirl ring for stirring animation)
    const vortexGeo = new THREE.RingGeometry(0.04, fluidRadius * 0.9, 32);
    vortexGeo.rotateX(-Math.PI / 2);
    const vortexMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
    });
    const vortexMesh = new THREE.Mesh(vortexGeo, vortexMat);
    vortexMesh.visible = false;
    tubeGroup.add(vortexMesh);
    vortexMeshRef.current = vortexMesh;

    // 10. Micro-bubble Particle Group
    const bubblesGroup = new THREE.Group();
    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.8,
      roughness: 0.1,
      transparent: true,
      opacity: 0.6,
    });

    const bubbleMeshes: { mesh: THREE.Mesh; speed: number; phase: number; radius: number }[] = [];
    for (let b = 0; b < 16; b++) {
      const bRadius = 0.015 + Math.random() * 0.02;
      const bGeo = new THREE.SphereGeometry(bRadius, 8, 8);
      const bMesh = new THREE.Mesh(bGeo, bubbleMat);
      const bX = (Math.random() - 0.5) * (fluidRadius * 1.4);
      const bZ = (Math.random() - 0.5) * (fluidRadius * 1.4);
      bMesh.position.set(bX, Math.random() * 2, bZ);
      bubblesGroup.add(bMesh);
      bubbleMeshes.push({
        mesh: bMesh,
        speed: 0.008 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        radius: Math.hypot(bX, bZ),
      });
    }
    tubeGroup.add(bubblesGroup);
    bubblesGroupRef.current = bubblesGroup;

    scene.add(tubeGroup);

    // 11. 3D Litmus Paper Strips Group (Red on left, Blue on right)
    const litmusGroup = new THREE.Group();
    litmusGroup.position.set(0, targetLitmusYRef.current, 0);

    const stripWidth = 0.12;
    const stripHeight = 1.1;
    const stripThickness = 0.012;

    // Clamp/Handle bar holding both strips
    const clampGeo = new THREE.BoxGeometry(0.38, 0.05, 0.06);
    const clampMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.2 });
    const clampMesh = new THREE.Mesh(clampGeo, clampMat);
    clampMesh.position.set(0, stripHeight / 2 + 0.02, 0);
    litmusGroup.add(clampMesh);

    // Red strip
    const stripGeo = new THREE.BoxGeometry(stripWidth, stripHeight, stripThickness);
    const redMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(warnaLakmusMerah),
      roughness: 0.85,
      metalness: 0.0,
    });
    const redStrip = new THREE.Mesh(stripGeo, redMat);
    redStrip.position.set(-0.11, 0, 0);
    redStrip.castShadow = true;
    litmusGroup.add(redStrip);
    litmusRedStripRef.current = redStrip;

    // Blue strip
    const blueMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(warnaLakmusBiru),
      roughness: 0.85,
      metalness: 0.0,
    });
    const blueStrip = new THREE.Mesh(stripGeo, blueMat);
    blueStrip.position.set(0.11, 0, 0);
    blueStrip.castShadow = true;
    litmusGroup.add(blueStrip);
    litmusBlueStripRef.current = blueStrip;

    scene.add(litmusGroup);
    litmusGroupRef.current = litmusGroup;

    // 12. Glass Stirring Rod
    const rodGlassGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.8, 24);
    const rodGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.95,
      roughness: 0.05,
      transparent: true,
      opacity: 0.9,
      ior: 1.5,
    });
    const stirringRod = new THREE.Mesh(rodGlassGeo, rodGlassMat);
    stirringRod.position.set(0, 3.8, 0);
    stirringRod.visible = false;
    scene.add(stirringRod);
    stirringRodRef.current = stirringRod;

    // 13. Pouring Reagent Flask & Stream
    const pouringGroup = new THREE.Group();
    pouringGroup.position.set(1.4, 3.2, 0);
    pouringGroup.visible = false;

    // Erlenmeyer Flask 3D
    const flaskGeo = new THREE.ConeGeometry(0.4, 0.7, 32);
    flaskGeo.rotateX(Math.PI);
    const flaskMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.9,
      roughness: 0.1,
      transparent: true,
      opacity: 0.85,
    });
    const flaskMesh = new THREE.Mesh(flaskGeo, flaskMat);
    pouringGroup.add(flaskMesh);

    // Liquid inside flask
    const flaskLiquidGeo = new THREE.ConeGeometry(0.36, 0.5, 32);
    flaskLiquidGeo.rotateX(Math.PI);
    const flaskLiquidMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.2,
      transparent: true,
      opacity: 0.9,
    });
    const flaskLiquidMesh = new THREE.Mesh(flaskLiquidGeo, flaskLiquidMat);
    flaskLiquidMesh.position.y = 0.05;
    pouringGroup.add(flaskLiquidMesh);

    scene.add(pouringGroup);
    pouringFlaskGroupRef.current = pouringGroup;

    // Pour stream (curved cylinder stream of fluid)
    const streamGeo = new THREE.CylinderGeometry(0.035, 0.02, 1.2, 16);
    streamGeo.translate(0, -0.6, 0);
    const streamMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.85,
      roughness: 0.1,
    });
    const pourStreamMesh = new THREE.Mesh(streamGeo, streamMat);
    pourStreamMesh.position.set(0.35, 2.6, 0);
    pourStreamMesh.visible = false;
    scene.add(pourStreamMesh);
    pourStreamMeshRef.current = pourStreamMesh;

    // 14. Animation Loop
    let clock = new THREE.Clock();

    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Controls update
      controls.update();

      // --- Smooth Fluid Height Interpolation ---
      const heightDiff = targetLiquidHeightRef.current - currentLiquidHeightRef.current;
      currentLiquidHeightRef.current += heightDiff * 0.08;

      if (liquidMeshRef.current) {
        const h = Math.max(0.001, currentLiquidHeightRef.current);
        liquidMeshRef.current.scale.y = h;
        liquidMeshRef.current.visible = h > 0.02;

        if (meniscusMeshRef.current) {
          meniscusMeshRef.current.position.y = h;
          meniscusMeshRef.current.visible = h > 0.05;
        }

        if (vortexMeshRef.current && isStirringActiveRef.current) {
          vortexMeshRef.current.position.y = h + 0.005;
          vortexMeshRef.current.rotation.z += 0.2;
          vortexMeshRef.current.visible = true;
        } else if (vortexMeshRef.current) {
          vortexMeshRef.current.visible = false;
        }
      }

      // --- Smooth Fluid Color Interpolation ---
      currentColorRef.current.lerp(targetColorRef.current, 0.06);
      if (liquidMeshRef.current) {
        (liquidMeshRef.current.material as THREE.MeshPhysicalMaterial).color.copy(currentColorRef.current);
      }
      if (meniscusMeshRef.current) {
        (meniscusMeshRef.current.material as THREE.MeshStandardMaterial).color.copy(currentColorRef.current);
      }

      // --- Animate Micro-bubbles ---
      if (bubblesGroupRef.current && currentLiquidHeightRef.current > 0.1) {
        bubblesGroupRef.current.visible = true;
        bubbleMeshes.forEach((b) => {
          b.mesh.position.y += b.speed;
          b.mesh.position.x += Math.sin(time * 3 + b.phase) * 0.002;
          // Recycle when reaching meniscus
          if (b.mesh.position.y > currentLiquidHeightRef.current) {
            b.mesh.position.y = 0.05;
          }
        });
      } else if (bubblesGroupRef.current) {
        bubblesGroupRef.current.visible = false;
      }

      // --- Animate Litmus Paper Strip Position & Color ---
      const litmusDiff = targetLitmusYRef.current - currentLitmusYRef.current;
      currentLitmusYRef.current += litmusDiff * 0.1;

      if (litmusGroupRef.current) {
        litmusGroupRef.current.position.y = currentLitmusYRef.current;
      }

      // Update litmus paper strip colors
      if (litmusRedStripRef.current) {
        const mat = litmusRedStripRef.current.material as THREE.MeshStandardMaterial;
        mat.color.set(warnaLakmusMerah);
      }
      if (litmusBlueStripRef.current) {
        const mat = litmusBlueStripRef.current.material as THREE.MeshStandardMaterial;
        mat.color.set(warnaLakmusBiru);
      }

      // --- Animate Pouring (Thumb Up) ---
      if (isPouringActiveRef.current && pouringFlaskGroupRef.current && pourStreamMeshRef.current) {
        pouringProgressRef.current += delta * 0.8; // ~1.5s total duration
        const p = pouringProgressRef.current;

        pouringFlaskGroupRef.current.visible = true;
        pourStreamMeshRef.current.visible = p > 0.25 && p < 0.85;

        // Set stream color
        const pourColor = pouringReagent ? new THREE.Color(pouringReagent.warnaHex) : targetColorRef.current;
        (pourStreamMeshRef.current.material as THREE.MeshStandardMaterial).color.copy(pourColor);

        if (p < 0.3) {
          // Tilt in
          const ease = p / 0.3;
          pouringFlaskGroupRef.current.position.set(1.4 - ease * 0.8, 3.2 - ease * 0.4, 0);
          pouringFlaskGroupRef.current.rotation.z = ease * 1.1; // Tilt to pour
        } else if (p < 0.8) {
          // Pouring stream active
          pouringFlaskGroupRef.current.rotation.z = 1.1 + Math.sin(time * 12) * 0.03;
          // Wobble stream
          pourStreamMeshRef.current.scale.set(1 + Math.sin(time * 20) * 0.15, 1, 1);
        } else if (p < 1.0) {
          // Tilt back & exit
          const ease = (p - 0.8) / 0.2;
          pouringFlaskGroupRef.current.rotation.z = 1.1 * (1 - ease);
          pouringFlaskGroupRef.current.position.set(0.6 + ease * 0.8, 2.8 + ease * 0.4, 0);
        } else {
          // Done
          isPouringActiveRef.current = false;
          pouringFlaskGroupRef.current.visible = false;
          pourStreamMeshRef.current.visible = false;
          if (onPouringComplete) onPouringComplete();
        }
      }

      // --- Animate Stirring (Fist) ---
      if (isStirringActiveRef.current && stirringRodRef.current) {
        stirringRodRef.current.visible = true;
        stirringAngleRef.current += delta * 8;
        const angle = stirringAngleRef.current;

        if (angle < Math.PI * 8) {
          // Orbit inside test tube
          const orbitR = 0.12;
          stirringRodRef.current.position.set(Math.cos(angle) * orbitR, 1.3, Math.sin(angle) * orbitR);
          stirringRodRef.current.rotation.z = 0.12 * Math.sin(angle);
          stirringRodRef.current.rotation.x = 0.12 * Math.cos(angle);
        } else {
          // Lift up and finish
          stirringRodRef.current.position.y += delta * 3;
          if (stirringRodRef.current.position.y > 3.8) {
            isStirringActiveRef.current = false;
            stirringRodRef.current.visible = false;
            if (onStirringComplete) onStirringComplete();
          }
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center select-none overflow-hidden rounded-2xl bg-gradient-to-b from-slate-950 via-[#0a1120] to-[#050b14] border border-slate-800 shadow-2xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Fallback jika WebGL dinonaktifkan */}
      {!webGLSupported ? (
        <div className="flex flex-col items-center justify-center p-6 text-center text-slate-300">
          <Beaker className="w-12 h-12 text-indigo-400 mb-2 animate-bounce" />
          <h4 className="font-bold text-sm text-white">Mode Tampilan 2D (WebGL Tidak Aktif)</h4>
          <p className="text-xs text-slate-400 mt-1">Perangkat tidak mengaktifkan akselerasi 3D WebGL.</p>
        </div>
      ) : (
        <>
          {/* Canvas WebGL Three.js Container */}
          <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

          {/* Floating UI Overlays */}
          {/* Top Info Bar */}
          <div className="absolute top-2 left-3 right-3 flex justify-between items-center pointer-events-none z-10">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-700/60 shadow-lg">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-200">
                3D Virtual Chemistry Lab
              </span>
            </div>

            <div className="flex items-center gap-1 pointer-events-auto">
              <button
                onClick={handleResetCamera}
                className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60 backdrop-blur-md transition-colors"
                title="Reset Sudut Kamera"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* pH Indicator Floating Badge (saat tahap presisi) */}
          {tahapEksperimen === "presisi" && (
            <div className="absolute top-12 right-3 pointer-events-none z-10 animate-[fadeIn_0.3s_ease-out]">
              <div className="flex flex-col items-center px-3 py-2 rounded-xl bg-slate-900/90 backdrop-blur-md border border-indigo-500/50 shadow-2xl">
                <span className="text-[8px] font-black uppercase tracking-widest text-indigo-400">Meter pH AI</span>
                <span className="text-xl font-black text-white leading-none my-0.5">
                  {pHCampuran.toFixed(1)}
                </span>
                <span
                  className={`text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${
                    pHCampuran < 6.5
                      ? "bg-rose-500 text-white"
                      : pHCampuran > 7.5
                      ? "bg-amber-400 text-slate-950"
                      : "bg-emerald-500 text-white"
                  }`}
                >
                  {pHCampuran < 6.5 ? "Asam" : pHCampuran > 7.5 ? "Basa" : "Netral"}
                </span>
              </div>
            </div>
          )}

          {/* Status Label Indikator di Bawah */}
          <div className="absolute bottom-2 inset-x-3 flex justify-between items-center pointer-events-none z-10">
            <div className="px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-md border border-slate-800 text-[10px] font-semibold text-slate-300 flex items-center gap-2">
              <span className="text-slate-400">Reagen:</span>
              <span className="font-bold text-white">{bahanList.length}/3 Zat</span>
              {bahanList.length > 0 && (
                <span
                  className="w-3 h-3 rounded-full border border-white/40 shadow-sm"
                  style={{ backgroundColor: warnaCampuranHex }}
                  title="Warna Campuran 3D"
                />
              )}
            </div>

            <div className="px-2 py-0.5 rounded-lg bg-slate-900/60 text-[9px] text-slate-400 border border-slate-800">
              🖱️ Geser untuk putar 3D | Scroll untuk Zoom
            </div>
          </div>
        </>
      )}
    </div>
  );
}

