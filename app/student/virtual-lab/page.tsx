"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  HelpCircle,
  ArrowRight,
  Sparkles,
  User,
  BookOpen,
  FlaskConical,
  Award,
  Camera,
  Send,
  AlertTriangle,
  Activity,
  Trash2,
  ThumbsUp,
  XCircle,
  CheckCircle2,
  Info,
  Play,
  Pause,
  Video,
  Heart,
  MousePointer,
  Hand,
  Check,
  Download,
  Cloud,
  CloudOff,
  RefreshCw,
  FileSpreadsheet,
  FileCode,
  VideoOff,
  Database
} from "lucide-react";

// DYNAMIC IMPORT KOMPONEN 3D UNTUK MENCEGAH MASALAH SSR NEXT.JS
const LabBench3D = dynamic(() => import("@/components/3d/LabBench3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 rounded-2xl p-6 text-slate-400">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-2" />
      <span className="text-xs font-bold text-slate-300">Memuat Meja Reaksi Kimia 3D...</span>
    </div>
  ),
});

const AnatomyMonitor3D = dynamic(() => import("@/components/3d/AnatomyMonitor3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 rounded-2xl p-6 text-slate-400">
      <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-2" />
      <span className="text-xs font-bold text-slate-300">Memuat Model Anatomi 3D...</span>
    </div>
  ),
});
import {
  classifyHandGesture,
  GestureStabilizer,
  drawHandSkeleton,
  GestureResult,
  GestureType,
  HandLandmark
} from "@/lib/gestureRecognition";
import {
  getOrCreateParticipantId,
  createNewSessionId,
  loadActiveSession,
  saveLabActivity,
  completeLabSession,
  exportActivitiesToCSV,
  exportActivitiesToJSON,
  LabActivityState
} from "@/lib/labActivityStorage";
import {
  uploadImageToGoogleDriveWebhook,
  saveCapturedImage,
  getAllCapturedImages,
  exportImagesToZip,
  CapturedImageItem
} from "@/lib/datasetStorage";
import StudentTopStepper from "@/components/student/StudentTopStepper";
import MejaLab, { MejaGesture, MejaLabStateSnapshot } from "@/components/student/MejaLab";
import { downloadLabReportPdf } from "@/lib/labReportPdf";

// Struktur 12 Bahan Praktikum Kimia Organ VIREXA (Sesuai Parameter Penelitian SMP)
const DAFTAR_BAHAN: Record<string, {
  nama: string;
  warnaHex: string;
  pH: number;
  aman: boolean;
  icon: string;
  jenisZat: 'Asam' | 'Basa' | 'Netral';
  senyawaDominan: string;
  dampakTubuh: string;
  warnaCampuran: string;
  hipotesis: string;
}> = {
  'Air jeruk nipis': { nama: 'Air jeruk nipis', warnaHex: '#84CC16', pH: 2.2, aman: false, icon: '🍋', jenisZat: 'Asam', senyawaDominan: 'Asam sitrat (FDA, 2007)', dampakTubuh: 'Asam kuat; berisiko mengikis email gigi jika sering dikonsumsi.', warnaCampuran: 'rgba(132,204,22,0.75)', hipotesis: 'pH air jeruk nipis ≈ 2.2 karena kandungan asam sitrat tinggi.' },
  'Minuman cola': { nama: 'Minuman cola', warnaHex: '#7F1D1D', pH: 2.4, aman: false, icon: '🥤', jenisZat: 'Asam', senyawaDominan: 'Asam fosfat dan karbonat (Reddy et al., 2016)', dampakTubuh: 'Asam tinggi; berisiko menyebabkan demineralisasi email gigi.', warnaCampuran: 'rgba(127,29,29,0.75)', hipotesis: 'pH minuman cola ≈ 2.4 akibat asam fosfat dan karbonasi.' },
  'Cuka apel': { nama: 'Cuka apel', warnaHex: '#F59E0B', pH: 3.1, aman: false, icon: '🍎', jenisZat: 'Asam', senyawaDominan: 'Asam asetat (FDA, 2007)', dampakTubuh: 'Asam tinggi; berisiko mengikis email gigi (pH < 5.5).', warnaCampuran: 'rgba(245,158,11,0.7)', hipotesis: 'pH cuka apel ≈ 3.1 karena asam asetat melepas ion H⁺.' },
  'Jus jeruk': { nama: 'Jus jeruk', warnaHex: '#FB923C', pH: 3.7, aman: false, icon: '🍊', jenisZat: 'Asam', senyawaDominan: 'Asam sitrat (FDA, 2007)', dampakTubuh: 'Kaya vitamin C, tetapi pH asam berisiko pada email gigi bila berlebihan.', warnaCampuran: 'rgba(251,146,60,0.8)', hipotesis: 'pH jus jeruk ≈ 3.7 berasal dari asam sitrat alami.' },
  'Saus tomat': { nama: 'Saus tomat', warnaHex: '#DC2626', pH: 3.9, aman: false, icon: '🍅', jenisZat: 'Asam', senyawaDominan: 'Asam sitrat & asetat (FDA, 2007)', dampakTubuh: 'Bersifat asam; konsumsi berlebihan berisiko pada email gigi.', warnaCampuran: 'rgba(220,38,38,0.8)', hipotesis: 'pH saus tomat ≈ 3.9 dari campuran asam organik tomat dan cuka.' },
  'Sari tomat': { nama: 'Sari tomat', warnaHex: '#F87171', pH: 4.6, aman: false, icon: '🧃', jenisZat: 'Asam', senyawaDominan: 'Asam sitrat & malat (FDA, 2007)', dampakTubuh: 'Mengandung antioksidan likopen, namun tetap di bawah pH kritis gigi (5.5).', warnaCampuran: 'rgba(248,113,113,0.8)', hipotesis: 'pH sari tomat ≈ 4.6 berasal dari asam malat dan sitrat alami.' },
  'Pisang (dihaluskan)': { nama: 'Pisang (dihaluskan)', warnaHex: '#FDE047', pH: 4.9, aman: true, icon: '🍌', jenisZat: 'Asam', senyawaDominan: 'Asam malat ringan (FDA, 2007)', dampakTubuh: 'Asam lemah kaya kalium; tetap di bawah batas kritis pH 5.5 email gigi.', warnaCampuran: 'rgba(253,224,71,0.85)', hipotesis: 'pH pisang (dihaluskan) ≈ 4.9 bersifat asam lemah.' },
  'Susu sapi': { nama: 'Susu sapi', warnaHex: '#F3F4F6', pH: 6.6, aman: true, icon: '🥛', jenisZat: 'Asam', senyawaDominan: 'Kasein, laktosa, kalsium (FDA, 2007)', dampakTubuh: 'Aman bagi email gigi (pH > 5.5) dan sumber kalsium.', warnaCampuran: 'rgba(243,244,246,0.95)', hipotesis: 'pH susu sapi ≈ 6.6 bersifat asam sangat lemah.' },
  'Air murni': { nama: 'Air murni', warnaHex: '#BAE6FD', pH: 7.0, aman: true, icon: '💧', jenisZat: 'Netral', senyawaDominan: 'Air H₂O (Chang & Goldsby, 2016)', dampakTubuh: 'Netral dan aman untuk menjaga hidrasi tubuh.', warnaCampuran: 'rgba(186,230,253,0.7)', hipotesis: 'pH air murni = 7.0 karena ion H⁺ dan OH⁻ seimbang.' },
  'Susu kedelai': { nama: 'Susu kedelai', warnaHex: '#FEF9C3', pH: 7.0, aman: true, icon: '🥣', jenisZat: 'Netral', senyawaDominan: 'Protein nabati (FDA, 2007)', dampakTubuh: 'Netral dan aman bagi email gigi.', warnaCampuran: 'rgba(254,249,195,0.9)', hipotesis: 'pH susu kedelai ≈ 7.0 bersifat netral.' },
  'Tahu (dihaluskan)': { nama: 'Tahu (dihaluskan)', warnaHex: '#F5F5F4', pH: 7.2, aman: true, icon: '🧊', jenisZat: 'Basa', senyawaDominan: 'Protein kedelai (FDA, 2007)', dampakTubuh: 'Basa lemah dan aman untuk konsumsi harian.', warnaCampuran: 'rgba(245,245,244,0.9)', hipotesis: 'pH tahu (dihaluskan) ≈ 7.2 bersifat basa lemah.' },
  'Putih telur': { nama: 'Putih telur', warnaHex: '#E0F2FE', pH: 8.0, aman: true, icon: '🥚', jenisZat: 'Basa', senyawaDominan: 'Albumin (FDA, 2007)', dampakTubuh: 'Basa lemah kaya protein dan aman bagi gigi.', warnaCampuran: 'rgba(224,242,254,0.85)', hipotesis: 'pH putih telur ≈ 8.0 bersifat basa lemah.' },
  'Larutan soda kue': { nama: 'Larutan soda kue', warnaHex: '#E2E8F0', pH: 8.3, aman: true, icon: '🧂', jenisZat: 'Basa', senyawaDominan: 'Natrium bikarbonat NaHCO₃ (PubChem)', dampakTubuh: 'Bersifat basa; pengingat konseptual sifat basa pada simulasi.', warnaCampuran: 'rgba(226,232,240,0.85)', hipotesis: 'pH larutan soda kue ≈ 8.3 (0,1 M NaHCO₃).' }
};

function campurWarna(hexColors: string[]) {
  if (!hexColors.length) return '#BAE6FD';
  const parseHex = (h: string) => ({
    r: parseInt(h.slice(1, 3), 16),
    g: parseInt(h.slice(3, 5), 16),
    b: parseInt(h.slice(5, 7), 16)
  });
  const sum = hexColors.map(parseHex).reduce((acc, curr) => ({
    r: acc.r + curr.r,
    g: acc.g + curr.g,
    b: acc.b + curr.b
  }), { r: 0, g: 0, b: 0 });
  const n = hexColors.length;
  const toHex = (v: number) => Math.round(v / n).toString(16).padStart(2, '0');
  return `#${toHex(sum.r)}${toHex(sum.g)}${toHex(sum.b)}`;
}

