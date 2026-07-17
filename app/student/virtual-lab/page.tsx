"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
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
  Info
} from "lucide-react";

// Struktur 14 Bahan Praktikum Kimia Organ VIREXA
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
  'Susu Sapi':       { nama: 'Susu Sapi',        warnaHex: '#F3F4F6', pH: 6.6, aman: true,  icon: '🥛', jenisZat: 'Asam', senyawaDominan: 'Kasein, Laktosa, Ca²⁺', dampakTubuh: 'Aman dikonsumsi sehari-hari.', warnaCampuran: 'rgba(243,244,246,0.95)', hipotesis: 'pH susu ≈ 6.6 karena mengandung asam laktat ringan.' },
  'Cuka Apel':       { nama: 'Cuka Apel',        warnaHex: '#F59E0B', pH: 3.2, aman: false, icon: '🍎', jenisZat: 'Asam',    senyawaDominan: 'CH₃COOH (Asam Asetat)', dampakTubuh: 'Merusak email gigi dan lapisan lambung.', warnaCampuran: 'rgba(245,158,11,0.7)', hipotesis: 'pH cuka ≈ 3.2 karena asam asetat melepas banyak ion H⁺.' },
  'Minuman Cola':    { nama: 'Minuman Cola',      warnaHex: '#7F1D1D', pH: 2.5, aman: false, icon: '🥤', jenisZat: 'Asam', senyawaDominan: 'H₃PO₄ + CO₂', dampakTubuh: 'Merangsang peningkatan sekresi asam lambung.', warnaCampuran: 'rgba(127,29,29,0.75)', hipotesis: 'pH cola ≈ 2.5 karena adanya asam fosfat.' },
  'Yogurt':        { nama: 'Yogurt Fermentasi', warnaHex: '#FEF3C7', pH: 4.0, aman: true,  icon: '🍦', jenisZat: 'Asam',  senyawaDominan: 'Asam Laktat', dampakTubuh: 'Probiotik baik untuk mikroflora usus.', warnaCampuran: 'rgba(254,243,199,0.9)', hipotesis: 'pH yogurt ≈ 4.0 akibat fermentasi bakteri baik.' },
  'Air Kelapa':    { nama: 'Air Kelapa',        warnaHex: '#0ea5e9', pH: 6.2, aman: true,  icon: '🥥', jenisZat: 'Asam', senyawaDominan: 'Elektrolit K⁺, Na⁺', dampakTubuh: 'Menghidrasi cairan tubuh dengan baik.', warnaCampuran: 'rgba(14,165,233,0.85)', hipotesis: 'pH air kelapa netral karena kaya mineral alkali.' },
  'Air Murni':     { nama: 'Air Murni',         warnaHex: '#BAE6FD', pH: 7.0, aman: true,  icon: '💧', jenisZat: 'Netral',        senyawaDominan: 'H₂O', dampakTubuh: 'Sangat aman dan vital bagi kerja ginjal.', warnaCampuran: 'rgba(186,230,253,0.7)', hipotesis: 'pH air murni = 7.0 karena ion H⁺ dan OH⁻ seimbang sempurna.' },
  'Baking Soda':   { nama: 'Baking Soda',       warnaHex: '#E2E8F0', pH: 9.0, aman: true,  icon: '🧂', jenisZat: 'Basa',   senyawaDominan: 'NaHCO₃ (Natrium Bikarbonat)', dampakTubuh: 'Membantu meredakan asam lambung berlebih.', warnaCampuran: 'rgba(226,232,240,0.85)', hipotesis: 'pH baking soda ≈ 9.0 karena senyawa bikarbonat menangkap ion hidrogen.' },
  'Boraks':        { nama: 'Boraks Pengawet',   warnaHex: '#CBD5E1', pH: 9.5, aman: false, icon: '📦', jenisZat: 'Basa',     senyawaDominan: 'Na₂B₄O₇·10H₂O', dampakTubuh: 'Toksik! Akumulasi zat merusak ginjal dan hati.', warnaCampuran: 'rgba(203,213,225,0.9)', hipotesis: 'pH boraks tinggi karena hidrolisis garam basa kuat.' },
  'Saos':          { nama: 'Saos Sambal',       warnaHex: '#EF4444', pH: 3.8, aman: false, icon: '🌶️', jenisZat: 'Asam',   senyawaDominan: 'Asam Sitrat & Cuka', dampakTubuh: 'Konsumsi berlebih memicu gastritis/lambung perih.', warnaCampuran: 'rgba(239,68,68,0.8)', hipotesis: 'pH saos ≈ 3.8 akibat asam organik pengawet rasa.' },
  'Aspartame':     { nama: 'Aspartame',         warnaHex: '#F8FAFC', pH: 5.5, aman: true,  icon: '🍬', jenisZat: 'Asam',   senyawaDominan: 'Pemanis Ester', dampakTubuh: 'Aman dikonsumsi dalam batas wajar.', warnaCampuran: 'rgba(248,250,252,0.9)', hipotesis: 'pH aspartame cenderung asam ringan dalam larutan air.' },
  'Tomat':         { nama: 'Tomat Segar',       warnaHex: '#FCA5A5', pH: 4.3, aman: true,  icon: '🍅', jenisZat: 'Asam',   senyawaDominan: 'Asam Sitrat', dampakTubuh: 'Kaya vitamin C, sehat melindungi mukosa usus.', warnaCampuran: 'rgba(252,165,165,0.85)', hipotesis: 'pH tomat berkisar 4.3 karena asam sitrat alami.' },
  'Daging':        { nama: 'Ekstrak Daging',    warnaHex: '#F87171', pH: 5.6, aman: true,  icon: '🥩', jenisZat: 'Asam',   senyawaDominan: 'Asam Amino', dampakTubuh: 'Sumber protein tinggi pembentuk sel.', warnaCampuran: 'rgba(248,113,113,0.85)', hipotesis: 'pH daging sekitar 5.6 dipengaruhi protein amino.' },
  'Tahu':          { nama: 'Air Tahu',          warnaHex: '#FFFBEB', pH: 6.0, aman: true,  icon: '⬜', jenisZat: 'Asam',   senyawaDominan: 'Protein Kedelai', dampakTubuh: 'Sangat aman dan ramah untuk ginjal.', warnaCampuran: 'rgba(255,251,235,0.9)', hipotesis: 'pH tahu mendekati netral berkat kandungan protein kedelai.' },
  'Green Tea':     { nama: 'Green Tea',         warnaHex: '#A7F3D0', pH: 6.0, aman: true,  icon: '🍵', jenisZat: 'Asam',   senyawaDominan: 'Katekin & Antioksidan', dampakTubuh: 'Kaya antioksidan, baik melindungi ginjal.', warnaCampuran: 'rgba(167,243,208,0.85)', hipotesis: 'pH teh hijau sekitar 6.0 karena katekin organik.' }
};

