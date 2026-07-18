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
  Info,
  Play,
  Pause,
  Video,
  Heart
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
  const [studentInfo, setStudentInfo] = useState<{ nama: string; kelas: string; labSelesai?: boolean } | null>(null);

  // --- STATE MULTIMEDIA PRE-PRACTICUM (AUDIO & VISUAL CINEMA) ---
  const [labTerbuka, setLabTerbuka] = useState(false);
  const [mediaPlaying, setMediaPlaying] = useState(false);
  const [mediaFinished, setMediaFinished] = useState(false);
  const [mediaSpeed, setMediaSpeed] = useState<number>(1); 
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentSubtitle, setCurrentSubtitle] = useState("Klik tombol PLAY untuk memulai bioskop cerita pengantar!");

  // --- STATE CORE EXPERIMENT LAB ---
  const [mode] = useState<'camera' | 'dragdrop'>('camera');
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

  // --- STATE KESEHATAN ORGAN ---
  const [gigiHealth, setGigiHealth] = useState(100);
  const [lambungHealth, setLambungHealth] = useState(100);
  const [ginjalHealth, setGinjalHealth] = useState(100);

  // --- STATE CHAT BOT AI ---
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

  const videoCeritaRef = useRef<HTMLVideoElement>(null);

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

  const tuangkanBahan = useCallback((nama: string) => {
    if (bahanListRef.current.includes(nama)) {
      speakText(`${nama} sudah ada di dalam tabung.`);
      setPromptZat(null);
      return;
    }

    if (bahanListRef.current.length >= 3) {
      speakText("Tabung sudah penuh! Maksimal 3 reagen.");
      setPromptZat(null);
      return;
    }

    const listBaru = [...bahanListRef.current, nama];
    setBahanList(listBaru);
    setPromptZat(null);
    
    setTahapEksperimen('scan'); 
    setWarnaLakmusMerah('#EF4444');
    setWarnaLakmusBiru('#3B82F6');
    setKertasDiturunkan(false);
    
    speakText(`${nama} berhasil dituang. Kamu bisa memasukkan reagen lain atau klik tombol celup lakmus.`);
  }, []);

  const tolakBahan = useCallback(() => {
    setPromptZat(null);
    lastScannedRef.current = null;
    speakText("Penuangan dibatalkan.");
  }, []);

  const turunkanKertasLakmus = useCallback(() => {
    setTahapEksperimen('dicelup');
    setKertasDiturunkan(true);
    speakText("Kertas lakmus dicelupkan ke dalam larutan.");
    
    setTimeout(() => {
      setShowModalPrediksi(true);
      speakText("Menurutmu, apa yang akan terjadi pada kertas lakmus merah dan biru ini?");
    }, 1200);
  }, []);

  const bukaPengukuranPresisi = useCallback(() => {
    setTahapEksperimen('presisi');
    speakText(`Larutan tercampur sempurna. Hasil pengukuran presisi AI menunjukkan nilai pH gabungan berada pada ${pHCampuran.toFixed(1)}.`);
  }, [pHCampuran]);

  // LOGIKA DETEKSI GESTUR BARU (👍, ✌️, ✊, 🖐️ untuk Batal)
  const onMediaPipeResults = useCallback((results: any) => {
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
      
      if (indexCurled && middleCurled && ringCurled && pinkyCurled && !thumbExtendedUp) {
        detectedGesture = "Mengepal";
      } else if (indexCurled && middleCurled && ringCurled && pinkyCurled && thumbExtendedUp) {
        detectedGesture = "Jempol";
      } else if (indexExtended && middleExtended && ringCurled && pinkyCurled) {
        detectedGesture = "Dua Jari";
      } else if (indexExtended && middleExtended && isFingerExtended(16, 14) && isFingerExtended(20, 18)) {
        detectedGesture = "Buka Tangan";
      }

      setGesturePrediction(detectedGesture);

      const now = Date.now();
      if (now - lastGestureTimeRef.current < 2500) return;

      if (detectedGesture === "Jempol") {
        if (tahapEksperimenRef.current === 'scan' && promptZatRef.current) {
          if (bahanListRef.current.length >= 3) {
            speakText("Tabung sudah penuh, tidak bisa menambah reagen lagi.");
            return;
          }
          tuangkanBahan(promptZatRef.current.nama);
          lastGestureTimeRef.current = now;
        }
      } else if (detectedGesture === "Buka Tangan" && tahapEksperimenRef.current === 'scan' && promptZatRef.current) {
        tolakBahan();
        lastGestureTimeRef.current = now;
      } else if (detectedGesture === "Dua Jari" && tahapEksperimenRef.current === 'scan' && bahanListRef.current.length > 0) {
        turunkanKertasLakmus();
        lastGestureTimeRef.current = now;
      } else if (detectedGesture === "Mengepal" && tahapEksperimenRef.current === 'prediksi_selesai') {
        speakText("Larutan diaduk hingga homogen!");
        bukaPengukuranPresisi();
        lastGestureTimeRef.current = now;
      }
    } else {
      setGesturePrediction("Tidak ada tangan");
    }
  }, [tuangkanBahan, tolakBahan, turunkanKertasLakmus, bukaPengukuranPresisi]);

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

  const matikanKamera = useCallback(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    setCameraActive(false);
  }, []);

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
  }, [loopAI, onMediaPipeResults, router, matikanKamera]);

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
    router.push("/student/jurnal-refleksi");
  };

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
      <header className="flex justify-between items-center w-full px-6 py-3 z-50 bg-white/80 backdrop-blur-md border-b border-indigo-100 shadow-sm shrink-0">
        <div className="flex items-center gap-2 hover:scale-102 transition-transform cursor-pointer" onClick={() => router.push("/")}>
          <img src="/images/virexa-logo.png" alt="VIREXA Logo" className="h-11 w-auto object-contain" />
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-xs font-bold text-indigo-700 flex items-center gap-1.5 animate-pulse">
            <Activity className="w-3.5 h-3.5" /> Room Virtual-04
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-md">
            <User className="h-4 w-4" />
          </div>
        </div>
      </header>

      <div className="flex flex-1 relative h-[calc(100vh-68px)] overflow-hidden">
        
        {/* Left Side Navigation Bar */}
        <nav className="h-full flex flex-col pt-6 pb-4 bg-white/70 backdrop-blur-md border-r border-slate-200/60 w-64 hidden md:flex shrink-0 z-20 justify-between">
          <div className="space-y-6">
            <div className="px-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200/60 shadow-sm">
                <div className="w-9 h-9 rounded-xl bg-[#E8E5FF] text-[#3B368A] flex items-center justify-center font-bold text-sm shadow-sm shrink-0">SL</div>
                <div>
                  <h3 className="font-display text-xs text-[#3B368A] leading-tight font-bold">Science Lab</h3>
                  <p className="text-[10px] text-slate-400 font-medium">Junior High School</p>
                </div>
              </div>
            </div>

            {/* Navigasi List Menu */}
            <div className="space-y-1.5 px-3">
              <button onClick={() => router.push("/student/identity")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold">
                <User className="h-4 w-4 text-slate-400" />
                <span className="text-xs tracking-wider">1. Identitas</span>
              </button>

              <button onClick={() => router.push("/student/pre-test")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold">
                <HelpCircle className="h-4 w-4 text-slate-400" />
                <span className="text-xs tracking-wider">2. Pre-Test</span>
              </button>

              <button onClick={() => router.push("/student/materials")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold">
                <BookOpen className="h-4 w-4 text-slate-400" />
                <span className="text-xs tracking-wider">3. Materials</span>
              </button>

              <div className="relative overflow-hidden bg-gradient-to-r from-[#E8E5FF] to-[#DCD7FF] text-[#3B368A] font-extrabold rounded-xl px-4 py-3 flex items-center justify-between border border-[#C9BFFF] shadow-md shadow-[#3B368A]/5 transition-all cursor-default">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#3B368A]" />
                <div className="flex items-center gap-3 pl-1">
                  <FlaskConical className="h-4 w-4 text-[#3B368A] stroke-[2.5]" />
                  <span className="text-xs tracking-wider">4. Virtual Lab</span>
                </div>
                <Sparkles className="h-3.5 w-3.5 text-[#3B368A] animate-[pulse_2s_infinite]" />
              </div>

              <button onClick={() => router.push("/student/jurnal-refleksi")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold">
                <Heart className="h-4 w-4 text-slate-400" />
                <span className="text-xs tracking-wider">5. Jurnal Refleksi</span>
              </button>

              <button onClick={() => router.push("/student/post-test")} className="w-full text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-3 flex items-center gap-3 transition-all text-left font-semibold">
                <Award className="h-4 w-4 text-slate-400" />
                <span className="text-xs tracking-wider">6. Post-Test</span>
              </button>
            </div>
          </div>

          <div className="px-3 w-full">
            <div className="w-full py-2.5 px-3 rounded-xl bg-[#E2F9F3] text-[#1D7A64] text-[10px] font-bold flex items-center gap-2 border border-[#a6edd8] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#1D7A64] shrink-0" />
              <span className="truncate">LKPD Fisik di meja</span>
            </div>
          </div>
        </nav>

        {/* Main Work Bench Canvas */}
        <main className="flex-1 p-4 flex flex-col relative h-full w-full overflow-hidden">
          
          {/* PRA-LAB MULTIMEDIA STORYBOARD */}
          {!labTerbuka ? (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 rounded-[32px] p-4 sm:p-6 shadow-2xl relative overflow-hidden border-4 border-slate-800">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-20" />
              
              <div className="max-w-2xl w-full bg-white/95 backdrop-blur-md p-6 rounded-3xl shadow-2xl border border-white/20 flex flex-col items-center relative z-10">
                
                <div className="mb-3">
                  <span className="px-3 py-1 text-[9px] font-extrabold uppercase tracking-widest bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full shadow-md flex items-center gap-1">
                    <Sparkles className="w-3 h-3 animate-spin" /> Fase Pra-Praktikum: Pengantar Kasus Organik
                  </span>
                </div>

                <div className="text-center mb-4">
                  <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center justify-center gap-2">
                    <Video className="w-5 h-5 text-indigo-600" /> Misi 1: Menonton Kisah Misteri Penyakit Andi
                  </h2>
                  <p className="text-[11px] text-slate-500 font-medium">Tonton video petunjuk di bawah ini bersama gurumu untuk menemukan petunjuk zat kimia berbahaya!</p>
                </div>

                {/* BIOSKOP PLAYER CONTAINER */}
                <div className="w-full aspect-video rounded-2xl bg-black relative overflow-hidden shadow-2xl border border-slate-800 group">
                  <video 
                    ref={videoCeritaRef}
                    src="/video/cerita-andi.mp4"
                    poster="/images/thumbnail-pesta-ulang-tahun.png"
                    className="w-full h-full object-contain"
                    onTimeUpdate={() => {
                      if (videoCeritaRef.current) {
                        const current = videoCeritaRef.current.currentTime;
                        setCurrentTime(current);
                        
                        if (current < 4) {
                          setCurrentSubtitle("Suatu hari, Andi tiba-tiba mengeluhkan sakit perut yang sangat hebat setelah jajan di kantin sekolah...");
                        } else if (current >= 4 && current < 9) {
                          setCurrentSubtitle("Dokter mengatakan lapisan mukosa lambungnya teriritasi berat oleh suatu zat yang sangat asam atau pengawet berbahaya.");
                        } else if (current >= 9 && current < 15) {
                          setCurrentSubtitle("Mari kita selidiki sampel jajanan yang dimakan Andi di laboratorium virtual VIREXA untuk menguji kadar pH-nya!");
                        } else {
                          setCurrentSubtitle("Gunakan sensor kamera AI untuk menguji kertas lakmus dan menyelidiki komponen makromolekul organik.");
                        }
                      }
                    }}
                    onLoadedMetadata={() => {
                      if (videoCeritaRef.current) setDuration(videoCeritaRef.current.duration);
                    }}
                    onEnded={() => {
                      setMediaPlaying(false);
                      setMediaFinished(true);
                      setCurrentSubtitle("✨ Video selesai ditonton! Sekarang pintu gerbang laboratorium utama sudah terbuka.");
                      speakText("Video selesai ditonton. Silakan masuk ke meja eksperimen.");
                    }}
                  />

                  {/* Custom Media Timeline Overlay */}
                  <div className={`absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/30 transition-opacity duration-300 flex flex-col justify-end p-4 ${mediaPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}`}>
                    <div className="w-full flex items-center gap-2 mb-1">
                      <span className="text-[9px] font-mono text-white/80">{Math.floor(currentTime / 60)}:{String(Math.floor(currentTime % 60)).padStart(2, '0')}</span>
                      <div className="flex-1 h-1.5 bg-white/20 rounded-full relative overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full transition-all" 
                          style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-mono text-white/80">{Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, '0')}</span>
                    </div>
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
                      <button onClick={() => { setMediaSpeed(0.75); if(videoCeritaRef.current) videoCeritaRef.current.playbackRate = 0.75; }} className={`px-2 py-0.5 text-[9px] font-black rounded-md transition-all ${mediaSpeed === 0.75 ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>0.75x 🐢</button>
                      <button onClick={() => { setMediaSpeed(1); if(videoCeritaRef.current) videoCeritaRef.current.playbackRate = 1; }} className={`px-2 py-0.5 text-[9px] font-black rounded-md transition-all ${mediaSpeed === 1 ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>1.0x</button>
                      <button onClick={() => { setMediaSpeed(1.5); if(videoCeritaRef.current) videoCeritaRef.current.playbackRate = 1.5; }} className={`px-2 py-0.5 text-[9px] font-black rounded-md transition-all ${mediaSpeed === 1.5 ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>1.5x ⚡</button>
                    </div>
                  </div>

                  <button 
                    disabled={!mediaFinished} 
                    onClick={() => setLabTerbuka(true)} 
                    className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-md ${mediaFinished ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:opacity-95 shadow-emerald-100' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
                  >
                    Masuk Meja Eksperimen Virtual 🚀
                  </button>
                  
                  <button onClick={() => setLabTerbuka(true)} className="text-[10px] text-slate-400 hover:text-indigo-600 font-bold transition-colors underline decoration-dotted">
                    (Bypass: Langsung Lewati Video Pengantar)
                  </button>
                </div>
              </div>
            </div>
          ) : (
            
            // EXPERIMENTATION WORKBENCH UTAMA
            <>
              {/* MODAL POP-UP PREDIKSI LAKMUS INTERAKTIF */}
              {showModalPrediksi && (
                <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-[200] flex items-center justify-center p-4">
                  <div className="bg-white rounded-[32px] p-6 max-w-md w-full shadow-2xl border border-indigo-100 text-center animate-[fadeIn_0.25s_ease-out]">
                    <div className="w-14 h-14 bg-gradient-to-tr from-indigo-500 to-purple-500 text-white rounded-2xl flex items-center justify-center mx-auto mb-3 text-2xl shadow-lg shadow-indigo-100">❓</div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight">Tebak Perubahan Lakmus!</h3>
                    <p className="text-xs text-slate-500 mb-5 font-medium px-4">Menurut hipotesismu, apa yang akan terjadi pada kedua indikator kertas lakmus?</p>

                    <div className="space-y-4 text-left mb-6">
                      <div className="p-3.5 bg-gradient-to-br from-rose-50 to-orange-50 border border-rose-100 rounded-2xl shadow-sm">
                        <label className="text-[11px] font-extrabold text-rose-950 block mb-2">1. Kertas Lakmus <span className="text-rose-600">MERAH</span> akan:</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button onClick={() => setPrediksiMerah('merah')} className={`py-2 px-3 text-xs font-bold rounded-xl border text-center transition-all ${prediksiMerah === 'merah' ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-100' : 'bg-white text-slate-700 border-slate-200 hover:border-rose-300'}`}>Tetap MERAH</button>
                          <button onClick={() => setPrediksiMerah('biru')} className={`py-2 px-3 text-xs font-bold rounded-xl border text-center transition-all ${prediksiMerah === 'biru' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100' : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'}`}>Berubah BIRU</button>
                        </div>
                      </div>

                      <div className="p-3.5 bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100 rounded-2xl shadow-sm">
                        <label className="text-[11px] font-extrabold text-indigo-950 block mb-2">2. Kertas Lakmus <span className="text-blue-600">BIRU</span> akan:</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button onClick={() => setPrediksiBiru('biru')} className={`py-2 px-3 text-xs font-bold rounded-xl border text-center transition-all ${prediksiBiru === 'biru' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100' : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'}`}>Tetap BIRU</button>
                          <button onClick={() => setPrediksiBiru('merah')} className={`py-2 px-3 text-xs font-bold rounded-xl border text-center transition-all ${prediksiBiru === 'merah' ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-100' : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'}`}>Berubah MERAH</button>
                        </div>
                      </div>
                    </div>

                    <button 
                      disabled={!prediksiMerah || !prediksiBiru} 
                      onClick={submitPrediksiSiswa}
                      className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-xl shadow-indigo-100"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Lihat Reaksi Hasil Eksperimen</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAMPILAN PROMPT DETEKSI KARTU REAGEN */}
              {promptZat && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[100] w-11/12 max-w-[480px] bg-white border-2 border-indigo-500 p-3.5 rounded-2xl shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-[bounce_0.8s_ease-in-out]">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl flex items-center justify-center text-2xl shrink-0 shadow-inner">{promptZat.icon}</div>
                    <div className="text-left">
                      <span className="bg-indigo-600 text-white text-[8px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">Card Detected</span>
                      <h3 className="font-display text-sm font-black text-slate-950 leading-tight mt-0.5">{promptZat.nama}</h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                    <button onClick={() => tuangkanBahan(promptZat.nama)} className="px-3 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-xl text-[10px] flex items-center gap-1 shadow-md hover:opacity-95 active:scale-95 transition-all">
                      <ThumbsUp className="h-3.5 w-3.5" /> <span>Tuang (👍)</span>
                    </button>
                    <button onClick={tolakBahan} className="px-3 py-2 bg-rose-50 text-rose-700 font-bold rounded-xl text-[10px] flex items-center gap-1 hover:bg-rose-100 border border-rose-200 transition-all">
                      <XCircle className="h-3.5 w-3.5" /> <span>Batal (🖐️)</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TATA LETAK 3 KOLOM UTAMA */}
              <div className="w-full h-full flex flex-col lg:flex-row gap-4 relative z-10 overflow-hidden max-w-[1440px] mx-auto">
                
                {/* KOLOM 1: AI CAMERA DUAL MODEL */}
                <div className="flex-1 w-full lg:w-1/3 bg-gradient-to-b from-[#E8E5FF]/40 to-white rounded-[28px] p-4 border border-indigo-100/70 flex flex-col h-full overflow-hidden shrink-0 shadow-sm">
                  <div className="flex justify-between items-center mb-3 shrink-0">
                    <h3 className="font-extrabold text-xs text-indigo-900 flex items-center gap-2">
                      <Camera className="h-4 w-4 text-indigo-600 animate-pulse" />
                      <span>Kamera Komputer Vision AI</span>
                    </h3>
                    {cameraActive && (
                      <span className="px-2.5 py-0.5 bg-gradient-to-r from-rose-500 to-red-600 text-white rounded-full text-[8px] font-black flex items-center gap-1 shadow-md">
                        <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" /> LIVE SCANNER
                      </span>
                    )}
                  </div>

                  <div className="w-full flex-1 rounded-2xl bg-slate-950 relative overflow-hidden flex items-center justify-center border-2 border-indigo-100 min-h-0 shadow-inner">
                    {cameraActive ? (
                      <>
                        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform scale-x-[-1]" />
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-400 to-transparent animate-[scan_2s_linear_infinite] z-10" />
                        <button onClick={matikanKamera} className="absolute top-2 right-2 bg-rose-600/90 backdrop-blur text-white font-bold text-[9px] px-2.5 py-1 rounded-xl hover:bg-rose-700 transition-colors shadow-md">Matikan</button>
                      </>
                    ) : (
                      <div className="text-center p-4">
                        <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-xl mx-auto mb-3 animate-pulse">📷</div>
                        <button onClick={aktifkanKamera} className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold rounded-xl text-xs tracking-wider transition-all shadow-lg">Nyalakan Sensor Kamera</button>
                      </div>
                    )}

                    {cameraActive && (
                      <div className="absolute bottom-2 inset-x-2 bg-slate-900/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-white flex flex-col gap-0.5 z-20 shadow-xl">
                        <span className="text-[9px] font-bold text-indigo-300">TM (Kartu): <span className="text-white">{aiPrediction}</span></span>
                        <span className="text-[9px] font-bold text-emerald-300">MP (Gestur): <span className="text-white">{gesturePrediction}</span></span>
                      </div>
                    )}
                  </div>

                  {/* PANEL PANDUAN GESTUR */}
                  <div className="mt-3 p-3 bg-gradient-to-br from-indigo-900 to-slate-900 text-indigo-100 rounded-2xl border border-indigo-950 shrink-0">
                    <h4 className="text-[10px] font-black text-indigo-300 flex items-center gap-1.5 mb-1.5"><AlertTriangle className="w-3 h-3 text-amber-400"/>PANDUAN SMART GESTUR LAB</h4>
                    <p className="text-[9px] text-indigo-200/90 leading-relaxed font-medium space-y-1">
                      1. Masukkan Larutan &gt; Pindai kartu, angkat <strong className="text-amber-400">Jempol (👍)</strong>.<br/>
                      2. Batal Scan Kartu &gt; Angkat <strong className="text-amber-400">5 Jari Terbuka (🖐️)</strong>.<br/>
                      3. Celup Kertas Lakmus &gt; Angkat <strong className="text-amber-400">Dua Jari / Peace (✌️)</strong>.<br/>
                      4. Aduk & Presisi AI &gt; <strong className="text-amber-400">Kepalkan Tangan (✊)</strong> sesudah mengisi tebakan.
                    </p>
                  </div>
                </div>

                {/* KOLOM 2: MEJA TABUNG REAKSI & CAMPURAN */}
                <div 
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`flex-1 w-full lg:w-1/3 bg-white rounded-[28px] p-4 border flex flex-col h-full overflow-hidden transition-all duration-300 relative shrink-0 shadow-sm ${isDraggingOver ? "border-indigo-500 bg-indigo-50/30 scale-99" : "border-slate-200"}`}
                >
                  <div className="flex justify-between items-center mb-3 shrink-0 border-b border-slate-100 pb-2.5">
                    <div className="flex flex-col text-left">
                      <h3 className="font-display font-black text-slate-900 text-sm tracking-tight">Meja Reaksi Kimia</h3>
                      <span className="text-[9px] text-indigo-600 font-extrabold uppercase tracking-wide">Volume: {bahanList.length}/3 Reagen</span>
                    </div>
                    {bahanList.length > 0 && (
                      <button onClick={resetTabungReaksi} className="px-2.5 py-1 bg-rose-50 text-rose-700 font-extrabold rounded-xl text-[10px] hover:bg-rose-100 border border-rose-200 flex items-center gap-1 shadow-sm">
                        <Trash2 className="h-3 w-3" /> Flush Lab
                      </button>
                    )}
                  </div>

                  {/* Area Visual Tabung & Lakmus */}
                  <div className="h-44 flex gap-6 items-center justify-center relative w-full pb-2 shrink-0 bg-gradient-to-b from-slate-50 to-white border border-slate-100 rounded-2xl shadow-inner">
                    
                    {/* ELEMEN STRIP LAKMUS */}
                    <div className="flex flex-col gap-2 p-2 bg-white border border-slate-200 rounded-xl shadow-sm shrink-0 items-center justify-center w-[100px] relative overflow-hidden h-[150px]">
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest text-center border-b border-slate-50 pb-1 w-full">Lakmus Strip</span>
                      
                      <div className={`flex gap-4 transition-all duration-1000 ${kertasDiturunkan ? "translate-y-6" : "translate-y-0"}`}>
                        <div className="flex flex-col items-center gap-1">
                          <div 
                            className="w-3.5 rounded-b transition-colors duration-700 shadow-md border border-black/10 relative overflow-hidden"
                            style={{ backgroundColor: warnaLakmusMerah, height: '70px' }}
                          >
                            <div className="absolute top-0 inset-x-0 h-4 bg-black/10" />
                          </div>
                          <span className="text-[8px] font-extrabold text-slate-500">M</span>
                        </div>

                        <div className="flex flex-col items-center gap-1">
                          <div 
                            className="w-3.5 rounded-b transition-colors duration-700 shadow-md border border-black/10 relative overflow-hidden"
                            style={{ backgroundColor: warnaLakmusBiru, height: '70px' }}
                          >
                            <div className="absolute top-0 inset-x-0 h-4 bg-black/10" />
                          </div>
                          <span className="text-[8px] font-extrabold text-slate-500">B</span>
                        </div>
                      </div>
                    </div>

                    {/* Tabung Reaksi Utama */}
                    <div className="relative w-24 h-36 flex items-end justify-center">
                      <div className="absolute inset-0 border-[6px] border-indigo-600/10 rounded-b-full rounded-t-2xl bg-white/40 backdrop-blur-md z-10 overflow-hidden shadow-md flex flex-col justify-end">
                        <div 
                          className="absolute bottom-0 left-0 w-full transition-all duration-1000 opacity-90"
                          style={{ 
                            height: bahanList.length === 1 ? '33%' : bahanList.length === 2 ? '63%' : bahanList.length === 3 ? '88%' : '0%', 
                            backgroundColor: warnaCampuranHex 
                          }}
                        >
                          {bahanList.length > 0 && (
                            <>
                              <div className="liquid-bubble w-1 h-1 left-4 bottom-2" style={{ animationDelay: '0.2s' }} />
                              <div className="liquid-bubble w-1.5 h-1.5 left-10 bottom-4" style={{ animationDelay: '0.7s' }} />
                              <div className="liquid-bubble w-1 h-1 right-6 bottom-6" style={{ animationDelay: '1.3s' }} />
                            </>
                          )}
                        </div>
                      </div>
                      
                      {/* Monitor Output pH AI */}
                      {tahapEksperimen === 'presisi' && (
                        <div className="absolute top-6 left-[105%] z-30 bg-slate-900 text-white p-2.5 rounded-2xl shadow-xl flex flex-col items-center min-w-[85px] border border-indigo-500 animate-[bounce_0.4s_ease-out]">
                          <span className="text-[8px] font-extrabold uppercase opacity-60 tracking-wider text-indigo-300">METER pH</span>
                          <span className="text-lg font-black leading-none my-1 text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-300">{pHCampuran.toFixed(1)}</span>
                          <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-md shadow-sm text-center w-full uppercase ${
                            pHCampuran < 6.5 ? 'bg-rose-600 text-white' : pHCampuran > 7.5 ? 'bg-amber-500 text-slate-950' : 'bg-emerald-600 text-white'
                          }`}>
                            {pHCampuran < 6.5 ? 'ASAM' : pHCampuran > 7.5 ? 'BASA' : 'NETRAL'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* KONTROL ALUR LAB */}
                  <div className="my-2.5 p-2 bg-indigo-50/70 rounded-xl border border-indigo-100/80 flex flex-col items-center text-center w-full shrink-0">
                    {tahapEksperimen === 'scan' && (
                      <div className="w-full flex flex-col gap-1">
                        <p className="text-[9px] font-bold text-indigo-950 leading-tight">
                          {bahanList.length === 0 
                            ? "Scan kartu reagen atau ketuk item pada rak reagen di bawah." 
                            : `Campuran terisi ${bahanList.length}/3 reagen. Lakukan celup indikator lakmus.`}
                        </p>
                        {bahanList.length > 0 && (
                          <button 
                            onClick={turunkanKertasLakmus} 
                            className="mt-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[9px] rounded-lg w-full transition-all animate-pulse"
                          >
                            ✌️ Celupkan Kertas Lakmus Sekarang
                          </button>
                        )}
                      </div>
                    )}
                    {tahapEksperimen === 'dicelup' && (
                      <p className="text-[9px] font-black text-amber-700 animate-pulse py-1">Menunggu konfirmasi nilai tebakan indikator lakmus...</p>
                    )}
                    {tahapEksperimen === 'prediksi_selesai' && (
                      <button onClick={bukaPengukuranPresisi} className="px-3 py-1.5 bg-emerald-600 text-white font-bold text-[9px] rounded-lg w-full animate-pulse shadow-md">✊ Kepalkan Tangan Untuk Aduk & Cek pH AI</button>
                    )}
                    {tahapEksperimen === 'presisi' && (
                      <p className="text-[9px] font-black text-emerald-800 py-1">Analisis kimia homogen selesai. Catat hasilnya pada LKPD Fisik!</p>
                    )}
                  </div>

                  {/* RAK REAGEN */}
                  <div className="w-full pt-2 border-t border-slate-100 flex-1 overflow-hidden flex flex-col">
                    <span className="text-[8.5px] font-black text-slate-400 uppercase tracking-widest block mb-2 shrink-0">Rak Reagen Organik</span>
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
                            style={{ borderLeftColor: item.warnaHex }}
                            className={`p-2 rounded-xl text-[10px] font-extrabold flex items-center gap-2 border border-l-4 border-slate-200 transition-all ${
                              isDisabled 
                                ? "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed opacity-40 shadow-none" 
                                : "bg-white text-slate-800 hover:border-indigo-300 hover:-translate-y-0.5 cursor-grab shadow-sm"
                            }`}
                          >
                            <span className="text-lg shrink-0">{item.icon}</span>
                            <span className="truncate">{key}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* KOLOM 3: FULL BODY ORGAN MONITOR */}
                <div className="flex-1 w-full lg:w-1/3 bg-white rounded-[28px] p-4 border border-slate-200 flex flex-col h-full overflow-hidden shrink-0 relative shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-2.5 shrink-0">
                    <h3 className="font-display font-black text-indigo-900 text-sm tracking-tight">Monitor Anatomi Tubuh</h3>
                    <Activity className="h-4 w-4 text-rose-500 animate-[pulse_1s_infinite]" />
                  </div>

                  {/* Canvas Visual Tubuh Manusia */}
                  <div className="flex-1 bg-slate-950 rounded-2xl border border-slate-900 relative flex justify-center items-center p-2 min-h-0 overflow-hidden shadow-inner">
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] opacity-40" />
                    
                    {tahapEksperimen === 'presisi' ? (
                      <>
                        <img 
                           src="/images/human-body.png" 
                           alt="Anatomi Full Body" 
                           className="h-full w-auto object-contain drop-shadow-[0_0_15px_rgba(99,102,241,0.3)] z-10 opacity-100 animate-[fadeIn_0.5s_ease-out]" 
                        />

                        {/* EFEK GIGI HANCUR */}
                        <div className="absolute top-[23%] left-[50%] -translate-x-1/2 z-20 flex justify-center items-center">
                           {gigiHealth < 80 ? (
                             <div className="relative flex items-center justify-center">
                               <div className="absolute w-8 h-8 bg-amber-500/40 rounded-full blur-md animate-ping" />
                               <span className="text-xl animate-bounce z-30 drop-shadow">⚡🦷💥</span>
                             </div>
                           ) : (
                             <div className="w-2.5 h-2.5 rounded-full border-2 border-white bg-emerald-400 z-30" />
                           )}
                        </div>

                        {/* EFEK LAMBUNG TERBAKAR */}
                        <div className="absolute top-[42%] left-[52%] -translate-x-1/2 z-20 flex justify-center items-center">
                           {lambungHealth < 80 ? (
                             <div className="relative flex items-center justify-center">
                               <div className="absolute w-14 h-14 bg-rose-600/40 rounded-full blur-xl animate-pulse" />
                               <div className="absolute w-8 h-8 bg-amber-500/50 rounded-full blur-lg animate-ping" />
                               <span className="text-2xl animate-[pulse_0.7s_infinite] z-30 filter drop-shadow">🔥🤢🔥</span>
                             </div>
                           ) : (
                             <div className="w-3.5 h-3.5 rounded-full border-2 border-white bg-emerald-400 z-30" />
                           )}
                        </div>

                        {/* EFEK GINJAL TOKSIK */}
                        <div className="absolute top-[55%] left-[48%] -translate-x-1/2 z-20 flex justify-center items-center">
                           {ginjalHealth < 80 ? (
                             <div className="relative flex items-center justify-center">
                               <div className="absolute w-14 h-14 bg-purple-600/40 rounded-full blur-xl animate-pulse" />
                               <span className="text-2xl animate-spin z-30 drop-shadow" style={{ animationDuration: '2.5s' }}>☣️☠️</span>
                             </div>
                           ) : (
                             <div className="w-3.5 h-3.5 rounded-full border-2 border-white bg-emerald-400 z-30" />
                           )}
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0 bg-slate-900/40 flex flex-col items-center justify-center p-4 text-center z-30 backdrop-blur-[2px]">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-2">
                          <Info className="w-5 h-5 animate-pulse" />
                        </div>
                        <h4 className="text-xs font-black text-white tracking-wide">Monitor Organ Terkunci</h4>
                        <p className="text-[10px] text-slate-400 max-w-[200px] leading-relaxed mt-0.5">Selesaikan tahapan uji presisi meter pH untuk membuka visualisasi simulasi patologis internal organ tubuh.</p>
                      </div>
                    )}
                  </div>

                  {/* KONTROL STATUS BAR 3 ORGAN */}
                  <div className="flex flex-col gap-2.5 mt-3 shrink-0 bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
                    <div className="flex gap-2.5 items-center text-left">
                      <div className="w-6 h-6 bg-white shadow-sm border border-slate-100 rounded-lg flex items-center justify-center shrink-0 text-xs">🦷</div>
                      <div className="flex-grow">
                        <div className="flex justify-between items-end mb-0.5">
                          <span className="text-[9px] font-black text-slate-800">Email Lapisan Gigi</span>
                          <span className={`text-[9px] font-black ${tahapEksperimen === 'presisi' && gigiHealth < 80 ? "text-rose-600" : "text-emerald-600"}`}>{tahapEksperimen === 'presisi' ? `${gigiHealth}%` : '--'}</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-500 ${tahapEksperimen === 'presisi' && gigiHealth < 80 ? "bg-gradient-to-r from-orange-500 to-rose-500" : "bg-gradient-to-r from-emerald-400 to-teal-500"}`} style={{ width: tahapEksperimen === 'presisi' ? `${gigiHealth}%` : '100%' }} />
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2.5 items-center text-left">
                      <div className="w-6 h-6 bg-white shadow-sm border border-slate-100 rounded-lg flex items-center justify-center shrink-0 text-xs">🤢</div>
                      <div className="flex-grow">
                        <div className="flex justify-between items-end mb-0.5">
                          <span className="text-[9px] font-black text-slate-800">Dinding Mukosa Lambung</span>
                          <span className={`text-[9px] font-black ${tahapEksperimen === 'presisi' && lambungHealth < 80 ? "text-rose-600" : "text-emerald-600"}`}>{tahapEksperimen === 'presisi' ? `${lambungHealth}%` : '--'}</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-500 ${tahapEksperimen === 'presisi' && lambungHealth < 80 ? "bg-gradient-to-r from-orange-500 to-rose-500" : "bg-gradient-to-r from-emerald-400 to-teal-500"}`} style={{ width: tahapEksperimen === 'presisi' ? `${lambungHealth}%` : '100%' }} />
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2.5 items-center text-left">
                      <div className="w-6 h-6 bg-white shadow-sm border border-slate-100 rounded-lg flex items-center justify-center shrink-0 text-xs">💧</div>
                      <div className="flex-grow">
                        <div className="flex justify-between items-end mb-0.5">
                          <span className="text-[9px] font-black text-slate-800">Filtrasi Glomerulus Ginjal</span>
                          <span className={`text-[9px] font-black ${tahapEksperimen === 'presisi' && ginjalHealth < 80 ? "text-purple-600" : "text-emerald-600"}`}>{tahapEksperimen === 'presisi' ? `${ginjalHealth}%` : '--'}</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-500 ${tahapEksperimen === 'presisi' && ginjalHealth < 80 ? "bg-gradient-to-r from-purple-500 to-indigo-600" : "bg-gradient-to-r from-emerald-400 to-teal-500"}`} style={{ width: tahapEksperimen === 'presisi' ? `${ginjalHealth}%` : '100%' }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={handleSelesaiPraktikum}
                    disabled={tahapEksperimen !== 'presisi'}
                    className="w-full mt-3 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black rounded-xl text-xs tracking-wider shadow-lg disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shrink-0 transition-all"
                  >
                    <span>Selesai Praktikum & Simpan</span>
                    <ArrowRight className="h-4 w-4" />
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
          <div className="w-76 h-84 bg-white rounded-3xl shadow-2xl border border-indigo-50 flex flex-col overflow-hidden animate-[fadeIn_0.2s_ease-out]">
            <div className="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-purple-600 p-3 text-white">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
                <h4 className="text-[10px] font-black uppercase tracking-widest">VirexaBot AI System</h4>
              </div>
              <button onClick={() => setChatOpen(false)} className="text-white font-extrabold text-lg hover:opacity-70 transition-opacity">×</button>
            </div>
            
            <div className="flex-grow p-3 overflow-y-auto space-y-2.5 bg-slate-50 text-left">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`p-2.5 rounded-2xl text-[10px] font-bold leading-relaxed max-w-[85%] ${msg.role === 'user' ? "bg-indigo-600 text-white ml-auto rounded-tr-none shadow-sm" : "bg-white text-slate-800 border border-indigo-50/60 mr-auto rounded-tl-none shadow-sm"}`}>
                  {msg.text}
                </div>
              ))}
              {chatLoading && <div className="p-2.5 bg-white text-slate-400 rounded-2xl text-[9px] font-extrabold italic animate-pulse">Sedang menganalisis senyawa...</div>}
            </div>

            <div className="p-2 border-t border-slate-100 flex gap-2 bg-white">
              <input 
                type="text" 
                placeholder="Tanya efek senyawa atau zat..." 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") kirimObrolanKeAI(); }}
                className="flex-grow bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] focus:outline-none focus:border-indigo-500 font-bold"
              />
              <button onClick={kirimObrolanKeAI} className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow-md transition-colors">
                <Send className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}

        <button onClick={() => setChatOpen(!chatOpen)} className="w-13 h-13 rounded-full bg-gradient-to-tr from-white to-indigo-50 shadow-2xl border-4 border-indigo-600 flex items-center justify-center p-1 hover:scale-108 transition-all active:scale-95">
          <span className="text-2xl animate-pulse">🤖</span>
        </button>
      </div>

    </div>
  );
}