export default function VirtualLabPage() {
  const router = useRouter();
  const [studentInfo, setStudentInfo] = useState<{ nama: string; kelas: string; labSelesai?: boolean; nis?: string } | null>(null);
  const [stepStatus, setStepStatus] = useState({
    identity: false,
    preTest: false,
    virtualLab: false,
    jurnalRefleksi: false,
    postTest: false,
  });

  // --- STATE PENYIMPANAN TERSTRUKTUR & AUTOSAVE (PENELITIAN S1) ---
  const [participantId, setParticipantId] = useState<string>("P-ANON");
  const [sessionId, setSessionId] = useState<string>("");
  const [startTime, setStartTime] = useState<string>("");
  const [syncStatus, setSyncStatus] = useState<"synced" | "saving" | "offline">("synced");
  const [reagentSequence, setReagentSequence] = useState<Array<{ reagen: string; urutan: number; waktuDituang: string }>>([]);
  const [selectedReagentsHistory, setSelectedReagentsHistory] = useState<Array<{ nama: string; pH: number; waktuPilih: string }>>([]);
  const [evaluasiTebakan, setEvaluasiTebakan] = useState<string>("");
  const [showExportMenu, setShowExportMenu] = useState(false);

  // --- STATE VISUALISASI 3D REALISTIS (Default Ringan 2D untuk Komputer Sekolah) ---
  const [view3DMode, setView3DMode] = useState<boolean>(false);
  const [view3DOrganMode, setView3DOrganMode] = useState<boolean>(false);
  const [isPouring3D, setIsPouring3D] = useState<boolean>(false);
  const [pouringReagent3D, setPouringReagent3D] = useState<{ nama: string; warnaHex: string } | null>(null);
  const [isStirring3D, setIsStirring3D] = useState<boolean>(false);
  const [selected3DOrgan, setSelected3DOrgan] = useState<"none" | "otak" | "gigi" | "lambung" | "ginjal">("none");
  const [tampilkanDampakOrgan, setTampilkanDampakOrgan] = useState<boolean>(false);

  // Ref container kamera untuk mapping koordinat index pointing langsung di depan kamera
  const cameraContainerRef = useRef<HTMLDivElement>(null);

  // --- STATE VIRTUAL POINTER & DWELL SELECTION (INDEX POINTING TANPA RE-RENDER 60 FPS) ---
  const [hoveredReagent, setHoveredReagent] = useState<string | null>(null);
  const [telunjukCoord, setTelunjukCoord] = useState<{ x: number; y: number } | null>(null);
  const dwellRef = useRef<{ reagent: string | null; startTime: number }>({ reagent: null, startTime: 0 });
  const lastGestureTypeRef = useRef<string>('NONE');
  const lastHoveredReagentRef = useRef<string | null>(null);
  const handDetectedRef = useRef<boolean>(false);
  const lastLoopTimeRef = useRef<number>(0);
  // --- SILENT SEQUENCE RECORDER (21 x 3 LANDMARKS) UNTUK DATASET S2 ---
  const sequenceBufferRef = useRef<number[][][]>([]);
  const lastSeqUploadRef = useRef<number>(0);

  const flushGestureSequence = useCallback((label: 'POINTING' | 'THUMB_UP' | 'OPEN_PALM' | 'PEACE' | 'FIST' | 'IDLE') => {
    const frames = sequenceBufferRef.current.slice(-30);
    if (frames.length < 5) return;
    const now = Date.now();
    if (now - lastSeqUploadRef.current < 1500) return;
    lastSeqUploadRef.current = now;
    sequenceBufferRef.current = [];

    const raw = typeof window !== 'undefined' ? localStorage.getItem('virexa_student_session') : null;
    const parsed = raw ? JSON.parse(raw) : {};
    const nis = parsed?.nis || 'ANON';
    const sess = parsed?.sessionId || `SESS_${nis}`;

    // Kirim di latar belakang tanpa menghambat UI/kamera siswa
    fetch('/api/student/gesture-sequence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nis, sessionId: sess, label, frames, fps: 16 }),
    }).catch(() => { });
  }, []);

  // --- STATE DATASET GAMBAR & DOWNLOAD FOTO GESTUR ---
  const [capturedImagesCount, setCapturedImagesCount] = useState<number>(0);
  const [showGalleryModal, setShowGalleryModal] = useState<boolean>(false);
  const [galleryImages, setGalleryImages] = useState<CapturedImageItem[]>([]);
  const [isExportingZip, setIsExportingZip] = useState<boolean>(false);

  // --- STATE MULTIMEDIA PRE-PRACTICUM (AUDIO & VISUAL CINEMA) ---
  const [labTerbuka, setLabTerbuka] = useState(false);
  const [mediaPlaying, setMediaPlaying] = useState(false);
  const [mediaFinished, setMediaFinished] = useState(false);
  const [mediaSpeed, setMediaSpeed] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentSubtitle, setCurrentSubtitle] = useState("Klik tombol PLAY untuk memulai bioskop cerita pengantar!");

  // --- STATE INTERAKSI: GESTURE FIRST WITH MANUAL FALLBACK ---
  const [interactionMode, setInteractionMode] = useState<'gesture' | 'manual'>('gesture');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // MediaPipe Hand Detection & Gesture States
  const [handDetected, setHandDetected] = useState(false);
  const [activeGesture, setActiveGesture] = useState<GestureResult>({
    type: 'NONE',
    label: 'Tidak ada tangan',
    icon: '👋',
    actionHint: 'Arahkan tangan ke kamera',
    confidence: 0
  });
  const [gestureProgress, setGestureProgress] = useState(0); // 0.0 - 1.0 (stabilization progress)
  const [gestureActionNotice, setGestureActionNotice] = useState<string | null>(null);

  // --- STATE CORE EXPERIMENT LAB ---
  const [bahanList, setBahanList] = useState<string[]>([]);
  const [warnaCampuranHex, setWarnaCampuranHex] = useState('#BAE6FD');
  const [pHCampuran, setPHCampuran] = useState(7.0);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // --- STATE INTERAKSI ALUR LAKMUS & PH ---
  const [tahapEksperimen, setTahapEksperimen] = useState<'scan' | 'dicelup' | 'prediksi_selesai' | 'presisi'>('scan');
  const [kertasDiturunkan, setKertasDiturunkan] = useState(false);
  const [showModalPrediksi, setShowModalPrediksi] = useState(false);

  // Jawaban prediksi siswa
  const [prediksiMerah, setPrediksiMerah] = useState<string>('');
  const [prediksiBiru, setPrediksiBiru] = useState<string>('');

  // Warna fisik kertas lakmus
  const [warnaLakmusMerah, setWarnaLakmusMerah] = useState('#EF4444');
  const [warnaLakmusBiru, setWarnaLakmusBiru] = useState('#3B82F6');

  // Reagen yang dipilih siswa untuk konfirmasi penuangan
  const [promptZat, setPromptZat] = useState<{ nama: string; pH: number; senyawa: string; dampak: string; icon: string } | null>(null);

  // Notification pesan peringatan (misal tabung penuh)
  const [peringatanLab, setPeringatanLab] = useState<string | null>(null);

  const promptZatRef = useRef(promptZat);
  const tahapEksperimenRef = useRef(tahapEksperimen);
  const bahanListRef = useRef(bahanList);
  const interactionModeRef = useRef(interactionMode);

  useEffect(() => { promptZatRef.current = promptZat; }, [promptZat]);
  useEffect(() => { tahapEksperimenRef.current = tahapEksperimen; }, [tahapEksperimen]);
  useEffect(() => { bahanListRef.current = bahanList; }, [bahanList]);
  useEffect(() => { interactionModeRef.current = interactionMode; }, [interactionMode]);

  // --- STATE KESEHATAN ORGAN ---
  const [gigiHealth, setGigiHealth] = useState(100);
  const [lambungHealth, setLambungHealth] = useState(100);
  const [ginjalHealth, setGinjalHealth] = useState(100);

  // Chatbot AI dihapus sesuai Keputusan Final Seminar Proposal

  // Refs untuk Video, Canvas, MediaPipe, Stabilizer
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const handsModelRef = useRef<any>(null);
  const animRef = useRef<number | null>(null);
  const isProcessingRef = useRef<boolean>(false);
  const stabilizerRef = useRef<GestureStabilizer>(new GestureStabilizer(5, 1800));

  const videoCeritaRef = useRef<HTMLVideoElement>(null);

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      window.speechSynthesis.speak(utterance);
    }
  };

  const showPeringatan = (pesan: string) => {
    setPeringatanLab(pesan);
    speakText(pesan);
    setTimeout(() => {
      setPeringatanLab(null);
    }, 3500);
  };

  // --- AUTOSAVE ENGINE KE LOCALSTORAGE & API SERVER ---
  const triggerAutosave = useCallback(async (overrides?: Partial<LabActivityState>) => {
    if (!sessionId) return;
    setSyncStatus("saving");

    const currentState: LabActivityState = {
      participantId,
      sessionId,
      startTime: startTime || new Date().toISOString(),
      interactionMode: interactionModeRef.current,
      selectedReagents: selectedReagentsHistory,
      reagentSequence,
      totalReagen: bahanListRef.current.length,
      litmusTest: {
        dilakukan: tahapEksperimenRef.current !== 'scan',
        warnaMerahAkhir: warnaLakmusMerah,
        warnaBiruAkhir: warnaLakmusBiru,
        tebakanSiswaMerah: prediksiMerah,
        tebakanSiswaBiru: prediksiBiru,
        evaluasiTebakan,
        waktuUji: new Date().toISOString(),
      },
      simulatedPH: pHCampuran,
      organResponses: {
        gigiHealth,
        lambungHealth,
        ginjalHealth,
        gigiRusak: gigiHealth < 80,
        lambungIritasi: lambungHealth < 80,
        ginjalToksik: ginjalHealth < 80,
      },
      status: "in-progress",
      ...overrides,
    };

    const res = await saveLabActivity(currentState);
    if (res.syncedOnline) {
      setSyncStatus("synced");
    } else {
      setSyncStatus("offline");
    }
  }, [sessionId, participantId, startTime, selectedReagentsHistory, reagentSequence, warnaLakmusMerah, warnaLakmusBiru, prediksiMerah, prediksiBiru, evaluasiTebakan, pHCampuran, gigiHealth, lambungHealth, ginjalHealth]);

  // INTI INSIALISASI SESI & PEMULIHAN STATE (ANTI-DATA LOSS SAAT RELOAD)
  useEffect(() => {
    const pId = getOrCreateParticipantId();
    setParticipantId(pId);

    // Periksa apakah ada sesi aktif yang belum selesai untuk dipulihkan
    const activeSession = loadActiveSession();
    if (activeSession && activeSession.status === "in-progress" && activeSession.sessionId) {
      setSessionId(activeSession.sessionId);
      setStartTime(activeSession.startTime);
      setBahanList(activeSession.reagentSequence.map((r) => r.reagen));
      setReagentSequence(activeSession.reagentSequence || []);
      setSelectedReagentsHistory(activeSession.selectedReagents || []);
      setInteractionMode(activeSession.interactionMode || "gesture");

      if (activeSession.litmusTest) {
        setWarnaLakmusMerah(activeSession.litmusTest.warnaMerahAkhir || '#EF4444');
        setWarnaLakmusBiru(activeSession.litmusTest.warnaBiruAkhir || '#3B82F6');
        setPrediksiMerah(activeSession.litmusTest.tebakanSiswaMerah || '');
        setPrediksiBiru(activeSession.litmusTest.tebakanSiswaBiru || '');
        setEvaluasiTebakan(activeSession.litmusTest.evaluasiTebakan || '');

        if (activeSession.litmusTest.dilakukan) {
          setKertasDiturunkan(true);
          if (activeSession.simulatedPH && activeSession.simulatedPH !== 7.0) {
            setTahapEksperimen('presisi');
          } else {
            setTahapEksperimen('prediksi_selesai');
          }
        }
      }
      setLabTerbuka(true); // Meja lab langsung terbuka melanjutkan sesi aktif
    } else {
      // Inisialisasi sesi percobaan baru
      const newSess = createNewSessionId();
      const start = new Date().toISOString();
      setSessionId(newSess);
      setStartTime(start);
    }
  }, []);

  const mainkanIntroFuturistikBrowser = (callback: () => void) => {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) {
      callback();
      return;
    }
    setCurrentSubtitle("⚡ Menyambungkan Sistem Alur Audio-Visual VIREXA...");
    const ctx = new AudioContextClass();

    const osc1 = ctx.createOscillator();
    const gainNode1 = ctx.createGain();
    const filter1 = ctx.createBiquadFilter();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(80, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 1.2);

    filter1.type = 'lowpass';
    filter1.frequency.setValueAtTime(150, ctx.currentTime);
    filter1.frequency.exponentialRampToValueAtTime(2200, ctx.currentTime + 1.2);

    gainNode1.gain.setValueAtTime(0.01, ctx.currentTime);
    gainNode1.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.4);
    gainNode1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);

    osc1.connect(filter1);
    filter1.connect(gainNode1);
    gainNode1.connect(ctx.destination);

    osc1.start();
    osc1.stop(ctx.currentTime + 1.8);

    setTimeout(() => {
      ctx.close();
      callback();
    }, 1200);
  };

  // --- LOGIKA AKSI PRAKTIKUM DENGAN AUTOSAVE OTOMATIS ---

  // 1. Penuangan Reagen
  const tuangkanBahan = useCallback((nama: string) => {
    if (bahanListRef.current.includes(nama)) {
      showPeringatan(`${nama} sudah ada di dalam tabung reaksi.`);
      setPromptZat(null);
      return;
    }

    if (bahanListRef.current.length >= 3) {
      showPeringatan("Tabung sudah penuh! Maksimal 3 reagen.");
      setPromptZat(null);
      return;
    }

    const listBaru = [...bahanListRef.current, nama];
    setBahanList(listBaru);
    setPromptZat(null);

    // Animasi Penuangan Cairan 3D Realistis (Thumb Up)
    const itemData = DAFTAR_BAHAN[nama];
    setIsPouring3D(true);
    setPouringReagent3D({ nama, warnaHex: itemData?.warnaHex || '#ef4444' });

    setTahapEksperimen('scan');
    setWarnaLakmusMerah('#EF4444');
    setWarnaLakmusBiru('#3B82F6');
    setKertasDiturunkan(false);

    // Simpan urutan penuangan ke riwayat
    const newSeq = [
      ...reagentSequence,
      { reagen: nama, urutan: reagentSequence.length + 1, waktuDituang: new Date().toISOString() },
    ];
    setReagentSequence(newSeq);

    // Autosave ke penyimpanan lokal & server
    triggerAutosave({
      reagentSequence: newSeq,
      totalReagen: newSeq.length,
    });

    setGestureActionNotice(`✓ ${nama} berhasil dituang ke tabung reaksi!`);
    speakText(`${nama} berhasil dituang. Kamu bisa memasukkan reagen lain atau menguji kertas lakmus.`);
    setTimeout(() => setGestureActionNotice(null), 2500);
  }, [reagentSequence, triggerAutosave]);

  // 2. Pembatalan Pilihan
  const tolakBahan = useCallback(() => {
    setPromptZat(null);
    setGestureActionNotice("Pilihan reagen dibatalkan.");
    speakText("Pilihan reagen dibatalkan.");
    setTimeout(() => setGestureActionNotice(null), 2000);
  }, []);

  // 3. Pencelupan Kertas Lakmus
  const turunkanKertasLakmus = useCallback(() => {
    if (bahanListRef.current.length === 0) {
      showPeringatan("Tabung reaksi masih kosong. Masukkan minimal 1 reagen sebelum menguji lakmus.");
      return;
    }
    setTahapEksperimen('dicelup');
    setKertasDiturunkan(true);
    setGestureActionNotice("✌️ Kertas lakmus dicelupkan!");
    speakText("Kertas lakmus dicelupkan ke dalam larutan.");

    triggerAutosave({
      litmusTest: {
        dilakukan: true,
        warnaMerahAkhir: warnaLakmusMerah,
        warnaBiruAkhir: warnaLakmusBiru,
        tebakanSiswaMerah: prediksiMerah,
        tebakanSiswaBiru: prediksiBiru,
        evaluasiTebakan,
        waktuUji: new Date().toISOString(),
      },
    });

    setTimeout(() => setGestureActionNotice(null), 2500);

    setTimeout(() => {
      setShowModalPrediksi(true);
      speakText("Menurutmu, apa yang akan terjadi pada kertas lakmus merah dan biru ini?");
    }, 1200);
  }, [warnaLakmusMerah, warnaLakmusBiru, prediksiMerah, prediksiBiru, evaluasiTebakan, triggerAutosave]);

  // 4. Pengadukan & Analisis pH Presisi
  const bukaPengukuranPresisi = useCallback(() => {
    setTahapEksperimen('presisi');
    setIsStirring3D(true);
    setGestureActionNotice("✊ Larutan diaduk homogen & meter pH dibuka!");
    speakText(`Larutan tercampur sempurna. Hasil pengukuran presisi AI menunjukkan nilai pH gabungan berada pada ${pHCampuran.toFixed(1)}.`);

    triggerAutosave({
      simulatedPH: pHCampuran,
      organResponses: {
        gigiHealth,
        lambungHealth,
        ginjalHealth,
        gigiRusak: gigiHealth < 80,
        lambungIritasi: lambungHealth < 80,
        ginjalToksik: ginjalHealth < 80,
      },
    });

    setTimeout(() => setGestureActionNotice(null), 3000);
  }, [pHCampuran, gigiHealth, lambungHealth, ginjalHealth, triggerAutosave]);

  // Throttle agar auto-capture tidak membebani memori browser
  const lastCaptureTimeRef = useRef<number>(0);

  // Load total foto yang sudah tersimpan di IndexedDB saat startup
  useEffect(() => {
    getAllCapturedImages().then((imgs) => {
      setCapturedImagesCount(imgs.length);
    }).catch(() => { });
  }, []);

  // Auto-capture frame saat gestur valid terjadi untuk dataset penelitian & simpan lokal
  const autoCaptureAndUploadGesture = useCallback((gestureLabel: string) => {
    try {
      const now = Date.now();
      if (now - lastCaptureTimeRef.current < 1200) {
        return; // Minimal jeda 1.2 detik antar capture
      }
      lastCaptureTimeRef.current = now;

      if (!videoRef.current) return;
      const video = videoRef.current;
      const offCanvas = document.createElement("canvas");
      offCanvas.width = video.videoWidth || 640;
      offCanvas.height = video.videoHeight || 480;
      const ctx = offCanvas.getContext("2d");
      if (!ctx) return;
      ctx.translate(offCanvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, offCanvas.width, offCanvas.height);
      offCanvas.toBlob(async (blob) => {
        if (!blob) return;
        const cleanClass = gestureLabel.replace(/\s+/g, "_");
        const filename = `${participantId}_${cleanClass}_${Date.now()}.jpg`;

        // 1. Simpan foto ke IndexedDB agar bisa diunduh langsung kapan saja
        try {
          const item: CapturedImageItem = {
            id: `IMG_${cleanClass}_${participantId}_${Date.now()}`,
            gestureLabel: cleanClass,
            participantId,
            sessionId: sessionId || "SESS_LOCAL",
            timestamp: new Date().toISOString(),
            imageBlob: blob,
            filename,
            hasLandmarks: false,
          };
          await saveCapturedImage(item);
          setCapturedImagesCount((prev) => prev + 1);
        } catch (dbErr) {
          console.warn("Gagal simpan gambar lokal:", dbErr);
        }

        // 2. Upload ke Google Drive Webhook
        const webhookUrl = process.env.NEXT_PUBLIC_GOOGLE_DRIVE_WEBHOOK_URL || "https://script.google.com/macros/s/AKfycbyPjxm77IDjwlQ8o2CMklkyNVXJGixg0wHYTGghf_NR_Iv9RkBmrNqhtAhRkKm_kt7eQQ/exec";
        uploadImageToGoogleDriveWebhook(webhookUrl, cleanClass, filename, blob).catch(() => { });
      }, "image/jpeg", 0.85);
    } catch (e) {
      // diamkan agar praktikum siswa tetap lancar tanpa terganggu
    }
  }, [participantId, sessionId]);

  // Fungsi Buka Galeri Gambar Tersimpan
  const bukaGaleriGambar = async () => {
    try {
      const imgs = await getAllCapturedImages();
      setGalleryImages(imgs);
      setShowGalleryModal(true);
    } catch (e) {
      alert("Gagal memuat galeri foto.");
    }
  };

  // Fungsi Download 1 Foto Spesifik (.JPG)
  const downloadSatuGambar = (img: CapturedImageItem) => {
    const url = URL.createObjectURL(img.imageBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = img.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  // Fungsi Download Semua Foto Sekaligus (.ZIP terbagi per folder class)
  const handleDownloadZipSemua = async () => {
    try {
      setIsExportingZip(true);
      await exportImagesToZip();
    } catch (err: any) {
      alert("Gagal mengunduh ZIP: " + err.message);
    } finally {
      setIsExportingZip(false);
    }
  };

  // Fungsi Snapshot Manual Kamera & Langsung Download JPG ke Laptop
  const tangkapDanUnduhFotoSekarang = () => {
    if (!videoRef.current) {
      alert("Kamera belum aktif. Silakan nyalakan kamera terlebih dahulu.");
      return;
    }
    const video = videoRef.current;
    const offCanvas = document.createElement("canvas");
    offCanvas.width = video.videoWidth || 640;
    offCanvas.height = video.videoHeight || 480;
    const ctx = offCanvas.getContext("2d");
    if (!ctx) return;
    ctx.translate(offCanvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, offCanvas.width, offCanvas.height);
    offCanvas.toBlob(async (blob) => {
      if (!blob) return;
      const cleanClass = activeGesture.type !== "NONE" ? activeGesture.type : "Snapshot";
      const filename = `VIREXA_${cleanClass}_${participantId}_${Date.now()}.jpg`;

      // Simpan ke IndexedDB
      try {
        const item: CapturedImageItem = {
          id: `IMG_${cleanClass}_${participantId}_${Date.now()}`,
          gestureLabel: cleanClass,
          participantId,
          sessionId: sessionId || "SESS_LOCAL",
          timestamp: new Date().toISOString(),
          imageBlob: blob,
          filename,
          hasLandmarks: false,
        };
        await saveCapturedImage(item);
        setCapturedImagesCount((prev) => prev + 1);
      } catch (e) { }

      // Unduh langsung file JPG ke laptop
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }, "image/jpeg", 0.92);
  };

  // --- PEMROSESAN GESTURE MEDIAPIPE HANDS (21 LANDMARKS, MEMORY-SAFE & ZERO RE-RENDER) ---
  const onMediaPipeResults = useCallback((results: any) => {
    if (canvasRef.current && videoRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
      }
      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
          const landmarks: HandLandmark[] = results.multiHandLandmarks[0];
          const handedness: 'Left' | 'Right' = results.multiHandedness?.[0]?.label === 'Left' ? 'Left' : 'Right';
          const classified = classifyHandGesture(landmarks, handedness);

          // Rekam frame [21][3] ke buffer memori (tanpa setState / nol beban render)
          const frameCoords = landmarks.slice(0, 21).map((lm) => [
            Math.round(lm.x * 10000) / 10000,
            Math.round(lm.y * 10000) / 10000,
            Math.round((lm.z ?? 0) * 10000) / 10000,
          ]);
          sequenceBufferRef.current.push(frameCoords);
          if (sequenceBufferRef.current.length > 35) {
            sequenceBufferRef.current.shift();
          }

          if (!handDetectedRef.current) {
            handDetectedRef.current = true;
            setHandDetected(true);
          }

          if (classified.type !== lastGestureTypeRef.current) {
            lastGestureTypeRef.current = classified.type;
            setActiveGesture(classified);
          }

          // Dwell progress calculation directly in ref/local variable (NO React setState)
          let currentDwellProgress = 0;

          // --- VIRTUAL POINTER & DWELL SELECTION UNTUK 12 REAGEN LANGSUNG DI KAMERA (INDEX POINTING) ---
          if (classified.type === 'POINTING' && landmarks[8] && typeof window !== 'undefined') {
            let pX = (1 - landmarks[8].x) * window.innerWidth;
            let pY = landmarks[8].y * window.innerHeight;

            if (cameraContainerRef.current) {
              const cRect = cameraContainerRef.current.getBoundingClientRect();
              pX = cRect.left + (1 - landmarks[8].x) * cRect.width;
              pY = cRect.top + landmarks[8].y * cRect.height;
            }

            const targetEl = document.elementFromPoint(pX, pY);
            const cardEl = targetEl?.closest('[data-reagent-key]');
            const hoveredKey = cardEl?.getAttribute('data-reagent-key');

            if (
              hoveredKey &&
              !bahanListRef.current.includes(hoveredKey) &&
              bahanListRef.current.length < 3 &&
              tahapEksperimenRef.current === 'scan' &&
              !promptZatRef.current
            ) {
              if (dwellRef.current.reagent === hoveredKey) {
                const elapsed = Date.now() - dwellRef.current.startTime;
                currentDwellProgress = Math.min(1, elapsed / 800); // Dwell 800ms

                if (elapsed >= 800) {
                  // Reagen berhasil dipilih tanpa klik mouse!
                  autoCaptureAndUploadGesture('Pointing');
                  const item = DAFTAR_BAHAN[hoveredKey];
                  if (item) {
                    setPromptZat({
                      nama: hoveredKey,
                      pH: item.pH,
                      senyawa: item.senyawaDominan,
                      dampak: item.dampakTubuh,
                      icon: item.icon,
                    });
                    setSelectedReagentsHistory((prev) => [
                      ...prev,
                      { nama: hoveredKey, pH: item.pH, waktuPilih: new Date().toISOString() },
                    ]);
                    speakText(`${hoveredKey} dipilih. Tunjukkan jempol untuk tuang, atau buka telapak untuk batal.`);
                  }
                  dwellRef.current = { reagent: null, startTime: 0 };
                  currentDwellProgress = 0;
                  if (lastHoveredReagentRef.current !== null) {
                    lastHoveredReagentRef.current = null;
                    setHoveredReagent(null);
                  }
                }
              } else {
                dwellRef.current = { reagent: hoveredKey, startTime: Date.now() };
                currentDwellProgress = 0.05;
                if (lastHoveredReagentRef.current !== hoveredKey) {
                  lastHoveredReagentRef.current = hoveredKey;
                  setHoveredReagent(hoveredKey);
                }
              }
            } else {
              dwellRef.current = { reagent: null, startTime: 0 };
              currentDwellProgress = 0;
              if (lastHoveredReagentRef.current !== null) {
                lastHoveredReagentRef.current = null;
                setHoveredReagent(null);
              }
            }
          } else {
            dwellRef.current = { reagent: null, startTime: 0 };
            currentDwellProgress = 0;
            if (lastHoveredReagentRef.current !== null) {
              lastHoveredReagentRef.current = null;
              setHoveredReagent(null);
            }
          }

          // Update koordinat ujung telunjuk (landmark 8, belum dicermin) untuk kursor MejaLab
          if (landmarks[8]) {
            setTelunjukCoord({ x: landmarks[8].x, y: landmarks[8].y });
          }

          // Gambar overlay skeleton langsung di canvas (tanpa double-mirror karena wadah MejaLab sudah -scale-x-100)
          drawHandSkeleton(ctx, landmarks, canvas.width, canvas.height, classified, false, 0);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          setTelunjukCoord(null);
          if (handDetectedRef.current) {
            handDetectedRef.current = false;
            setHandDetected(false);
          }
          if (lastGestureTypeRef.current !== 'NONE') {
            lastGestureTypeRef.current = 'NONE';
            setActiveGesture({
              type: 'NONE',
              label: 'Tidak ada tangan',
              icon: '🔍',
              actionHint: 'Arahkan tangan ke depan kamera',
              confidence: 0
            });
          }
          dwellRef.current = { reagent: null, startTime: 0 };
          if (lastHoveredReagentRef.current !== null) {
            lastHoveredReagentRef.current = null;
            setHoveredReagent(null);
          }
          stabilizerRef.current.update('NONE');
        }
      }
    }
  }, []);

  const handleSelesaiPraktikumRef = useRef<() => void>(() => { });

  const handleGestureAction = (gesture: GestureType) => {
    const currentTahap = tahapEksperimenRef.current;
    const currentPrompt = promptZatRef.current;
    const currentBahan = bahanListRef.current;

    switch (gesture) {
      case 'THUMB_UP':
        if (currentPrompt) {
          if (currentBahan.length >= 3) {
            showPeringatan("Tabung sudah penuh! Maksimal 3 reagen.");
            return;
          }
          autoCaptureAndUploadGesture('Thumb_Up');
          tuangkanBahan(currentPrompt.nama);
        } else if (currentTahap === 'presisi' && !tampilkanDampakOrgan) {
          autoCaptureAndUploadGesture('Thumb_Up');
          setTampilkanDampakOrgan(true);
          speakText("Membuka analisis dampak fisiologis organ tubuh.");
        } else if (currentTahap === 'presisi' && tampilkanDampakOrgan) {
          autoCaptureAndUploadGesture('Thumb_Up');
          handleSelesaiPraktikumRef.current?.();
        }
        break;

      case 'OPEN_PALM':
        if (currentPrompt) {
          autoCaptureAndUploadGesture('Open_Palm');
          tolakBahan();
        }
        break;

      case 'PEACE':
        if (currentTahap === 'scan' && currentBahan.length > 0) {
          autoCaptureAndUploadGesture('Peace');
          turunkanKertasLakmus();
        }
        break;

      case 'FIST':
        if (currentTahap === 'prediksi_selesai') {
          autoCaptureAndUploadGesture('Fist');
          bukaPengukuranPresisi();
        }
        break;

      default:
        break;
    }
  };

  const loopAI = useCallback(async () => {
    if (!videoRef.current || !streamRef.current || interactionModeRef.current !== 'gesture') {
      return;
    }

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    // Throttle deteksi MediaPipe ke ~16 FPS (60ms) agar ringan di perangkat siswa
    if (now - lastLoopTimeRef.current >= 60) {
      try {
        if (
          videoRef.current.readyState >= 2 &&
          handsModelRef.current &&
          !isProcessingRef.current
        ) {
          isProcessingRef.current = true;
          lastLoopTimeRef.current = now;
          await handsModelRef.current.send({ image: videoRef.current });
          isProcessingRef.current = false;
        }
      } catch (e) {
        isProcessingRef.current = false;
      }
    }

    if (streamRef.current && interactionModeRef.current === 'gesture') {
      animRef.current = requestAnimationFrame(loopAI);
    }
  }, []);

  const matikanKamera = useCallback(() => {
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    setCameraActive(false);
    setHandDetected(false);
    stabilizerRef.current.reset();
  }, []);

  const aktifkanKamera = async () => {
    setCameraLoading(true);
    setCameraError(null);
    try {
      if (!navigator?.mediaDevices?.getUserMedia) {
        throw new Error("Perangkat atau peramban tidak mendukung akses kamera webcam.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user"
        }
      });
      streamRef.current = stream;
      setCameraActive(true);
      setCameraLoading(false);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().then(() => {
            loopAI();
          }).catch(console.error);
        }
      }, 250);
    } catch (err: any) {
      console.warn("Kamera tidak dapat diakses:", err);
      setCameraActive(false);
      setCameraLoading(false);
      let errMsg = "Kamera tidak dapat diakses atau izin ditolak. Mengalihkan ke Mode Manual.";
      if (err?.name === "NotAllowedError" || err?.name === "PermissionDeniedError") {
        errMsg = "Izin kamera ditolak. Silakan gunakan Mode Manual untuk menyelesaikan praktikum.";
      } else if (err?.name === "NotFoundError" || err?.name === "DevicesNotFoundError") {
        errMsg = "Kamera tidak ditemukan pada perangkat ini. Silakan gunakan Mode Manual.";
      }
      setCameraError(errMsg);
      setInteractionMode('manual');
      speakText("Kamera tidak dapat diakses. Anda dialihkan ke Mode Manual.");
    }
  };

  const gantiMode = (modeBaru: 'gesture' | 'manual') => {
    if (modeBaru === 'manual') {
      matikanKamera();
      setInteractionMode('manual');
      triggerAutosave({ interactionMode: 'manual' });
      speakText("Mode Manual aktif. Gunakan tombol dan klik untuk berinteraksi.");
    } else {
      setInteractionMode('gesture');
      setCameraError(null);
      triggerAutosave({ interactionMode: 'gesture' });
      speakText("Mode Gesture aktif.");
      aktifkanKamera();
    }
  };

  const onMediaPipeResultsRef = useRef(onMediaPipeResults);
  useEffect(() => {
    onMediaPipeResultsRef.current = onMediaPipeResults;
  }, [onMediaPipeResults]);

  useEffect(() => {
    let isMounted = true;

    const loadMediaPipeHands = async () => {
      if (typeof window === "undefined") return;
      try {
        if (!(window as any).Hands) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js";
            script.crossOrigin = "anonymous";
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("Gagal mengunduh skrip MediaPipe Hands"));
            document.head.appendChild(script);
          });
        }

        if ((window as any).Hands && isMounted) {
          const hands = new (window as any).Hands({
            locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
          });
          hands.setOptions({
            maxNumHands: 1,
            modelComplexity: 1,
            minDetectionConfidence: 0.65,
            minTrackingConfidence: 0.55
          });
          hands.onResults((results: any) => {
            if (onMediaPipeResultsRef.current) {
              onMediaPipeResultsRef.current(results);
            }
          });
          handsModelRef.current = hands;
        }
      } catch (e) {
        console.warn("MediaPipe Hands tidak dapat dimuat:", e);
      }
    };

    loadMediaPipeHands();

    const session = localStorage.getItem("virexa_student_session");
    if (session) {
      const parsed = JSON.parse(session);
      setStudentInfo(parsed);
      setStepStatus({
        identity: Boolean(parsed.nis && (parsed.nama || parsed.namaKelompok)),
        preTest: parsed.skorPretest !== undefined || parsed.preTestScore !== undefined,
        virtualLab: Boolean(parsed.labSelesai || parsed.virtualLabCompleted),
        jurnalRefleksi: Boolean(parsed.jurnalRefleksiSelesai || parsed.lkpdSubmitted),
        postTest: parsed.skorPosttest !== undefined || parsed.postTestScore !== undefined,
      });

      if (parsed.nis) {
        fetch(`/api/student/session?nis=${parsed.nis}`)
          .then((res) => res.json())
          .then((data) => {
            if (data?.progress) {
              const p = data.progress;
              setStepStatus({
                identity: true,
                preTest: p.preTestScore !== undefined,
                virtualLab: Boolean(p.virtualLabCompleted),
                jurnalRefleksi: Boolean(p.lkpdScore !== undefined),
                postTest: p.postTestScore !== undefined,
              });
            }
          })
          .catch((err) => console.warn("Sync virtual-lab session error:", err));
      }
    } else {
      router.push("/student/identity");
    }

    return () => {
      isMounted = false;
      matikanKamera();
    };
  }, [router, matikanKamera]);

  // HITUNGAN UPDATE ORGAN DAN WARNA CAMPURAN HINGGA 3 REAGEN
  useEffect(() => {
    if (!bahanList.length) {
      setWarnaCampuranHex('#BAE6FD');
      setPHCampuran(7.0);
      setGigiHealth(100);
      setLambungHealth(100);
      setGinjalHealth(100);
      return;
    }

    const data = bahanList.map(n => DAFTAR_BAHAN[n]).filter(Boolean);
    // Persamaan (3.1): Perhitungan pH campuran logaritmik (volume sama per bahan)
    // Δ = Σ(10^(-pHi) - 10^(pHi - 14)) / n
    // pH = -log10((Δ + sqrt(Δ² + 4 × 10^(-14))) / 2)
    const Kw = 1e-14;
    const delta = data.reduce((acc, curr) => {
      const h = Math.pow(10, -curr.pH);
      const oh = Math.pow(10, curr.pH - 14);
      return acc + (h - oh);
    }, 0) / data.length;
    const hMix = (delta + Math.sqrt(delta * delta + 4 * Kw)) / 2;
    const calculatedPH = Math.max(0, Math.min(14, -Math.log10(Math.max(hMix, 1e-14))));
    setPHCampuran(calculatedPH);
    setWarnaCampuranHex(campurWarna(data.map(d => d.warnaHex)));

    // Aturan IF-THEN berbasis pH campuran (selaras dengan laporan Bab III & Dawes, 2003)
    let tempGigi = 100;
    let tempLambung = 100;
    let tempGinjal = 100;

    if (calculatedPH < 5.5) tempGigi -= 30;       // Batas kritis demineralisasi email gigi (Dawes, 2003)
    if (calculatedPH < 3.5) tempLambung -= 25;    // Pengingat konseptual iritasi lambung
    if (calculatedPH < 3.0) tempGinjal -= 20;     // Pengingat konseptual regulasi ion ginjal

    setGigiHealth(Math.max(10, Math.min(100, tempGigi)));
    setLambungHealth(Math.max(10, Math.min(100, tempLambung)));
    setGinjalHealth(Math.max(10, Math.min(100, tempGinjal)));

  }, [bahanList]);

  const submitPrediksiSiswa = () => {
    if (!prediksiMerah || !prediksiBiru) return;
    setShowModalPrediksi(false);
    setTahapEksperimen('prediksi_selesai');

    let warnaBaruMerah = '#EF4444';
    let warnaBaruBiru = '#3B82F6';
    let evaluasiTeks = "";

    if (pHCampuran < 6.5) {
      warnaBaruMerah = '#EF4444';
      warnaBaruBiru = '#EF4444';
      evaluasiTeks = prediksiBiru === 'merah'
        ? "Benar! Campuran bersifat asam, lakmus biru menjadi merah."
        : "Kurang tepat. Campuran bersifat asam, sehingga lakmus biru berubah menjadi merah.";
    } else if (pHCampuran > 7.5) {
      warnaBaruMerah = '#3B82F6';
      warnaBaruBiru = '#3B82F6';
      evaluasiTeks = prediksiMerah === 'biru'
        ? "Benar! Campuran bersifat basa, lakmus merah menjadi biru."
        : "Kurang tepat. Campuran bersifat basa, sehingga lakmus merah berubah menjadi biru.";
    } else {
      warnaBaruMerah = '#EF4444';
      warnaBaruBiru = '#3B82F6';
      evaluasiTeks = (prediksiMerah === 'merah' && prediksiBiru === 'biru')
        ? "Benar! Campuran bersifat netral, kedua lakmus tidak berubah warna."
        : "Kurang tepat. Campuran bersifat netral, kedua lakmus mempertahankan warna aslinya.";
    }

    setWarnaLakmusMerah(warnaBaruMerah);
    setWarnaLakmusBiru(warnaBaruBiru);
    setEvaluasiTebakan(evaluasiTeks);

    // Autosave hasil prediksi lakmus
    triggerAutosave({
      litmusTest: {
        dilakukan: true,
        warnaMerahAkhir: warnaBaruMerah,
        warnaBiruAkhir: warnaBaruBiru,
        tebakanSiswaMerah: prediksiMerah,
        tebakanSiswaBiru: prediksiBiru,
        evaluasiTebakan: evaluasiTeks,
        waktuUji: new Date().toISOString(),
      },
    });

    speakText(evaluasiTeks + " Sekarang, kepalkan tanganmu ke kamera atau klik tombol untuk mengaduk.");
  };

  const resetTabungReaksi = () => {
    setBahanList([]);
    setPromptZat(null);
    setTahapEksperimen('scan');
    setKertasDiturunkan(false);
    setPrediksiMerah('');
    setPrediksiBiru('');
    setWarnaLakmusMerah('#EF4444');
    setWarnaLakmusBiru('#3B82F6');
    setGestureActionNotice(null);
    setIsPouring3D(false);
    setPouringReagent3D(null);
    setIsStirring3D(false);
    setSelected3DOrgan("none");
    setTampilkanDampakOrgan(false);

    triggerAutosave({
      reagentSequence: [],
      totalReagen: 0,
      simulatedPH: 7.0,
      litmusTest: {
        dilakukan: false,
        warnaMerahAkhir: '#EF4444',
        warnaBiruAkhir: '#3B82F6',
      },
    });

    speakText("Tabung reaksi dibersihkan. Silakan masukkan reagen baru.");
  };

  const handleDragStart = (e: React.DragEvent, namaBahan: string) => {
    e.dataTransfer.setData("text/plain", namaBahan);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const namaBahan = e.dataTransfer.getData("text/plain");
    if (namaBahan && DAFTAR_BAHAN[namaBahan]) {
      const item = DAFTAR_BAHAN[namaBahan];
      setPromptZat({ nama: namaBahan, pH: item.pH, senyawa: item.senyawaDominan, dampak: item.dampakTubuh, icon: item.icon });
      setSelectedReagentsHistory((prev) => [
        ...prev,
        { nama: namaBahan, pH: item.pH, waktuPilih: new Date().toISOString() },
      ]);
      speakText(`${namaBahan} dipilih. Konfirmasi dengan jempol atau klik tombol tuang.`);
    }
  };

  // Fungsi chatbot AI dinonaktifkan permanen

  const handleDownloadLembarHasil = () => {
    const raw = typeof window !== "undefined" ? localStorage.getItem("virexa_student_session") : null;
    const sData = raw ? JSON.parse(raw) : {};
    const namaSiswa = sData.nama || sData.namaKelompok || studentInfo?.nama || "Siswa VIREXA";
    const nisSiswa = sData.nis || studentInfo?.nis || "-";
    const kelasSiswa = sData.kelas || studentInfo?.kelas || "-";
    const sekolahSiswa = sData.sekolah || "SMP Negeri 8 Banda Aceh";
    const classCode = sData.classCode || sData.kodeSesi || "-";
    const academicYear = sData.academicYear || "2026/2027";
    const teacherName = sData.teacherName || "Guru Mata Pelajaran IPA";

    downloadLabReportPdf({
      namaSiswa,
      nisSiswa,
      kelasSiswa,
      sekolahSiswa,
      classCode,
      academicYear,
      teacherName,
      sessionId,
      bahanList: bahanList.map((nama) => ({
        nama,
        jenisZat: DAFTAR_BAHAN[nama]?.jenisZat || "-",
        pH: DAFTAR_BAHAN[nama]?.pH ?? 7.0,
      })),
      pHCampuran,
      warnaLakmusMerah,
      warnaLakmusBiru,
      evaluasiTebakan,
      gigiHealth,
      lambungHealth,
      ginjalHealth,
    });
  };

  const handleSelesaiPraktikum = async () => {
    const end = new Date().toISOString();

    // Simpan status selesai ke local storage sesi siswa
    const session = localStorage.getItem("virexa_student_session");
    if (session) {
      const parsed = JSON.parse(session);
      localStorage.setItem("virexa_student_session", JSON.stringify({
        ...parsed,
        labSelesai: true,
        pHCampuranAkhir: pHCampuran,
        bahanDicampur: bahanList,
        participantId,
        sessionId,
      }));
    }

    // Arsipkan aktivitas praktikum terstruktur S1
    await completeLabSession({
      participantId,
      sessionId,
      startTime: startTime || new Date().toISOString(),
      endTime: end,
      interactionMode,
      selectedReagents: selectedReagentsHistory,
      reagentSequence,
      totalReagen: bahanList.length,
      litmusTest: {
        dilakukan: tahapEksperimen !== 'scan',
        warnaMerahAkhir: warnaLakmusMerah,
        warnaBiruAkhir: warnaLakmusBiru,
        tebakanSiswaMerah: prediksiMerah,
        tebakanSiswaBiru: prediksiBiru,
        evaluasiTebakan,
        waktuUji: new Date().toISOString(),
      },
      simulatedPH: pHCampuran,
      organResponses: {
        gigiHealth,
        lambungHealth,
        ginjalHealth,
        gigiRusak: gigiHealth < 80,
        lambungIritasi: lambungHealth < 80,
        ginjalToksik: ginjalHealth < 80,
      },
      status: "completed",
    });

    // Simpan data observasi ke LKPD MongoDB & Tandai Selesai di Sesi
    try {
      const studentSession = localStorage.getItem("virexa_student_session");
      const sData = studentSession ? JSON.parse(studentSession) : {};

      localStorage.setItem("virexa_student_session", JSON.stringify({
        ...sData,
        labSelesai: true,
        virtualLabCompleted: true,
      }));
      setStepStatus((prev) => ({ ...prev, virtualLab: true }));

      await fetch("/api/student/lkpd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nis: sData.nis || participantId,
          sessionId,
          observationData: [{
            sampleName: bahanList.join(" + ") || "Sampel Larutan",
            phValue: pHCampuran,
            litmusRed: warnaLakmusMerah,
            litmusBlue: warnaLakmusBiru,
            nature: pHCampuran < 6.5 ? "Asam" : pHCampuran > 7.5 ? "Basa" : "Netral",
            colorResult: warnaCampuranHex
          }]
        })
      });
    } catch (e) {
      console.warn("Gagal sinkron LKPD ke server:", e);
    }

    router.push("/student/jurnal-refleksi");
  };
  handleSelesaiPraktikumRef.current = handleSelesaiPraktikum;

  const handleMejaStateChange = useCallback((snap: MejaLabStateSnapshot) => {
    setBahanList(snap.bahanNames);
    if (snap.pH !== null) {
      setPHCampuran(snap.pH);
      setTahapEksperimen("presisi");
    } else if (snap.lakmusDiuji) {
      setTahapEksperimen("prediksi_selesai");
    } else {
      setTahapEksperimen("scan");
    }
    setWarnaLakmusMerah(snap.warnaLakmusMerah);
    setWarnaLakmusBiru(snap.warnaLakmusBiru);
    setGigiHealth(snap.gigiHealth);
    setLambungHealth(snap.lambungHealth);
    setGinjalHealth(snap.ginjalHealth);
    if (snap.bahanNames.length > 0 && snap.tuang) {
      const seq = snap.bahanNames.map((nama, idx) => ({
        reagen: nama,
        urutan: idx + 1,
        waktuDituang: new Date().toISOString(),
      }));
      setReagentSequence(seq);
      triggerAutosave({
        reagentSequence: seq,
        totalReagen: seq.length,
        simulatedPH: snap.pH ?? pHCampuran,
        litmusTest: {
          dilakukan: snap.lakmusDiuji,
          warnaMerahAkhir: snap.warnaLakmusMerah,
          warnaBiruAkhir: snap.warnaLakmusBiru,
          waktuUji: new Date().toISOString(),
        },
        organResponses: {
          gigiHealth: snap.gigiHealth,
          lambungHealth: snap.lambungHealth,
          ginjalHealth: snap.ginjalHealth,
          gigiRusak: snap.gigiHealth < 80,
          lambungIritasi: snap.lambungHealth < 80,
          ginjalToksik: snap.ginjalHealth < 80,
        },
      });
    }
  }, [pHCampuran, triggerAutosave]);

  const handleMejaGestureExecuted = useCallback(
    (g: Exclude<MejaGesture, null>) => {
      const mapToSeq: Record<Exclude<MejaGesture, null>, "POINTING" | "THUMB_UP" | "OPEN_PALM" | "PEACE" | "FIST"> = {
        point: "POINTING",
        thumb: "THUMB_UP",
        palm: "OPEN_PALM",
        peace: "PEACE",
        fist: "FIST",
      };
      const label = mapToSeq[g];
      flushGestureSequence(label);
      autoCaptureAndUploadGesture(label);
    },
    [flushGestureSequence, autoCaptureAndUploadGesture]
  );

  const mejaGesture: MejaGesture =
    activeGesture.type === "POINTING"
      ? "point"
      : activeGesture.type === "THUMB_UP"
      ? "thumb"
      : activeGesture.type === "OPEN_PALM"
      ? "palm"
      : activeGesture.type === "PEACE"
      ? "peace"
      : activeGesture.type === "FIST"
      ? "fist"
      : null;

  return (
    <div className="h-screen bg-gradient-to-br from-indigo-50 via-slate-50 to-emerald-50 text-[#0b1c30] flex flex-col font-sans selection:bg-indigo-200 selection:text-indigo-900 overflow-hidden">
      {/* Fallback rendering agar variabel digunakan */}
      {studentInfo && <div className="hidden">{studentInfo.nama}</div>}

      <style>{`
        @keyframes scan {
          0% { top: 0%; }
          50% { top: 100%; }
          100% { top: 0%; }
        }
        @keyframes bubble {
          0% { transform: translateY(0px) scale(1); opacity: 0; }
          50% { opacity: 0.8; }
          100% { transform: translateY(-70px) scale(0.8); opacity: 0; }
        }
        .liquid-bubble {
          position: absolute;
          background: rgba(255, 255, 255, 0.4);
          border-radius: 50%;
          animation: bubble 2s infinite ease-in;
        }
      `}</style>

      {/* Top Navigation Bar */}
      <header className="flex justify-between items-center w-full px-6 py-2.5 z-50 bg-white/80 backdrop-blur-md border-b border-indigo-100 shadow-sm shrink-0">
        <div className="flex items-center gap-2 hover:scale-102 transition-transform cursor-pointer" onClick={() => router.push("/")}>
          <img src="/images/virexa-logo.png" alt="VIREXA Logo" className="h-10 w-auto object-contain" />
        </div>

        {/* KONTROL KAMERA & STATUS MODE GESTURE (100% HAND GESTURE, TANPA MODE MANUAL) */}
        <div className="flex items-center gap-2 bg-indigo-50/90 px-3 py-1.5 rounded-2xl border border-indigo-200/80 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-black text-indigo-700">
            <Hand className="w-3.5 h-3.5" />
            <span>Mode Gesture (MediaPipe 21 Keypoints)</span>
          </div>
          <button
            type="button"
            onClick={() => (cameraActive ? matikanKamera() : aktifkanKamera())}
            className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-all ${cameraActive
                ? "bg-rose-500 hover:bg-rose-600 text-white"
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
              }`}
          >
            {cameraActive ? "Matikan Kamera" : "Aktifkan Kamera"}
          </button>
        </div>

        {/* STATUS BAR PENYIMPANAN & PROFIL */}
        <div className="flex items-center gap-3">

          {/* INDIKATOR STATUS PENYIMPANAN S1 (AUTOSAVE STATUS) */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black border shadow-sm transition-all">
            {syncStatus === 'synced' && (
              <span className="bg-emerald-50 text-emerald-700 border-emerald-200 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <Cloud className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tersimpan (Otomatis)</span>
              </span>
            )}
            {syncStatus === 'saving' && (
              <span className="bg-amber-50 text-amber-700 border-amber-200 flex items-center gap-1">
                <RefreshCw className="w-3.5 h-3.5 text-amber-600 animate-spin" />
                <span>Menyimpan...</span>
              </span>
            )}
            {syncStatus === 'offline' && (
              <span className="bg-slate-100 text-slate-700 border-slate-300 flex items-center gap-1">
                <CloudOff className="w-3.5 h-3.5 text-slate-500" />
                <span>Offline (Tersimpan Lokal)</span>
              </span>
            )}
          </div>

          {/* INDIKATOR STATUS SINKRONISASI DATABASE SERVER */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Tersimpan ke Server</span>
          </div>

          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-md">
            <User className="h-4 w-4" />
          </div>
        </div>
      </header>

      {/* Floating Top Stepper Bar (Pengganti Sidebar Kiri agar Layar Lab 3D 100% Luas) */}
      <div className="w-full bg-white/60 backdrop-blur-md border-b border-indigo-100/70 shrink-0 z-30">
        <StudentTopStepper activeStep="virtualLab" stepStatus={stepStatus} hasSession={true} compact />
      </div>

      <div className="flex flex-1 relative overflow-hidden">
        {/* Main Work Bench Canvas (Full-Width tanpa Sidebar Kiri) */}
        <main className="flex-1 p-3 sm:p-4 flex flex-col relative h-full w-full overflow-hidden">

          {/* PRA-LAB MULTIMEDIA STORYBOARD */}
          {!labTerbuka ? (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 rounded-[32px] p-4 sm:p-6 shadow-2xl relative overflow-hidden border-4 border-slate-800">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-20" />

              <div className="max-w-2xl w-full bg-white/95 backdrop-blur-md p-6 rounded-3xl shadow-2xl border border-white/20 flex flex-col items-center relative z-10">
                <div className="text-center mb-3">
                  <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-black uppercase tracking-wider mb-1">
                    🎬 Fase Pra-Praktikum: Pengantar Kasus Organik
                  </span>
                  <h2 className="text-sm sm:text-base font-black text-slate-900">
                    Misi 1: Menonton Kisah Misteri Penyakit Andi
                  </h2>
                </div>
                <div className="w-full relative aspect-video bg-slate-900 rounded-2xl overflow-hidden shadow-inner border border-slate-200">
                  <video
                    ref={videoCeritaRef}
                    src="/audio/cerita-andi.mp4"
                    poster="/images/thumbnail-pesta-ulang-tahun.png"
                    className="w-full h-full object-cover"
                    playsInline
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                    onEnded={() => {
                      setMediaPlaying(false);
                      setMediaFinished(true);
                    }}
                  />
                  {/* Progress Bar Video */}
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-3 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full transition-all"
                        style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-mono text-white/80">{Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, '0')}</span>
                  </div>

                  {/* Tombol Play Besar Tengah Layar */}
                  {!mediaPlaying && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px]">
                      <button
                        onClick={() => {
                          if (videoCeritaRef.current) {
                            mainkanIntroFuturistikBrowser(() => {
                              if (videoCeritaRef.current) {
                                videoCeritaRef.current.playbackRate = mediaSpeed;
                                videoCeritaRef.current.play();
                                setMediaPlaying(true);
                              }
                            });
                          }
                        }}
                        className="w-14 h-14 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-xl border-4 border-indigo-200 hover:scale-105 active:scale-95 transition-all"
                      >
                        <Play className="w-6 h-6 fill-white ml-0.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* AREA SUBTITLE RUNNING TEXT */}
                <div className="w-full my-4 bg-slate-900 text-indigo-100 text-center min-h-[50px] p-3 rounded-xl border border-indigo-950 shadow-inner flex items-center justify-center">
                  <p className="text-[11px] font-bold leading-relaxed tracking-wide text-indigo-200">
                    💬 {currentSubtitle}
                  </p>
                </div>

                {/* KONTROL DAN ALUR LANJUT */}
                <div className="flex flex-col items-center gap-3 w-full">
                  <div className="flex items-center gap-3">
                    {mediaPlaying && (
                      <button
                        onClick={() => {
                          if (videoCeritaRef.current) {
                            videoCeritaRef.current.pause();
                            setMediaPlaying(false);
                          }
                        }}
                        className="px-4 py-1.5 bg-amber-500 text-white font-extrabold text-[10px] rounded-lg shadow-md flex items-center gap-1"
                      >
                        <Pause className="w-3.5 h-3.5" /> Jeda Tayangan
                      </button>
                    )}

                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
                      <span className="text-[9px] font-black text-slate-400 px-2 uppercase tracking-wider">Speed:</span>
                      <button onClick={() => { setMediaSpeed(0.75); if (videoCeritaRef.current) videoCeritaRef.current.playbackRate = 0.75; }} className={`px-2 py-0.5 text-[9px] font-black rounded-md transition-all ${mediaSpeed === 0.75 ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>0.75x 🐢</button>
                      <button onClick={() => { setMediaSpeed(1); if (videoCeritaRef.current) videoCeritaRef.current.playbackRate = 1; }} className={`px-2 py-0.5 text-[9px] font-black rounded-md transition-all ${mediaSpeed === 1 ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>1.0x</button>
                      <button onClick={() => { setMediaSpeed(1.5); if (videoCeritaRef.current) videoCeritaRef.current.playbackRate = 1.5; }} className={`px-2 py-0.5 text-[9px] font-black rounded-md transition-all ${mediaSpeed === 1.5 ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>1.5x ⚡</button>
                    </div>
                  </div>

                  <button
                    disabled={!mediaFinished}
                    onClick={() => {
                      setLabTerbuka(true);
                      if (interactionMode === 'gesture') {
                        aktifkanKamera();
                      }
                    }}
                    className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-md ${mediaFinished ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:opacity-95 shadow-emerald-100' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
                  >
                    Masuk Meja Eksperimen Virtual 🚀
                  </button>

                  <button
                    onClick={() => {
                      setLabTerbuka(true);
                      if (interactionMode === 'gesture') {
                        aktifkanKamera();
                      }
                    }}
                    className="text-[10px] text-slate-400 hover:text-indigo-600 font-bold transition-colors underline decoration-dotted"
                  >
                    (Bypass: Langsung Lewati Video Pengantar)
                  </button>
                </div>
              </div>
            </div>
          ) : (

            // EXPERIMENTATION WORKBENCH UTAMA
            <>
              {/* BANNER NOTIFIKASI PERINGATAN / AKSI */}
              {peringatanLab && (
                <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[250] bg-rose-600 text-white px-4 py-2 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-black animate-bounce border-2 border-rose-300">
                  <AlertTriangle className="w-4 h-4 text-amber-300" />
                  <span>{peringatanLab}</span>
                </div>
              )}

              {gestureActionNotice && (
                <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[250] bg-emerald-600 text-white px-4 py-2 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-black animate-[fadeIn_0.2s_ease-out] border-2 border-emerald-300">
                  <Check className="w-4 h-4 text-emerald-200" />
                  <span>{gestureActionNotice}</span>
                </div>
              )}

              {/* MODAL POP-UP PREDIKSI LAKMUS INTERAKTIF (VISUAL RAMAH ANAK SMP) */}
              {showModalPrediksi && (
                <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-[200] flex items-center justify-center p-4 overflow-y-auto">
                  <div className="bg-white rounded-[32px] p-5 sm:p-6 max-w-lg w-full shadow-2xl border-2 border-indigo-100 text-center animate-[fadeIn_0.25s_ease-out] my-auto">
                    {/* Header & Mini Visual Tabung + 2 Kertas Lakmus */}
                    <div className="flex items-center justify-center gap-4 mb-3">
                      <div className="relative w-14 h-20 bg-slate-100 rounded-b-2xl border-2 border-slate-300 overflow-hidden flex flex-col justify-end shadow-inner shrink-0">
                        <div
                          className="w-full h-11 transition-all"
                          style={{ backgroundColor: warnaCampuranHex || "#BAE6FD" }}
                        />
                        {/* Strip Lakmus Merah */}
                        <div className="absolute top-1 left-2.5 w-3 h-12 rounded-b bg-rose-500 border border-white/70 shadow-sm flex items-end justify-center pb-0.5">
                          <span className="text-[7px] font-black text-white">M</span>
                        </div>
                        {/* Strip Lakmus Biru */}
                        <div className="absolute top-1 right-2.5 w-3 h-12 rounded-b bg-blue-500 border border-white/70 shadow-sm flex items-end justify-center pb-0.5">
                          <span className="text-[7px] font-black text-white">B</span>
                        </div>
                      </div>
                      <div className="text-left">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase tracking-wider mb-1">
                          Uji Kertas Lakmus
                        </span>
                        <h3 className="text-lg font-black text-slate-900 leading-tight">
                          Tebak Warna Kertas Lakmus!
                        </h3>
                        <p className="text-[11px] text-slate-600 font-semibold mt-0.5">
                          Campuran: <span className="text-indigo-700">{bahanList.join(" + ")}</span>
                        </p>
                      </div>
                    </div>

                    {/* Panduan Mini IPA SMP agar langsung paham */}
                    <div className="grid grid-cols-3 gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl p-2 mb-4 text-[10px]">
                      <div className="bg-rose-50 border border-rose-200 rounded-xl p-1.5">
                        <div className="font-black text-rose-700">🍋 ASAM</div>
                        <div className="text-slate-600 font-medium">Biru → <strong className="text-rose-600">Merah</strong></div>
                      </div>
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-1.5">
                        <div className="font-black text-blue-700">🧂 BASA</div>
                        <div className="text-slate-600 font-medium">Merah → <strong className="text-blue-600">Biru</strong></div>
                      </div>
                      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-1.5">
                        <div className="font-black text-emerald-700">💧 NETRAL</div>
                        <div className="text-slate-600 font-medium">Warna <strong>Tetap</strong></div>
                      </div>
                    </div>

                    <div className="space-y-3 text-left mb-5">
                      {/* Pertanyaan 1: Lakmus Merah */}
                      <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-2xl">
                        <label className="text-xs font-extrabold text-slate-800 flex items-center gap-2 mb-2">
                          <span className="inline-block w-3 h-5 rounded-sm bg-rose-500 border border-rose-700/30" />
                          <span>1. Kertas Lakmus <span className="text-rose-600">MERAH</span> setelah dicelup akan:</span>
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setPrediksiMerah("merah")}
                            className={`py-2.5 px-3 text-xs font-extrabold rounded-xl border-2 flex items-center justify-center gap-2 transition-all ${prediksiMerah === "merah"
                                ? "bg-rose-600 text-white border-rose-700 shadow-md scale-[1.02]"
                                : "bg-white text-slate-700 border-slate-200 hover:border-rose-300"
                              }`}
                          >
                            <span className="flex items-center gap-1">
                              <span className="w-2.5 h-4 rounded-sm bg-rose-500 border border-white/60" />
                              <span>→</span>
                              <span className="w-2.5 h-4 rounded-sm bg-rose-500 border border-white/60" />
                            </span>
                            <span>Tetap MERAH</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPrediksiMerah("biru")}
                            className={`py-2.5 px-3 text-xs font-extrabold rounded-xl border-2 flex items-center justify-center gap-2 transition-all ${prediksiMerah === "biru"
                                ? "bg-blue-600 text-white border-blue-700 shadow-md scale-[1.02]"
                                : "bg-white text-slate-700 border-slate-200 hover:border-blue-300"
                              }`}
                          >
                            <span className="flex items-center gap-1">
                              <span className="w-2.5 h-4 rounded-sm bg-rose-500 border border-white/60" />
                              <span>→</span>
                              <span className="w-2.5 h-4 rounded-sm bg-blue-500 border border-white/60" />
                            </span>
                            <span>Jadi BIRU</span>
                          </button>
                        </div>
                      </div>

                      {/* Pertanyaan 2: Lakmus Biru */}
                      <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-2xl">
                        <label className="text-xs font-extrabold text-slate-800 flex items-center gap-2 mb-2">
                          <span className="inline-block w-3 h-5 rounded-sm bg-blue-500 border border-blue-700/30" />
                          <span>2. Kertas Lakmus <span className="text-blue-600">BIRU</span> setelah dicelup akan:</span>
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setPrediksiBiru("biru")}
                            className={`py-2.5 px-3 text-xs font-extrabold rounded-xl border-2 flex items-center justify-center gap-2 transition-all ${prediksiBiru === "biru"
                                ? "bg-blue-600 text-white border-blue-700 shadow-md scale-[1.02]"
                                : "bg-white text-slate-700 border-slate-200 hover:border-blue-300"
                              }`}
                          >
                            <span className="flex items-center gap-1">
                              <span className="w-2.5 h-4 rounded-sm bg-blue-500 border border-white/60" />
                              <span>→</span>
                              <span className="w-2.5 h-4 rounded-sm bg-blue-500 border border-white/60" />
                            </span>
                            <span>Tetap BIRU</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPrediksiBiru("merah")}
                            className={`py-2.5 px-3 text-xs font-extrabold rounded-xl border-2 flex items-center justify-center gap-2 transition-all ${prediksiBiru === "merah"
                                ? "bg-rose-600 text-white border-rose-700 shadow-md scale-[1.02]"
                                : "bg-white text-slate-700 border-slate-200 hover:border-rose-300"
                              }`}
                          >
                            <span className="flex items-center gap-1">
                              <span className="w-2.5 h-4 rounded-sm bg-blue-500 border border-white/60" />
                              <span>→</span>
                              <span className="w-2.5 h-4 rounded-sm bg-rose-500 border border-white/60" />
                            </span>
                            <span>Jadi MERAH</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!prediksiMerah || !prediksiBiru}
                      onClick={submitPrediksiSiswa}
                      className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-xl shadow-indigo-100 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Cek Hasil Perubahan Kertas Lakmus</span>
                    </button>
                  </div>
                </div>
              )}

              {/* MEJA LAB VIRTUAL 3 KOLOM (KAMERA+TABUNG | RAK 13 BOTOL | MONITOR ORGAN) */}
              <div className="w-full h-full relative z-10 overflow-hidden">
                <MejaLab
                  camera={
                    <>
                      <video ref={videoRef} playsInline muted autoPlay />
                      <canvas ref={canvasRef} className="pointer-events-none z-10" />
                    </>
                  }
                  gesture={mejaGesture}
                  telunjuk={telunjukCoord}
                  handDetected={handDetected}
                  organ3D={(phVal) => (
                    <AnatomyMonitor3D
                      gigiHealth={gigiHealth}
                      lambungHealth={lambungHealth}
                      ginjalHealth={ginjalHealth}
                      pHCampuran={phVal ?? pHCampuran}
                      tahapEksperimen="presisi"
                    />
                  )}
                  onStateChange={handleMejaStateChange}
                  onGestureExecuted={handleMejaGestureExecuted}
                  onDownloadPdf={handleDownloadLembarHasil}
                  onFinishLab={handleSelesaiPraktikum}
                />
              </div>
            </>
          )}

        </main>
      </div>

      {/* MODAL GALERI FOTO GESTUR & DOWNLOAD SATUAN (JPG) ATAU SEMUA (ZIP) */}
      {showGalleryModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 max-w-4xl w-full shadow-2xl border border-indigo-100 flex flex-col gap-4 my-auto max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                  <Camera className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <h3 className="text-base font-black text-slate-900">
                    Galeri Foto Gestur Praktikum
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Total: <strong className="text-indigo-600">{galleryImages.length} foto</strong> tersimpan di memori perangkat
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadZipSemua}
                  disabled={galleryImages.length === 0 || isExportingZip}
                  className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md hover:from-emerald-700 hover:to-teal-700 transition-all disabled:opacity-40"
                  title="Unduh seluruh foto dalam satu file ZIP"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isExportingZip ? "Membuat ZIP..." : "Download Semua (ZIP)"}</span>
                </button>
                <button
                  onClick={() => setShowGalleryModal(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 text-lg font-bold"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Body / Image Grid */}
            <div className="flex-1 overflow-y-auto p-1">
              {galleryImages.length === 0 ? (
                <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center">
                  <Camera className="w-12 h-12 text-slate-300 mb-2 animate-bounce" />
                  <p className="font-bold text-sm text-slate-600">Belum ada foto yang tertangkap</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm">
                    Lakukan gestur (Index Pointing, Thumb Up, Peace, Fist) atau klik tombol "Snapshot Foto" di atas kamera.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {galleryImages.map((img, idx) => {
                    const imgUrl = URL.createObjectURL(img.imageBlob);
                    return (
                      <div
                        key={img.id || idx}
                        className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow group"
                      >
                        <div className="relative aspect-video bg-slate-900 overflow-hidden">
                          <img
                            src={imgUrl}
                            alt={img.filename}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-slate-950/80 backdrop-blur-md text-[9px] font-black text-emerald-400 border border-emerald-500/30">
                            {img.gestureLabel}
                          </span>
                        </div>
                        <div className="p-2.5 flex flex-col justify-between flex-1 gap-1.5 text-left">
                          <div>
                            <span className="text-[10px] font-bold text-slate-800 line-clamp-1 block" title={img.filename}>
                              {img.filename}
                            </span>
                            <span className="text-[8.5px] text-slate-400">
                              {new Date(img.timestamp).toLocaleTimeString("id-ID")}
                            </span>
                          </div>
                          <button
                            onClick={() => downloadSatuGambar(img)}
                            className="w-full py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-colors border border-indigo-200"
                            title="Unduh file JPG foto ini"
                          >
                            <Download className="w-3 h-3 text-indigo-600" />
                            <span>Unduh JPG</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 shrink-0">
              <span>Format folder ZIP otomatis kompatibel dengan PyTorch ImageFolder</span>
              <button
                onClick={() => { setShowGalleryModal(false); router.push("/student/dataset-recording"); }}
                className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1"
              >
                <span>Buka Dataset Studio S2 Lengkap →</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