const MODEL_URL = "https://teachablemachine.withgoogle.com/models/zgMrK9Ovj/";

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
  const [studentInfo, setStudentInfo] = useState<{ nama: string; kelas: string } | null>(null);

  // --- STATE AUDIO PRE-PRACTICUM ---
  const [labTerbuka, setLabTerbuka] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioFinished, setAudioFinished] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState<number>(1); 
  const [statusTeksAudio, setStatusTeksAudio] = useState<string>("Klik tombol PLAY untuk memulai simulasi!");

  const [mode, setMode] = useState<'camera' | 'dragdrop'>('camera');
  const [cameraActive, setCameraActive] = useState(false);
  const [aiPrediction, setAiPrediction] = useState('Menunggu Reagen...');
  const [gesturePrediction, setGesturePrediction] = useState('Tidak ada gestur');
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

  const [promptZat, setPromptZat] = useState<{ nama: string; pH: number; senyawa: string; dampak: string; icon: string } | null>(null);

  const promptZatRef = useRef(promptZat);
  const tahapEksperimenRef = useRef(tahapEksperimen);
  const bahanListRef = useRef(bahanList);
  
  useEffect(() => { promptZatRef.current = promptZat; }, [promptZat]);
  useEffect(() => { tahapEksperimenRef.current = tahapEksperimen; }, [tahapEksperimen]);
  useEffect(() => { bahanListRef.current = bahanList; }, [bahanList]);

  const [gigiHealth, setGigiHealth] = useState(100);
  const [lambungHealth, setLambungHealth] = useState(100);
  const [ginjalHealth, setGinjalHealth] = useState(100);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    { role: 'assistant', text: 'Halo! Saya VirexaBot AI 🤖. Tanyakan efek organ atau pH zat di sini!' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const modelRef = useRef<any>(null); 
  const handsModelRef = useRef<any>(null); 
  const animRef = useRef<number | null>(null);
  const lastScannedRef = useRef<string | null>(null);
  const lastGestureTimeRef = useRef<number>(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      window.speechSynthesis.speak(utterance);
    }
  };

  const mainkanIntroFuturistikBrowser = (callback: () => void) => {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) {
      callback();
      return;
    }
    setStatusTeksAudio("⚡ Menyambungkan Sistem VIREXA Lab...");
    setAudioPlaying(true);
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
    }, 1800);
  };

  const putarAudioCeritaAwal = () => {
    if (audioRef.current) {
      if (audioPlaying) {
        audioRef.current.pause();
        setAudioPlaying(false);
        setStatusTeksAudio("Audio dijeda.");
      } else {
        mainkanIntroFuturistikBrowser(() => {
          setStatusTeksAudio("📢 Suara guru: Memulai Kisah Misteri Andi...");
          if (audioRef.current) {
            audioRef.current.playbackRate = audioSpeed;
            audioRef.current.play().then(() => {
              setAudioPlaying(true);
            }).catch((err) => {
              console.error("Gagal memutar m4a:", err);
              setStatusTeksAudio("Sistem Aktif! (File audio cerita disimulasikan).");
              setAudioFinished(true); 
            });
          }
        });
      }
    }
  };

  const ubahKecepatanAudio = (speed: number) => {
    setAudioSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  // INITIAL LOAD LAB LIBRARIES
  useEffect(() => {
    const loadLibrariesAndModel = async () => {
      if (typeof window !== "undefined") {
        try {
          if (!(window as any).tf) {
            await new Promise<void>((resolve, reject) => {
              const script = document.createElement("script");
              script.src = "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@3.18.0/dist/tf.min.js";
              script.onload = () => resolve();
              script.onerror = () => reject(new Error("Gagal mengunduh TFJS"));
              document.head.appendChild(script);
            });
          }
          if (!(window as any).tmImage) {
            await new Promise<void>((resolve, reject) => {
              const script = document.createElement("script");
              script.src = "https://cdn.jsdelivr.net/npm/@teachablemachine/image@0.8.5/dist/teachablemachine-image.min.js";
              script.onload = () => resolve();
              script.onerror = () => reject(new Error("Gagal mengunduh TM"));
              document.head.appendChild(script);
            });
          }
          const tmImage = (window as any).tmImage;
          if (tmImage) {
            modelRef.current = await tmImage.load(`${MODEL_URL}model.json`, `${MODEL_URL}metadata.json`);
          }

          if (!(window as any).Hands) {
            await new Promise<void>((resolve, reject) => {
              const script = document.createElement("script");
              script.src = "https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js";
              script.crossOrigin = "anonymous";
              script.onload = () => resolve();
              script.onerror = () => reject(new Error("Gagal mengunduh MediaPipe"));
              document.head.appendChild(script);
            });
          }

          if ((window as any).Hands) {
            const hands = new (window as any).Hands({
              locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
            });
            hands.setOptions({
              maxNumHands: 1,
              modelComplexity: 1,
              minDetectionConfidence: 0.7,
              minTrackingConfidence: 0.5
            });
            hands.onResults(onMediaPipeResults);
            handsModelRef.current = hands;
          }

        } catch (e) {
          console.error("Gagal memuat pustaka AI", e);
        }
      }
    };
    loadLibrariesAndModel();

    const session = localStorage.getItem("virexa_student_session");
    if (session) {
      setStudentInfo(JSON.parse(session));
    } else {
      router.push("/student/identity");
    }

    return () => {
      matikanKamera();
    };
  }, []);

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
    const calculatedPH = data.reduce((acc, curr) => acc + curr.pH, 0) / data.length;
    setPHCampuran(calculatedPH);
    setWarnaCampuranHex(campurWarna(data.map(d => d.warnaHex)));

    let tempGigi = 100;
    let tempLambung = 100;
    let tempGinjal = 100;

    data.forEach(item => {
      if (item.pH < 4.5) tempGigi -= 25;
      if (item.pH < 3.5) tempLambung -= 30;
      if (item.nama === 'Boraks Pengawet') tempGinjal -= 55;
      if (item.nama === 'Baking Soda' && calculatedPH < 5.0) tempLambung += 15;
    });

    setGigiHealth(Math.max(10, Math.min(100, tempGigi)));
    setLambungHealth(Math.max(10, Math.min(100, tempLambung)));
    setGinjalHealth(Math.max(10, Math.min(100, tempGinjal)));

  }, [bahanList]);

  // LOGIKA DETEKSI GESTUR BARU (👍, ✌️, ✊, 🖐️ untuk Batal)
  const onMediaPipeResults = (results: any) => {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0];
      const isFingerCurled = (tip: number, pip: number) => landmarks[tip].y > landmarks[pip].y;
      const isFingerExtended = (tip: number, pip: number) => landmarks[tip].y < landmarks[pip].y;

      const indexExtended = isFingerExtended(8, 6);
      const middleExtended = isFingerExtended(12, 10);
      const ringCurled = isFingerCurled(16, 14);
      const pinkyCurled = isFingerCurled(20, 18);
      const indexCurled = isFingerCurled(8, 6);
      const middleCurled = isFingerCurled(12, 10);

      const thumbExtendedUp = landmarks[4].y < landmarks[3].y && landmarks[4].y < landmarks[5].y;

      let detectedGesture = "Tidak ada gestur";
      
      // 1. GESTUR MENGEPAL (✊)
      if (indexCurled && middleCurled && ringCurled && pinkyCurled && !thumbExtendedUp) {
        detectedGesture = "Mengepal";
      } 
      // 2. GESTUR JEMPOL (👍)
      else if (indexCurled && middleCurled && ringCurled && pinkyCurled && thumbExtendedUp) {
        detectedGesture = "Jempol";
      } 
      // 3. GESTUR DUA JARI / PEACE (✌️)
      else if (indexExtended && middleExtended && ringCurled && pinkyCurled) {
        detectedGesture = "Dua Jari";
      } 
      // 4. GESTUR BUKA TANGAN / 5 JARI (🖐️)
      else if (indexExtended && middleExtended && isFingerExtended(16, 14) && isFingerExtended(20, 18)) {
        detectedGesture = "Buka Tangan";
      }

      setGesturePrediction(detectedGesture);

      const now = Date.now();
      if (now - lastGestureTimeRef.current < 2500) return;

      // ALUR A: MASUKKAN LARUTAN & CAMPURAN (👍)
      if (detectedGesture === "Jempol") {
        if (tahapEksperimenRef.current === 'scan' && promptZatRef.current) {
          if (bahanListRef.current.length >= 3) {
            speakText("Tabung sudah penuh, tidak bisa menambah reagen lagi.");
            return;
          }
          tuangkanBahan(promptZatRef.current.nama);
          lastGestureTimeRef.current = now;
        }
      } 
      // ALUR B: BATALKAN SCAN KARTU (🖐️)
      else if (detectedGesture === "Buka Tangan" && tahapEksperimenRef.current === 'scan' && promptZatRef.current) {
        tolakBahan();
        lastGestureTimeRef.current = now;
      } 
      // ALUR C: CELUP LAKMUS DENGAN GESTUR DUA JARI (✌️)
      else if (detectedGesture === "Dua Jari" && tahapEksperimenRef.current === 'scan' && bahanListRef.current.length > 0) {
        turunkanKertasLakmus();
        lastGestureTimeRef.current = now;
      } 
      // ALUR D: ADUK & PRESISI DENGAN MENGEPAL (✊)
      else if (detectedGesture === "Mengepal" && tahapEksperimenRef.current === 'prediksi_selesai') {
        speakText("Larutan diaduk hingga homogen!");
        bukaPengukuranPresisi();
        lastGestureTimeRef.current = now;
      }
    } else {
      setGesturePrediction("Tidak ada tangan");
    }
  };

  const loopAI = useCallback(async () => {
    if (!videoRef.current || !streamRef.current) return;
    try {
      if (videoRef.current.readyState === 4) {
        if (modelRef.current && tahapEksperimenRef.current === 'scan' && !promptZatRef.current) {
          const preds = await modelRef.current.predict(videoRef.current);
          if (preds && preds.length > 0) {
            let bestProb = 0;
            let bestLabel = 'Kosong';
            preds.forEach((p: any) => {
              if (p.probability > bestProb) {
                bestProb = p.probability;
                bestLabel = p.className;
              }
            });

            if (bestProb > 0.80 && bestLabel !== 'Kosong' && bestLabel.toLowerCase() !== 'background') {
              const labelLower = bestLabel.toLowerCase();
              setAiPrediction(`Kartu: ${bestLabel} (${Math.round(bestProb * 100)}%)`);

              let mappedKey: string | null = null;
              if (labelLower.includes('cola') || labelLower.includes('soda')) mappedKey = 'Minuman Cola';
              else if (labelLower.includes('cuka')) mappedKey = 'Cuka Apel';
              else if (labelLower.includes('susu')) mappedKey = 'Susu Sapi';
              else if (labelLower.includes('kelapa')) mappedKey = 'Air Kelapa';
              else if (labelLower.includes('baking')) mappedKey = 'Baking Soda';
              else if (labelLower.includes('boraks')) mappedKey = 'Boraks Pengawet';
              else if (labelLower.includes('saos')) mappedKey = 'Saos Sambal';
              else if (labelLower.includes('tomat')) mappedKey = 'Tomat Segar';
              else if (labelLower.includes('daging')) mappedKey = 'Ekstrak Daging';
              else if (labelLower.includes('tahu')) mappedKey = 'Air Tahu';
              else if (labelLower.includes('tea')) mappedKey = 'Green Tea';
              else if (labelLower.includes('aspartam')) mappedKey = 'Aspartame';
              else if (labelLower.includes('murni')) mappedKey = 'Air Murni';
              else if (labelLower.includes('yogurt')) mappedKey = 'Yogurt';

              if (mappedKey && !bahanListRef.current.includes(mappedKey)) {
                const d = DAFTAR_BAHAN[mappedKey];
                if (d) {
                  lastScannedRef.current = mappedKey;
                  setPromptZat({ nama: mappedKey, pH: d.pH, senyawa: d.senyawaDominan, dampak: d.dampakTubuh, icon: d.icon });
                  speakText(`Kartu ${mappedKey} terdeteksi. Angkat jempol untuk menuangkan reagen ke tabung reaksi.`);
                }
              }
            }
          }
        }
        if (handsModelRef.current) {
          await handsModelRef.current.send({ image: videoRef.current });
        }
      }
    } catch (e) {
      console.error(e);
    }
    if (streamRef.current && mode === 'camera') {
      animRef.current = requestAnimationFrame(loopAI);
    }
  }, [mode]);

  const aktifkanKamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().then(() => loopAI()).catch(console.error);
        }
      }, 200);
    } catch (err) {
      console.error(err);
    }
  };

  const matikanKamera = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    setCameraActive(false);
  };

  const tuangkanBahan = (nama: string) => {
    if (bahanList.includes(nama)) {
      speakText(`${nama} sudah ada di dalam tabung.`);
      setPromptZat(null);
      return;
    }

    if (bahanList.length >= 3) {
      speakText("Tabung sudah penuh! Maksimal 3 reagen.");
      setPromptZat(null);
      return;
    }

    const listBaru = [...bahanList, nama];
    setBahanList(listBaru);
    setPromptZat(null);
    
    setTahapEksperimen('scan'); 
    setWarnaLakmusMerah('#EF4444');
    setWarnaLakmusBiru('#3B82F6');
    setKertasDiturunkan(false);
    
    speakText(`${nama} berhasil dituang. Kamu bisa memasukkan reagen lain (maksimal 3) atau klik tombol celup lakmus.`);
  };

  const tolakBahan = () => {
    setPromptZat(null);
    lastScannedRef.current = null;
    speakText("Penuangan dibatalkan.");
  };

  const turunkanKertasLakmus = () => {
    setTahapEksperimen('dicelup');
    setKertasDiturunkan(true);
    speakText("Kertas lakmus dicelupkan ke dalam larutan.");
    
    setTimeout(() => {
      setShowModalPrediksi(true);
      speakText("Menurutmu, apa yang akan terjadi pada kertas lakmus merah dan biru ini?");
    }, 1200);
  };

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
    
    speakText(evaluasiTeks + " Sekarang, kepalkan tanganmu ke kamera atau klik tombol di meja untuk mengaduk dan melihat presisi pH AI.");
  };

  const bukaPengukuranPresisi = () => {
    setTahapEksperimen('presisi');
    speakText(`Larutan tercampur sempurna. Hasil pengukuran presisi AI menunjukkan nilai pH gabungan berada pada ${pHCampuran.toFixed(1)}.`);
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
    lastScannedRef.current = null;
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
      tuangkanBahan(namaBahan);
    }
  };

  const kirimObrolanKeAI = async () => {
    if (!chatInput.trim()) return;
    const userText = chatInput;
    setChatMessages(prev => [...prev, { role: 'user', text: userText }]);
    setChatInput('');
    setChatLoading(true);

    const systemPrompt = `Kamu adalah asisten guru sains cerdas VirexaBot AI di platform lab virtual VIREXA. Tugasmu membantu siswa SMP mencatatkan laporan praktikum kimia organ di lembar kertas LKPD fisik mereka. Berikan ulasan interaktif tentang reagen, pH, dan dampak patologisnya.`;

    const payload = {
      contents: [{ parts: [{ text: userText }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] }
    };

    const apiKey = ""; 
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

    let resText = "Maaf, VirexaBot sedang sibuk memantau sensor. Silakan kirim pesan kembali.";
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        const result = await response.json();
        const generated = result.candidates?.[0]?.content?.parts?.[0]?.text;
        if (generated) resText = generated;
      }
    } catch (e) {
      console.error(e);
    }

    setChatMessages(prev => [...prev, { role: 'assistant', text: resText }]);
    setChatLoading(false);
  };

  const handleSelesaiPraktikum = () => {
    const session = localStorage.getItem("virexa_student_session");
    if (session) {
      const parsed = JSON.parse(session);
      localStorage.setItem("virexa_student_session", JSON.stringify({
        ...parsed,
        labSelesai: true,
        pHCampuranAkhir: pHCampuran,
        bahanDicampur: bahanList
      }));
    }
    router.push("/student/post-test");
  };

  return (
    <div className="h-screen bg-[#f8f9ff] text-[#0b1c30] flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900 overflow-hidden">
      
      <style>{`
        @keyframes wave-virexa {
          0%, 100% { height: 8px; }
          50% { height: 44px; }
        }
        @keyframes scan {
          0% { top: 0%; }
          50% { top: 100%; }
          100% { top: 0%; }
        }
      `}</style>

      {/* Top Navigation Bar */}
      <header className="flex justify-between items-center w-full px-6 py-4 z-50 bg-white border-b border-slate-100 shadow-sm shrink-0">
        <div className="flex items-center gap-2">
          <img src="/images/virexa-logo.png" alt="VIREXA Logo" className="h-12 w-auto object-contain" />
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
            <User className="h-5 w-5" />
          </div>
        </div>
      </header>

      <div className="flex flex-1 relative h-[calc(100vh-80px)] overflow-hidden">
        
        {/* Left Side Navigation Bar */}
        <nav className="h-full flex flex-col py-3 z-40 bg-white border-r border-slate-100 w-56 hidden xl:flex shrink-0">
          <div className="px-3 mb-3">
            <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 border border-slate-100">
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">SL</div>
              <div>
                <h3 className="font-display text-xs text-indigo-600 leading-tight font-bold">Science Lab</h3>
                <p className="text-[10px] text-slate-500 font-medium">Junior High School</p>
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-1 overflow-y-auto px-2">
            <button onClick={() => router.push("/student/identity")} className="w-full text-slate-600 hover:bg-slate-50 rounded-lg px-3 py-2 flex items-center gap-3 transition-all text-left">
              <User className="h-4 w-4 text-slate-400" />
              <span className="text-[11px] tracking-wider font-semibold">1. Identitas</span>
            </button>
            <button onClick={() => router.push("/student/pre-test")} className="w-full text-slate-600 hover:bg-slate-50 rounded-lg px-3 py-2 flex items-center gap-3 transition-all text-left">
              <HelpCircle className="h-4 w-4 text-slate-400" />
              <span className="text-[11px] tracking-wider font-semibold">2. Pre-Test</span>
            </button>
            <button onClick={() => router.push("/student/materials")} className="w-full text-slate-600 hover:bg-slate-50 rounded-lg px-3 py-2 flex items-center gap-3 transition-all text-left">
              <BookOpen className="h-4 w-4 text-slate-400" />
              <span className="text-[11px] tracking-wider font-semibold">3. Materi & Kuis</span>
            </button>
            <div className="bg-indigo-50/50 text-indigo-600 font-bold rounded-lg px-3 py-2 flex items-center gap-3 border border-indigo-100/50 transition-all cursor-default">
              <FlaskConical className="h-4 w-4 text-indigo-500" />
              <span className="text-[11px] tracking-wider">4. Virtual Lab</span>
            </div>
            <button onClick={() => router.push("/student/post-test")} className="w-full text-slate-600 hover:bg-slate-50 rounded-lg px-3 py-2 flex items-center gap-3 transition-all text-left">
              <Award className="h-4 w-4 text-slate-400" />
              <span className="text-[11px] tracking-wider font-semibold">5. Post-Test</span>
            </button>
          </div>

          <div className="px-3 mt-auto pt-2">
            <div className="w-full py-2 px-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-[9px] font-semibold flex items-center gap-1.5 border border-emerald-100">
              <Sparkles className="h-3 w-3 text-emerald-500 fill-emerald-100" />
              <span>Sambil isi LKPD Fisik ya!</span>
            </div>
          </div>
        </nav>

        {/* Main Work Bench Canvas */}
        <main className="flex-1 p-3 flex flex-col relative h-full w-full overflow-hidden">
          
          {/* PRA-LAB AUDIO STORYBOARD INTRO */}
          {!labTerbuka ? (
            <div className="w-full h-full flex items-center justify-center bg-slate-50 rounded-3xl p-6 border border-slate-200">
              <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border border-slate-100 text-center relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-100 rounded-full blur-2xl opacity-70 pointer-events-none" />
                
                <div className="mb-4 relative z-10">
                  <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider bg-indigo-100 rounded-full text-indigo-700">Fase Pra-Praktikum: Audio Contextual</span>
                </div>
                
                <div className="my-6 flex flex-col items-center relative z-10">
                  <div className="text-5xl mb-3 animate-bounce">⚡🛸</div>
                  <h2 className="text-xl font-extrabold text-slate-950 mb-1">Misi 1: Kisah Misteri Andi</h2>
                  <p className="text-sm font-black text-indigo-600 animate-pulse tracking-wide mt-2">👇 Siap-siap denger intro seru ya! 👇</p>
                </div>

                <audio ref={audioRef} src="/audio/cerita-andi.mp4" onEnded={() => { setAudioPlaying(false); setAudioFinished(true); setStatusTeksAudio("✨ Cerita selesai! Sekarang pintu lab sudah terbuka."); }} />

                <div className="h-16 flex items-center justify-center gap-1.5 mb-4 bg-slate-50 rounded-xl p-3 border border-slate-100">
                  {[...Array(9)].map((_, i) => (
                    <div 
                      key={i} 
                      className="w-1.5 rounded-full bg-indigo-600 transition-all duration-300"
                      style={{ 
                        animationDelay: `${i * 0.08}s`,
                        height: audioPlaying ? undefined : '12px',
                        animationName: audioPlaying ? 'wave-virexa' : 'none',
                        animationDuration: '0.8s',
                        animationIterationCount: 'infinite'
                      }} 
                    />
                  ))}
                </div>

                <div className="flex flex-col items-center gap-4 relative z-10">
                  <button onClick={putarAudioCeritaAwal} className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold transition-all shadow-lg border-4 ${audioPlaying ? 'bg-amber-500 border-amber-200 text-white' : 'bg-indigo-600 border-indigo-200 text-white hover:bg-indigo-700'}`}>
                    {audioPlaying ? '⏸️' : '▶️'}
                  </button>

                  <div className="flex items-center gap-2 bg-slate-100 rounded-xl p-1 border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 px-2">Kecepatan:</span>
                    <button onClick={() => ubahKecepatanAudio(0.5)} className={`px-3 py-1 text-[10px] font-extrabold rounded-lg ${audioSpeed === 0.5 ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}>0.5x 🐢</button>
                    <button onClick={() => ubahKecepatanAudio(1)} className={`px-3 py-1 text-[10px] font-extrabold rounded-lg ${audioSpeed === 1 ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}>Normal</button>
                    <button onClick={() => ubahKecepatanAudio(2)} className={`px-3 py-1 text-[10px] font-extrabold rounded-lg ${audioSpeed === 2 ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}>2x ⚡</button>
                  </div>

                  <p className="text-[11px] font-bold text-slate-600 text-center">{statusTeksAudio}</p>

                  <button disabled={!audioFinished} onClick={() => setLabTerbuka(true)} className={`w-full mt-2 py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md ${audioFinished ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}>
                    Masuk Meja Eksperimen Virtual 🚀
                  </button>
                  <button onClick={() => setLabTerbuka(true)} className="text-[10px] text-slate-400 hover:underline font-medium">(Bypass Uji Coba: Langsung Masuk Meja Lab)</button>
                </div>
              </div>
            </div>
          ) : (
            
            // EXPERIMENTATION WORKBENCH
            <>
              {/* MODAL POP-UP PREDIKSI LAKMUS INTERAKTIF */}
              {showModalPrediksi && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[200] flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-indigo-100 text-center animate-[fadeIn_0.3s_ease-out]">
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-3 text-xl">❓</div>
                    <h3 className="text-base font-extrabold text-slate-950 mb-1">Prediksi Hasil Kertas Lakmus</h3>
                    <p className="text-xs text-slate-500 mb-4 font-medium">Berdasarkan pemahaman teorimu, apa yang akan terjadi pada kedua kertas lakmus setelah dicelupkan ke campuran ini?</p>

                    <div className="space-y-4 text-left mb-5">
                      <div className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl">
                        <label className="text-[11px] font-black text-rose-950 block mb-1.5">1. Kertas Lakmus MERAH akan:</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button onClick={() => setPrediksiMerah('merah')} className={`py-2 px-3 text-xs font-bold rounded-lg border text-center transition-all ${prediksiMerah === 'merah' ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-700 border-slate-200'}`}>Tetap MERAH</button>
                          <button onClick={() => setPrediksiMerah('biru')} className={`py-2 px-3 text-xs font-bold rounded-lg border text-center transition-all ${prediksiMerah === 'biru' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'}`}>Berubah BIRU</button>
                        </div>
                      </div>

                      <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl">
                        <label className="text-[11px] font-black text-indigo-950 block mb-1.5">2. Kertas Lakmus BIRU akan:</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button onClick={() => setPrediksiBiru('biru')} className={`py-2 px-3 text-xs font-bold rounded-lg border text-center transition-all ${prediksiBiru === 'biru' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'}`}>Tetap BIRU</button>
                          <button onClick={() => setPrediksiBiru('merah')} className={`py-2 px-3 text-xs font-bold rounded-lg border text-center transition-all ${prediksiBiru === 'merah' ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-700 border-slate-200'}`}>Berubah MERAH</button>
                        </div>
                      </div>
                    </div>

                    <button 
                      disabled={!prediksiMerah || !prediksiBiru} 
                      onClick={submitPrediksiSiswa}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Lihat Hasil Reaksi Lakmus</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAMPILAN PROMPT DETEKSI KARTU REAGEN */}
              {promptZat && (
                <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[100] w-11/12 max-w-[500px] bg-white border-2 border-indigo-500 p-3 rounded-2xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-3 animate-[bounce_1s_ease-in-out]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-xl shrink-0">{promptZat.icon}</div>
                    <div className="text-left">
                      <span className="bg-indigo-100 text-indigo-800 text-[8px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">Reagen Terpindai</span>
                      <h3 className="font-display text-sm font-extrabold text-slate-900 leading-tight">{promptZat.nama}</h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => tuangkanBahan(promptZat.nama)} className="px-2.5 py-1.5 bg-emerald-600 text-white font-bold rounded-lg text-[9px] flex items-center gap-1.5 shadow-md hover:bg-emerald-700">
                      <ThumbsUp className="h-3 w-3" /> <span>Tuang (👍)</span>
                    </button>
                    <button onClick={tolakBahan} className="px-2.5 py-1.5 bg-rose-50 text-rose-800 font-bold rounded-lg text-[9px] flex items-center gap-1.5 hover:bg-rose-100 border border-rose-100">
                      <XCircle className="h-3 w-3" /> <span>Batal (🖐️)</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TATA LETAK 3 KOLOM UTAMA */}
              <div className="w-full h-full flex flex-col lg:flex-row gap-3 relative z-10 overflow-hidden max-w-[1400px] mx-auto">
                
                {/* KOLOM 1: AI CAMERA DUAL MODEL */}
                <div className="flex-1 w-full lg:w-1/3 bg-[#E8E5FF]/40 rounded-3xl p-3.5 border border-indigo-100/50 flex flex-col h-full overflow-hidden shrink-0">
                  <div className="flex justify-between items-center mb-2.5 shrink-0">
                    <h3 className="font-bold text-xs text-indigo-800 flex items-center gap-1.5">
                      <Camera className="h-4 w-4" />
                      <span>Kamera Sensor AI</span>
                    </h3>
                    {cameraActive && (
                      <span className="px-2 py-0.5 bg-rose-500 text-white rounded-full text-[8px] font-bold flex items-center gap-1 shadow-md">
                        <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" /> LIVE
                      </span>
                    )}
                  </div>

                  <div className="w-full flex-1 rounded-2xl bg-[#0F172A] relative overflow-hidden flex items-center justify-center border border-indigo-200 min-h-0 shadow-inner">
                    {cameraActive ? (
                      <>
                        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform scale-x-[-1]" />
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent animate-[scan_2s_linear_infinite] z-10" />
                        <button onClick={matikanKamera} className="absolute top-2 right-2 bg-rose-600/80 backdrop-blur text-white font-bold text-[9px] px-2 py-1 rounded-md hover:bg-rose-700">Matikan</button>
                      </>
                    ) : (
                      <div className="text-center p-2">
                        <button onClick={aktifkanKamera} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-[10px] tracking-wider transition-all shadow-lg">Nyalakan Kamera</button>
                      </div>
                    )}

                    {cameraActive && (
                      <div className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-md px-2 py-1 rounded-md text-white flex flex-col gap-0.5 z-20">
                        <span className="text-[8px] font-bold text-indigo-300">TM (Kartu): {aiPrediction}</span>
                        <span className="text-[8px] font-bold text-emerald-300">MP (Gestur): {gesturePrediction}</span>
                      </div>
                    )}
                  </div>

                  {/* PANEL PANDUAN GESTUR BARU */}
                  <div className="mt-2.5 p-2 bg-rose-50 rounded-xl border border-rose-200/60 shrink-0">
                    <h4 className="text-[9px] font-bold text-rose-800 flex items-center gap-1 mb-0.5"><AlertTriangle className="w-2.5 h-2.5"/>Panduan Kontrol Lab Interaktif</h4>
                    <p className="text-[8.5px] text-rose-700 leading-tight font-medium">
                      1. Masukkan Larutan &gt; Pindai kartu/klik reagen, angkat **Jempol (👍)** (Maks 3 reagen campuran).<br/>
                      2. Batal Scan Kartu &gt; Angkat **5 Jari Terbuka (🖐️)**.<br/>
                      3. Celup Kertas Lakmus &gt; Angkat **Dua Jari / Peace (✌️)**.<br/>
                      4. Aduk & Ukur Presisi AI &gt; **Kepalkan Tangan (✊)** setelah mengisi prediksi lakmus!
                    </p>
                  </div>
                </div>

                {/* KOLOM 2: MEJA TABUNG REAKSI & CAMPURAN */}
                <div 
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`flex-1 w-full lg:w-1/3 bg-white rounded-3xl p-3.5 border flex flex-col h-full overflow-hidden transition-all duration-300 relative shrink-0 ${isDraggingOver ? "border-indigo-500 bg-indigo-50/20" : "border-slate-200/60"}`}
                >
                  <div className="flex justify-between items-center mb-2 shrink-0 border-b border-slate-50 pb-2">
                    <div className="flex flex-col text-left">
                      <h3 className="font-display font-extrabold text-slate-990 text-sm">Meja Reaksi</h3>
                      <span className="text-[9px] text-slate-400 font-bold">Terisi: {bahanList.length}/3 Reagen</span>
                    </div>
                    {bahanList.length > 0 && (
                      <button onClick={resetTabungReaksi} className="px-2 py-1 bg-rose-50 text-rose-700 font-bold rounded-md text-[9px] hover:bg-rose-100 transition-all border border-rose-100 flex items-center gap-1">
                        <Trash2 className="h-3 w-3" /> Bersihkan
                      </button>
                    )}
                  </div>

                  {/* Area Visual Tabung & Lakmus */}
                  <div className="h-44 flex gap-6 items-center justify-center relative w-full pb-1 shrink-0">
                    
                    {/* ELEMEN STRIP LAKMUS */}
                    <div className="flex flex-col gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-2xl shadow-inner shrink-0 items-center justify-center w-[95px] relative overflow-hidden h-36">
                      <span className="text-[7.5px] font-black text-slate-400 uppercase tracking-widest text-center">Lakmus Strip</span>
                      
                      <div className={`flex gap-4 transition-all duration-1000 ${kertasDiturunkan ? "translate-y-4" : "translate-y-0"}`}>
                        <div className="flex flex-col items-center gap-1">
                          <div 
                            className="w-4 rounded transition-colors duration-700 shadow border border-black/10 relative overflow-hidden"
                            style={{ backgroundColor: warnaLakmusMerah, height: '75px' }}
                          >
                            <div className="absolute top-0 inset-x-0 h-4 bg-black/10" />
                          </div>
                          <span className="text-[8px] font-bold text-slate-500">Merah</span>
                        </div>

                        <div className="flex flex-col items-center gap-1">
                          <div 
                            className="w-4 rounded transition-colors duration-700 shadow border border-black/10 relative overflow-hidden"
                            style={{ backgroundColor: warnaLakmusBiru, height: '75px' }}
                          >
                            <div className="absolute top-0 inset-x-0 h-4 bg-black/10" />
                          </div>
                          <span className="text-[8px] font-bold text-slate-500">Biru</span>
                        </div>
                      </div>
                    </div>

                    {/* Tabung Reaksi Utama */}
                    <div className="relative w-28 h-36 flex items-end justify-center">
                      <div className="absolute inset-0 border-[5px] border-indigo-600/10 rounded-b-full rounded-t-xl bg-slate-50/50 backdrop-blur-md z-10 overflow-hidden shadow-inner flex flex-col justify-end">
                        <div 
                          className="absolute bottom-0 left-0 w-full transition-all duration-1000 opacity-80"
                          style={{ 
                            height: bahanList.length === 1 ? '30%' : bahanList.length === 2 ? '55%' : bahanList.length === 3 ? '80%' : '0%', 
                            backgroundColor: warnaCampuranHex 
                          }}
                        />
                      </div>
                      
                      {/* Monitor Output pH AI */}
                      {tahapEksperimen === 'presisi' && (
                        <div className="absolute top-1/4 left-[105%] z-30 bg-indigo-600 text-white p-2.5 rounded-2xl shadow-xl flex flex-col items-center min-w-[75px] border border-indigo-500 animate-[bounce_0.5s_ease-out]">
                          <span className="text-[8px] font-bold uppercase opacity-80 tracking-wider">Hasil AI</span>
                          <span className="text-base font-black leading-none my-1">{pHCampuran.toFixed(1)}</span>
                          <span className={`text-[8.5px] font-extrabold px-1.5 py-0.5 rounded shadow-sm text-center w-full uppercase ${
                            pHCampuran < 6.5 ? 'bg-rose-500 text-white' : pHCampuran > 7.5 ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'
                          }`}>
                            {pHCampuran < 6.5 ? '⚠️ ASAM' : pHCampuran > 7.5 ? '⚠️ BASA' : '✨ NETRAL'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* KONTROL ALUR LAB DENGAN LAKMUS MANUAL */}
                  <div className="mx-auto mb-2 p-2 bg-indigo-50/80 rounded-xl border border-indigo-200/60 flex flex-col items-center text-center w-full shrink-0">
                    {tahapEksperimen === 'scan' && (
                      <div className="w-full flex flex-col gap-1.5">
                        <p className="text-[9px] font-bold text-indigo-800">
                          {bahanList.length === 0 
                            ? "Scan kartu / klik reagen untuk memasukkan bahan pertama." 
                            : `Terisi ${bahanList.length}/3. Bisa tambah reagen lain, gunakan gestur (✌️), atau klik tombol di bawah untuk uji lakmus.`}
                        </p>
                        {bahanList.length > 0 && (
                          <button 
                            onClick={turunkanKertasLakmus} 
                            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[9px] rounded-lg w-full transition-all shadow-md animate-pulse"
                          >
                            ✌️ Celupkan Kertas Lakmus Sekarang
                          </button>
                        )}
                      </div>
                    )}
                    {tahapEksperimen === 'dicelup' && (
                      <p className="text-[9px] font-extrabold text-amber-700 animate-pulse">Menunggu konfirmasi prediksi perubahan warna strip lakmus...</p>
                    )}
                    {tahapEksperimen === 'prediksi_selesai' && (
                      <button onClick={bukaPengukuranPresisi} className="px-3 py-1 bg-emerald-600 text-white font-bold text-[8.5px] rounded-md w-full animate-pulse">✊ Kepalkan Tangan Untuk Aduk & Cek pH AI</button>
                    )}
                    {tahapEksperimen === 'presisi' && (
                      <p className="text-[9px] font-extrabold text-indigo-900">Analisis kimia homogen selesai. Catat hasilnya pada LKPD Fisik!</p>
                    )}
                  </div>

                  {/* RAK REAGEN DENGAN LOGIKA PENGECEKAN KUNCI TAHAP DI-REVISI */}
                  <div className="w-full pt-2 border-t border-slate-100 flex-1 overflow-hidden flex flex-col">
                    <span className="text-[8.5px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5 shrink-0">Rak Reagen (Maks 3 Campuran)</span>
                    <div className="grid grid-cols-2 gap-2 overflow-y-auto pr-1 pb-1">
                      {Object.entries(DAFTAR_BAHAN).map(([key, item]) => {
                        const isSelected = bahanList.includes(key);
                        const isFull = bahanList.length >= 3;
                        
                        const isDisabled = isSelected || isFull || (tahapEksperimen !== 'scan');

                        return (
                          <div
                            key={key}
                            draggable={!isDisabled}
                            onDragStart={(e) => handleDragStart(e, key)}
                            onClick={() => {
                              if (!isDisabled) {
                                setPromptZat({ nama: key, pH: item.pH, senyawa: item.senyawaDominan, dampak: item.dampakTubuh, icon: item.icon });
                              }
                            }}
                            className={`p-2 rounded-xl text-[9.5px] font-bold flex items-center gap-2 border transition-all ${
                              isDisabled 
                                ? "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed" 
                                : "bg-white text-slate-700 border-slate-200 hover:border-indigo-400 cursor-grab shadow-sm"
                            }`}
                          >
                            <span className="text-base shrink-0">{item.icon}</span>
                            <span className="truncate">{key}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* KOLOM 3: FULL BODY ORGAN MONITOR */}
                <div className="flex-1 w-full lg:w-1/3 bg-white rounded-3xl p-3.5 border border-slate-200/60 flex flex-col h-full overflow-hidden shrink-0 relative">
                  <div className="flex items-center justify-between border-b border-slate-50 pb-2 mb-2 shrink-0">
                    <h3 className="font-display font-extrabold text-indigo-600 text-sm">Monitor Badan Manusia</h3>
                    <Activity className="h-4 w-4 text-indigo-600 animate-pulse" />
                  </div>

                  <div className="flex-1 bg-slate-50/50 rounded-2xl border border-slate-100 relative flex justify-center items-center p-1 min-h-0 overflow-hidden">
                    {tahapEksperimen === 'presisi' ? (
                      <>
                        <img 
                           src="/images/human-body.png" 
                           alt="Anatomi Full Body" 
                           className="h-full w-auto object-contain drop-shadow-xl z-10 opacity-100 transition-opacity" 
                        />

                        {/* EFEK GIGI HANCUR */}
                        <div className="absolute top-[23%] left-[50%] -translate-x-1/2 z-20 flex justify-center items-center">
                           {gigiHealth < 80 ? (
                             <div className="relative flex items-center justify-center">
                               <div className="absolute w-8 h-8 bg-amber-500/40 rounded-full blur-md animate-ping" />
                               <span className="text-xl animate-bounce z-30">⚡🦷💥</span>
                             </div>
                           ) : (
                             <div className="w-2.5 h-2.5 rounded-full border-2 border-white bg-emerald-400 z-30 shadow-md" />
                           )}
                        </div>

                        {/* EFEK LAMBUNG TERBAKAR */}
                        <div className="absolute top-[42%] left-[53%] -translate-x-1/2 z-20 flex justify-center items-center">
                           {lambungHealth < 80 ? (
                             <div className="relative flex items-center justify-center">
                               <div className="absolute w-12 h-12 bg-rose-600/50 rounded-full blur-xl animate-pulse" />
                               <div className="absolute w-8 h-8 bg-amber-500/60 rounded-full blur-lg animate-ping" />
                               <span className="text-2xl animate-[pulse_0.8s_infinite] z-30 filter drop-shadow">🔥🤢🔥</span>
                             </div>
                           ) : (
                             <div className="w-3.5 h-3.5 rounded-full border-2 border-white bg-emerald-400 z-30 shadow-md" />
                           )}
                        </div>

                        {/* EFEK GINJAL TOKSIK */}
                        <div className="absolute top-[55%] left-[47%] -translate-x-1/2 z-20 flex justify-center items-center">
                           {ginjalHealth < 80 ? (
                             <div className="relative flex items-center justify-center">
                               <div className="absolute w-12 h-12 bg-purple-600/50 rounded-full blur-xl animate-pulse" />
                               <span className="text-2xl animate-spin z-30" style={{ animationDuration: '3s' }}>☣️☠️</span>
                             </div>
                           ) : (
                             <div className="w-3.5 h-3.5 rounded-full border-2 border-white bg-emerald-400 z-30 shadow-md" />
                           )}
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0 bg-slate-900/5 flex flex-col items-center justify-center p-4 text-center z-30 backdrop-blur-[1px]">
                        <Info className="w-8 h-8 text-indigo-500 mb-1.5" />
                        <h4 className="text-xs font-bold text-slate-800">Monitor Organ Dikunci</h4>
                        <p className="text-[10px] text-slate-500 max-w-[180px] leading-tight">Selesaikan uji presisi AI terlebih dahulu untuk melihat dampak patologis campuran reagen pada sistem organ internal.</p>
                      </div>
                    )}
                  </div>

                  {/* KONDISI STATUS BAR 3 ORGAN */}
                  <div className="flex flex-col gap-2 mt-2 shrink-0">
                    <div className="flex gap-2 items-center text-left">
                      <div className="w-5 h-5 bg-slate-100 rounded flex items-center justify-center shrink-0 text-[10px]">🦷</div>
                      <div className="flex-grow">
                        <div className="flex justify-between items-end mb-0.5">
                          <span className="text-[8.5px] font-bold text-slate-800">Email Gigi</span>
                          <span className={`text-[8.5px] font-bold ${tahapEksperimen === 'presisi' && gigiHealth < 80 ? "text-rose-600" : "text-emerald-600"}`}>{tahapEksperimen === 'presisi' ? `${gigiHealth}%` : '--'}</span>
                        </div>
                        <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-500 ${tahapEksperimen === 'presisi' && gigiHealth < 80 ? "bg-rose-500" : "bg-emerald-500"}`} style={{ width: tahapEksperimen === 'presisi' ? `${gigiHealth}%` : '100%' }} />
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 items-center text-left">
                      <div className="w-5 h-5 bg-slate-100 rounded flex items-center justify-center shrink-0 text-[10px]">🤢</div>
                      <div className="flex-grow">
                        <div className="flex justify-between items-end mb-0.5">
                          <span className="text-[8.5px] font-bold text-slate-800">Mukosa Lambung</span>
                          <span className={`text-[8.5px] font-bold ${tahapEksperimen === 'presisi' && lambungHealth < 80 ? "text-rose-600" : "text-emerald-600"}`}>{tahapEksperimen === 'presisi' ? `${lambungHealth}%` : '--'}</span>
                        </div>
                        <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-500 ${tahapEksperimen === 'presisi' && lambungHealth < 80 ? "bg-rose-500" : "bg-emerald-500"}`} style={{ width: tahapEksperimen === 'presisi' ? `${lambungHealth}%` : '100%' }} />
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 items-center text-left">
                      <div className="w-5 h-5 bg-slate-100 rounded flex items-center justify-center shrink-0 text-[10px]">💧</div>
                      <div className="flex-grow">
                        <div className="flex justify-between items-end mb-0.5">
                          <span className="text-[8.5px] font-bold text-slate-800">Kesehatan Ginjal</span>
                          <span className={`text-[8.5px] font-bold ${tahapEksperimen === 'presisi' && ginjalHealth < 80 ? "text-purple-600" : "text-emerald-600"}`}>{tahapEksperimen === 'presisi' ? `${ginjalHealth}%` : '--'}</span>
                        </div>
                        <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-500 ${tahapEksperimen === 'presisi' && ginjalHealth < 80 ? "bg-purple-500" : "bg-emerald-500"}`} style={{ width: tahapEksperimen === 'presisi' ? `${ginjalHealth}%` : '100%' }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={handleSelesaiPraktikum}
                    disabled={tahapEksperimen !== 'presisi'}
                    className="w-full mt-2.5 py-2.5 bg-emerald-600 text-white font-bold rounded-xl text-[10px] tracking-wider shadow-lg hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <span>Selesai Praktikum & Lanjut</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

              </div>
            </>
          )}

        </main>
      </div>

      {/* AI BOT CHAT */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
        {chatOpen && (
          <div className="w-72 h-80 bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden animate-[fadeIn_0.3s_ease-out]">
            <div className="flex items-center justify-between bg-indigo-600 p-3 text-white">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                <h4 className="text-[10px] font-bold uppercase tracking-wider">VirexaBot AI</h4>
              </div>
              <button onClick={() => setChatOpen(false)} className="text-white font-bold text-base">×</button>
            </div>
            
            <div className="flex-grow p-3 overflow-y-auto space-y-2.5 bg-slate-50 text-left">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`p-2.5 rounded-2xl text-[10px] font-semibold leading-relaxed max-w-[85%] ${msg.role === 'user' ? "bg-indigo-600 text-white ml-auto rounded-tr-none" : "bg-white text-slate-700 border border-slate-200/50 mr-auto rounded-tl-none"}`}>
                  {msg.text}
                </div>
              ))}
              {chatLoading && <div className="p-2.5 bg-white text-slate-400 rounded-2xl text-[9px] font-bold italic animate-pulse">Berpikir...</div>}
            </div>

            <div className="p-2 border-t border-slate-100 flex gap-2 bg-white">
              <input 
                type="text" 
                placeholder="Tanya efek zat..." 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") kirimObrolanKeAI(); }}
                className="flex-grow bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-[10px] focus:outline-none focus:border-indigo-500 font-semibold"
              />
              <button onClick={kirimObrolanKeAI} className="p-1.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700">
                <Send className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}

        <button onClick={() => setChatOpen(!chatOpen)} className="w-12 h-12 rounded-full bg-white shadow-2xl border-4 border-indigo-100 flex items-center justify-center p-1 hover:scale-105 transition-all">
          <span className="text-xl">🤖</span>
        </button>
      </div>

    </div>
  );
}