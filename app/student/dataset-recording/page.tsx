"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { 
  Camera, 
  Video, 
  Square, 
  RotateCcw, 
  Save, 
  Trash2, 
  Download, 
  ArrowLeft, 
  Sparkles, 
  UserCheck, 
  Sliders, 
  FileSpreadsheet, 
  FileCode, 
  Play, 
  Pause,
  AlertCircle,
  CheckCircle2,
  PlusCircle,
  Eye,
  Info,
  ShieldCheck,
  Folder,
  FolderCheck,
  Image as ImageIcon,
  Zap,
  HardDrive
} from "lucide-react";
import {
  classifyHandGesture,
  drawHandSkeleton,
  GestureResult,
  HandLandmark
} from "@/lib/gestureRecognition";
import {
  saveDatasetRecording,
  getAllRecordingMetadata,
  getRecordingById,
  deleteRecordingById,
  downloadRawVideo,
  exportDatasetToCSV,
  exportDatasetToJSON,
  saveCapturedImage,
  getAllCapturedImages,
  deleteCapturedImage,
  clearAllCapturedImages,
  saveImageToFileSystemDirectory,
  exportImagesToZip,
  uploadImageToGoogleDriveWebhook,
  DatasetRecordingItem,
  RecordingMetadata,
  LandmarkFrame,
  RecordingConditions,
  CapturedImageItem
} from "@/lib/datasetStorage";

const DEFAULT_GESTURES = [
  { id: "Thumb Up", label: "Thumb Up (👍)", desc: "Konfirmasi & Tuang Reagen" },
  { id: "Open Palm", label: "Open Palm (🖐️)", desc: "Batal Pilihan / Tindakan" },
  { id: "Peace", label: "Peace / V Sign (✌️)", desc: "Ambil & Celup Kertas Lakmus" },
  { id: "Fist", label: "Fist (✊)", desc: "Aduk Campuran & Cek pH" },
  { id: "Pointing", label: "Pointing (👉)", desc: "Arahkan Telunjuk / Pilih Bahan" },
];

function ImageCard({ img, onDelete }: { img: CapturedImageItem; onDelete: () => void }) {
  const [url, setUrl] = useState<string>("");
  useEffect(() => {
    const u = URL.createObjectURL(img.imageBlob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [img.imageBlob]);

  return (
    <div className="relative group rounded-xl overflow-hidden bg-slate-900 border border-slate-800 p-2 flex flex-col hover:border-indigo-500/50 transition-all">
      <div className="w-full aspect-video bg-black rounded-lg overflow-hidden relative mb-2">
        {url && <img src={url} alt={img.filename} className="w-full h-full object-cover" />}
        <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/75 text-[9px] font-black text-emerald-300">
          📁 {img.gestureLabel}
        </span>
      </div>
      <div className="text-[10px] text-slate-200 font-mono truncate font-bold">{img.filename}</div>
      <div className="flex justify-between items-center text-[9px] text-slate-400 mt-1.5 pt-1.5 border-t border-slate-800/80">
        <span className="font-mono text-indigo-400 font-bold">{img.participantId}</span>
        <button
          onClick={onDelete}
          title="Hapus foto dari IndexedDB"
          className="text-rose-400 hover:text-rose-300 p-1 rounded hover:bg-rose-950/40"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}

export default function DatasetRecordingPage() {
  const router = useRouter();

  // State Persetujuan Etika Penelitian (Informed Consent)
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);

  // Metadata Sesi Perekaman
  const [participantId, setParticipantId] = useState("P001");
  const [selectedGesture, setSelectedGesture] = useState("Thumb Up");
  const [customGestures, setCustomGestures] = useState<string[]>([]);
  const [newGestureInput, setNewGestureInput] = useState("");
  const [handedness, setHandedness] = useState<"Right" | "Left">("Right");
  const [conditions, setConditions] = useState<RecordingConditions>({
    lighting: "Terang",
    background: "Polos",
    posture: "Duduk",
    distance: "Sedang (40-70cm)",
  });

  // State Kamera & Perekaman
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  // Buffer Perekaman Aktif Video & Landmark
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [recordedFrames, setRecordedFrames] = useState<LandmarkFrame[]>([]);
  const [showReviewModal, setShowReviewModal] = useState(false);

  // --- STATE KHUSUS CAPTURE GAMBAR PER FOLDER CLASS ---
  const [targetDirHandle, setTargetDirHandle] = useState<any | null>(null);
  const [targetDirName, setTargetDirName] = useState<string | null>(null);
  const [isCapturingImage, setIsCapturingImage] = useState(false);
  const [isBurstCapturing, setIsBurstCapturing] = useState(false);
  const [burstProgress, setBurstProgress] = useState<{ current: number; total: number } | null>(null);
  const [includeSkeleton, setIncludeSkeleton] = useState(false);
  const [capturedImages, setCapturedImages] = useState<CapturedImageItem[]>([]);
  const [lastCaptureFeedback, setLastCaptureFeedback] = useState<string | null>(null);
  const [datasetViewTab, setDatasetViewTab] = useState<"images" | "videos">("images");

  // MediaPipe Live Tracking
  const [liveGesture, setLiveGesture] = useState<GestureResult | null>(null);
  const liveLandmarksRef = useRef<HandLandmark[] | null>(null);

  // Daftar Arsip Dataset di IndexedDB
  const [recordingsList, setRecordingsList] = useState<RecordingMetadata[]>([]);
  const [filterParticipant, setFilterParticipant] = useState("all");
  const [filterGesture, setFilterGesture] = useState("all");
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string | null>(null);

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const handsModelRef = useRef<any>(null);
  const animRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const videoChunksRef = useRef<Blob[]>([]);
  const landmarkBufferRef = useRef<LandmarkFrame[]>([]);
  const recordStartTimeRef = useRef<number>(0);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isProcessingRef = useRef<boolean>(false);
  const targetDirHandleRef = useRef<any | null>(null);

  // Ambil metadata dataset dari IndexedDB
  const refreshDatasetList = useCallback(async () => {
    try {
      const list = await getAllRecordingMetadata();
      setRecordingsList(list);
    } catch (e) {
      console.error("Gagal memuat list dataset:", e);
    }
  }, []);

  // Ambil dataset gambar dari IndexedDB
  const refreshCapturedImagesList = useCallback(async () => {
    try {
      const list = await getAllCapturedImages();
      setCapturedImages(list);
    } catch (e) {
      console.error("Gagal memuat list gambar:", e);
    }
  }, []);

  useEffect(() => {
    // Periksa status consent
    const consent = localStorage.getItem("virexa_research_consent_accepted");
    if (consent === "true") {
      setConsentAccepted(true);
    }
    refreshDatasetList();
    refreshCapturedImagesList();
  }, [refreshDatasetList, refreshCapturedImagesList]);

  // Load MediaPipe Hands
  useEffect(() => {
    let isMounted = true;
    const loadMP = async () => {
      try {
        if (!(window as any).Hands) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js";
            script.crossOrigin = "anonymous";
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("Gagal mengunduh MediaPipe Hands"));
            document.head.appendChild(script);
          });
        }

        if ((window as any).Hands && isMounted) {
          const hands = new (window as any).Hands({
            locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
          });
          hands.setOptions({
            maxNumHands: 1,
            modelComplexity: 1,
            minDetectionConfidence: 0.65,
            minTrackingConfidence: 0.55,
          });
          hands.onResults(onMediaPipeResults);
          handsModelRef.current = hands;
        }
      } catch (err) {
        console.error("MediaPipe load error:", err);
      }
    };

    loadMP();

    return () => {
      isMounted = false;
      matikanKamera();
    };
  }, []);

  const onMediaPipeResults = useCallback((results: any) => {
    if (canvasRef.current && videoRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
      }
      const ctx = canvas.getContext("2d");
      if (ctx) {
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
          const landmarks: HandLandmark[] = results.multiHandLandmarks[0];
          liveLandmarksRef.current = landmarks;
          const detectedHandedness = results.multiHandedness?.[0]?.label === "Left" ? "Left" : "Right";
          const classified = classifyHandGesture(landmarks, detectedHandedness);
          setLiveGesture(classified);

          // Render live skeleton overlay
          drawHandSkeleton(ctx, landmarks, canvas.width, canvas.height, classified, true);

          // JIKA SEDANG MEREKAM: simpan koordinat frame ini ke landmark buffer
          if (isRecording) {
            const now = Date.now();
            const timestampMs = now - recordStartTimeRef.current;
            landmarkBufferRef.current.push({
              frameIndex: landmarkBufferRef.current.length,
              timestampMs,
              landmarks: landmarks.map((l) => ({ x: l.x, y: l.y, z: l.z ?? 0 })),
            });
          }
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          setLiveGesture(null);
          liveLandmarksRef.current = null;
        }
      }
    }
  }, [isRecording]);

  const loopAI = useCallback(async () => {
    if (!videoRef.current || !streamRef.current) return;
    try {
      if (videoRef.current.readyState >= 2 && handsModelRef.current && !isProcessingRef.current) {
        isProcessingRef.current = true;
        await handsModelRef.current.send({ image: videoRef.current });
        isProcessingRef.current = false;
      }
    } catch (e) {
      isProcessingRef.current = false;
    }

    if (streamRef.current) {
      animRef.current = requestAnimationFrame(loopAI);
    }
  }, []);

  const matikanKamera = useCallback(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  const aktifkanKamera = async () => {
    setCameraLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setCameraLoading(false);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().then(() => loopAI()).catch(console.error);
        }
      }, 250);
    } catch (err: any) {
      console.error("Gagal menyalakan kamera:", err);
      setCameraLoading(false);
      alert("Kamera tidak dapat diakses. Mohon periksa izin webcam browser Anda.");
    }
  };

  // Mulai Countdown 3-2-1 sebelum merekam
  const triggerStartCountdown = () => {
    if (!cameraActive) {
      alert("Nyalakan sensor kamera terlebih dahulu.");
      return;
    }
    setCountdown(3);
    const countTimer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(countTimer);
          mulaiPerekamanAktif();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Mulai Perekaman Video & Landmark Sebenarnya
  const mulaiPerekamanAktif = () => {
    if (!streamRef.current) return;

    videoChunksRef.current = [];
    landmarkBufferRef.current = [];
    recordStartTimeRef.current = Date.now();
    setRecordingSeconds(0);

    try {
      // Prioritaskan webm codec vp8 / vp9
      let mimeType = "video/webm;codecs=vp8";
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = "video/webm";
      }

      const recorder = new MediaRecorder(streamRef.current, { mimeType });
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          videoChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const fullBlob = new Blob(videoChunksRef.current, { type: mimeType });
        const videoUrl = URL.createObjectURL(fullBlob);
        setRecordedBlob(fullBlob);
        setRecordedVideoUrl(videoUrl);
        setRecordedFrames([...landmarkBufferRef.current]);
        setShowReviewModal(true);
      };

      mediaRecorderRef.current = recorder;
      recorder.start(100); // chunk tiap 100ms
      setIsRecording(true);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Gagal memulai MediaRecorder:", err);
      alert("Peramban Anda tidak mendukung MediaRecorder video webm.");
    }
  };

  // Hentikan Perekaman
  const hentikanPerekaman = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }
  };

  // Simpan sample ke IndexedDB
  const simpanSampleKeDataset = async () => {
    if (!recordedBlob) return;

    const sessionId = `REC-${Date.now().toString().slice(-6)}`;
    const durationMs = Date.now() - recordStartTimeRef.current;

    const newItem: DatasetRecordingItem = {
      id: `${participantId}_${selectedGesture.replace(/\s+/g, "")}_${sessionId}`,
      participantId,
      sessionId,
      gestureLabel: selectedGesture,
      handedness,
      durationMs,
      frameCount: recordedFrames.length,
      conditions,
      status: "valid",
      timestamp: new Date().toISOString(),
      videoBlob: recordedBlob,
      landmarkFrames: recordedFrames,
    };

    try {
      await saveDatasetRecording(newItem);
      await refreshDatasetList();
      setShowReviewModal(false);
      setRecordedBlob(null);
      setRecordedVideoUrl(null);
      setRecordedFrames([]);
      alert(`Sample ${newItem.gestureLabel} untuk ${participantId} berhasil disimpan ke dataset!`);
    } catch (err: any) {
      console.error("Gagal menyimpan dataset ke IndexedDB:", err);
      alert("Gagal menyimpan rekaman ke penyimpanan lokal: " + err.message);
    }
  };

  // Hapus sample dari modal review
  const buangHasilRekaman = () => {
    if (recordedVideoUrl) URL.revokeObjectURL(recordedVideoUrl);
    setRecordedBlob(null);
    setRecordedVideoUrl(null);
    setRecordedFrames([]);
    setShowReviewModal(false);
  };

  // Tambah kelas gesture dinamis baru
  const handleAddCustomGesture = () => {
    if (!newGestureInput.trim()) return;
    const name = newGestureInput.trim();
    if (!customGestures.includes(name) && !DEFAULT_GESTURES.some((g) => g.id === name)) {
      setCustomGestures((prev) => [...prev, name]);
      setSelectedGesture(name);
    }
    setNewGestureInput("");
  };

  // Hapus sample tersimpan
  const handleDeleteSample = async (id: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus sample ${id} dari dataset?`)) {
      await deleteRecordingById(id);
      await refreshDatasetList();
    }
  };

  // --- FUNGSI CAPTURE GAMBAR PER FOLDER KELAS ---

  // Hubungkan folder laptop / Google Drive Desktop via File System Access API
  const pilihFolderTargetDrive = async () => {
    try {
      if (!('showDirectoryPicker' in window)) {
        alert("Browser Anda belum mendukung File System Access API langsung. Anda tetap dapat melakukan capture gambar, dan mengunduh seluruhnya sebagai file ZIP yang otomatis terbagi per folder kelas!");
        return;
      }
      const handle = await (window as any).showDirectoryPicker({ mode: "readwrite" });
      targetDirHandleRef.current = handle;
      setTargetDirHandle(handle);
      setTargetDirName(handle.name);
      setLastCaptureFeedback(`Folder aktif terhubung: "${handle.name}". Foto otomatis tersimpan langsung ke subfolder class!`);
    } catch (err: any) {
      if (err.name !== "AbortError") {
        console.error("Gagal memilih folder:", err);
        alert("Gagal memilih folder: " + err.message);
      }
    }
  };

  // Helper untuk mengambil Blob JPEG dari webcam
  const getWebcamFrameBlob = async (withOverlay: boolean): Promise<Blob | null> => {
    if (!videoRef.current) return null;
    const video = videoRef.current;
    const offCanvas = document.createElement("canvas");
    offCanvas.width = video.videoWidth || 640;
    offCanvas.height = video.videoHeight || 480;
    const ctx = offCanvas.getContext("2d");
    if (!ctx) return null;

    // Mirror effect selfie
    ctx.translate(offCanvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, offCanvas.width, offCanvas.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    if (withOverlay && canvasRef.current) {
      ctx.drawImage(canvasRef.current, 0, 0, offCanvas.width, offCanvas.height);
    }

    return new Promise((resolve) => {
      offCanvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.92);
    });
  };

  // Ambil 1 foto snapshot gestur saat ini
  const captureSingleImage = async () => {
    if (!cameraActive || !videoRef.current) {
      alert("Nyalakan sensor kamera terlebih dahulu.");
      return;
    }
    setIsCapturingImage(true);
    try {
      const blob = await getWebcamFrameBlob(includeSkeleton);
      if (!blob) throw new Error("Gagal mengekstrak frame gambar dari webcam.");

      const cleanClass = selectedGesture.trim().replace(/\s+/g, "_");
      const ts = Date.now();
      const sessionId = `IMG-${ts.toString().slice(-6)}`;
      const filename = `${participantId}_${cleanClass}_${ts}.jpg`;

      const item: CapturedImageItem = {
        id: `IMG_${cleanClass}_${participantId}_${ts}`,
        gestureLabel: selectedGesture,
        participantId,
        sessionId,
        timestamp: new Date().toISOString(),
        imageBlob: blob,
        filename,
        hasLandmarks: !!liveLandmarksRef.current,
        landmarks: liveLandmarksRef.current ? liveLandmarksRef.current.map((l) => ({ x: l.x, y: l.y, z: l.z ?? 0 })) : undefined,
      };

      // Simpan ke IndexedDB
      await saveCapturedImage(item);

      // Upload otomatis ke Google Drive Webhook di background jika tersedia
      const webhookUrl = process.env.NEXT_PUBLIC_GOOGLE_DRIVE_WEBHOOK_URL || "https://script.google.com/macros/s/AKfycbyPjxm77IDjwlQ8o2CMklkyNVXJGixg0wHYTGghf_NR_Iv9RkBmrNqhtAhRkKm_kt7eQQ/exec";
      uploadImageToGoogleDriveWebhook(webhookUrl, cleanClass, filename, blob).catch(() => {});

      // Jika folder drive/laptop terhubung, simpan langsung ke subfolder disk!
      let savedLocation = "Tersimpan ke IndexedDB lokal & Google Drive";
      if (targetDirHandleRef.current) {
        const relPath = await saveImageToFileSystemDirectory(targetDirHandleRef.current, item);
        savedLocation = `Tersimpan ke Drive/Disk: ${relPath} & Cloud`;
      }

      await refreshCapturedImagesList();
      setLastCaptureFeedback(`✓ ${savedLocation}`);
    } catch (err: any) {
      console.error("Gagal capture gambar:", err);
      alert("Gagal mengambil foto: " + err.message);
    } finally {
      setIsCapturingImage(false);
    }
  };

  // Rekam sekuens rentetan frame gambar (Burst Sequence) untuk dynamic gesture S2
  const triggerBurstSequence = async (totalFrames = 15, intervalMs = 100) => {
    if (!cameraActive || !videoRef.current) {
      alert("Nyalakan sensor kamera terlebih dahulu.");
      return;
    }
    if (isBurstCapturing) return;

    setIsBurstCapturing(true);
    setBurstProgress({ current: 0, total: totalFrames });

    const cleanClass = selectedGesture.trim().replace(/\s+/g, "_");
    const sessionTs = Date.now();
    const sessionId = `BURST-${sessionTs.toString().slice(-6)}`;

    try {
      for (let i = 1; i <= totalFrames; i++) {
        setBurstProgress({ current: i, total: totalFrames });
        const blob = await getWebcamFrameBlob(includeSkeleton);
        if (blob) {
          const framePad = i.toString().padStart(3, "0");
          const filename = `${participantId}_${cleanClass}_${sessionId}_frame_${framePad}.jpg`;

          const item: CapturedImageItem = {
            id: `BURST_${cleanClass}_${participantId}_${sessionTs}_${framePad}`,
            gestureLabel: selectedGesture,
            participantId,
            sessionId,
            frameIndex: i,
            timestamp: new Date().toISOString(),
            imageBlob: blob,
            filename,
            hasLandmarks: !!liveLandmarksRef.current,
            landmarks: liveLandmarksRef.current ? liveLandmarksRef.current.map((l) => ({ x: l.x, y: l.y, z: l.z ?? 0 })) : undefined,
          };

          await saveCapturedImage(item);

          // Upload otomatis ke Google Drive Webhook
          const webhookUrl = process.env.NEXT_PUBLIC_GOOGLE_DRIVE_WEBHOOK_URL || "https://script.google.com/macros/s/AKfycbyPjxm77IDjwlQ8o2CMklkyNVXJGixg0wHYTGghf_NR_Iv9RkBmrNqhtAhRkKm_kt7eQQ/exec";
          uploadImageToGoogleDriveWebhook(webhookUrl, cleanClass, filename, blob).catch(() => {});

          if (targetDirHandleRef.current) {
            await saveImageToFileSystemDirectory(targetDirHandleRef.current, item);
          }
        }
        await new Promise((r) => setTimeout(r, intervalMs));
      }

      await refreshCapturedImagesList();
      const driveNotice = targetDirHandleRef.current ? ` dan folder "${targetDirName}/${cleanClass}/"` : "";
      setLastCaptureFeedback(`✓ Berhasil merekam sekuens ${totalFrames} frame ke IndexedDB${driveNotice}!`);
    } catch (err: any) {
      console.error("Gagal burst capture:", err);
      alert("Gagal merekam sekuens gambar: " + err.message);
    } finally {
      setIsBurstCapturing(false);
      setBurstProgress(null);
    }
  };

  // Hapus 1 gambar tersimpan
  const handleDeleteImage = async (id: string) => {
    if (confirm("Hapus gambar ini dari galeri dataset lokal?")) {
      await deleteCapturedImage(id);
      await refreshCapturedImagesList();
    }
  };

  // Hapus semua gambar tersimpan
  const handleClearImages = async () => {
    if (confirm("Apakah Anda yakin ingin mengosongkan seluruh dataset gambar di IndexedDB?")) {
      await clearAllCapturedImages();
      await refreshCapturedImagesList();
    }
  };

  // Buka preview video dari list
  const handlePreviewStoredVideo = async (id: string) => {
    const item = await getRecordingById(id);
    if (item && item.videoBlob) {
      const url = URL.createObjectURL(item.videoBlob);
      setPreviewVideoUrl(url);
    } else {
      alert("Video tidak tersedia untuk rekaman ini.");
    }
  };

  // Filter list
  const filteredList = recordingsList.filter((item) => {
    const matchP = filterParticipant === "all" || item.participantId === filterParticipant;
    const matchG = filterGesture === "all" || item.gestureLabel === filterGesture;
    return matchP && matchG;
  });

  const uniqueParticipants = Array.from(new Set(recordingsList.map((i) => i.participantId)));
  const allGestureChoices = [...DEFAULT_GESTURES.map((g) => g.id), ...customGestures];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      
      {/* MODAL PERSETUJUAN ETIKA PENELITIAN (INFORMED CONSENT) */}
      {!consentAccepted && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[300] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-indigo-500/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl text-left">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            
            <span className="px-3 py-1 text-[9px] font-black uppercase tracking-widest bg-indigo-600/30 text-indigo-300 rounded-full border border-indigo-500/30">
              Penelitian Tesis S2 Magister
            </span>

            <h2 className="text-xl font-black text-white mt-3 mb-2 leading-tight">
              Persetujuan Partisipan Pengumpulan Dataset Gerakan Tangan
            </h2>

            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Fitur ini khusus dirancang untuk mengumpulkan dataset video dynamic gesture dan 21 hand landmarks MediaPipe untuk penelitian tesis berjudul:
              <br />
              <strong className="text-indigo-300 italic block mt-1">
                "Pengembangan Spatio-Temporal Transformer dan Perbandingannya dengan Random Forest dan LSTM Berbasis Hand Landmarks untuk Dynamic Hand Gesture pada Virtual Laboratory."
              </strong>
            </p>

            <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700 text-[11px] text-slate-300 space-y-1.5 mb-5">
              <div className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span><strong>Privasi Terjamin:</strong> Identitas menggunakan Participant ID anonim (misal: P001). Nama asli Anda tidak akan pernah disimpan.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span><strong>Perekaman Sadar:</strong> Perekaman kamera hanya aktif saat tombol Rekam diklik.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span><strong>Hak Hapus Data:</strong> Anda berhak meninjau atau menghapus sample rekaman Anda kapan saja.</span>
              </div>
            </div>

            

            <label className="flex items-center gap-3 cursor-pointer p-2.5 rounded-xl bg-indigo-950/40 border border-indigo-800/50 hover:bg-indigo-900/30 transition-colors mb-6">
              <input 
                type="checkbox" 
                checked={consentChecked} 
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-xs font-semibold text-slate-200">
                Saya telah membaca, memahami, dan setuju berpartisipasi secara sukarela dalam perekaman dataset ini.
              </span>
            </label>

            <button
              disabled={!consentChecked}
              onClick={() => {
                setConsentAccepted(true);
                localStorage.setItem("virexa_research_consent_accepted", "true");
              }}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-95 transition-all"
            >
              Masuk Studio Perekaman Dataset 🚀
            </button>
          </div>
        </div>
      )}

      {/* HEADER NAVIGASI */}
      <header className="px-6 py-3 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 flex justify-between items-center z-50">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => router.push("/student/virtual-lab")} 
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1.5 text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Virtual Lab</span>
          </button>
          <div className="h-5 w-px bg-slate-700" />
          <div>
            <h1 className="text-sm font-black text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>Dataset Recording Studio — Riset Tesis S2</span>
            </h1>
            <p className="text-[10px] text-indigo-300/80">Spatio-Temporal Transformer vs Random Forest & LSTM (21 Landmarks)</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300">
            {recordingsList.length} Sample Tersimpan di IndexedDB
          </span>
        </div>
      </header>

      {/* WORKSPACE UTAMA 2 KOLOM */}
      <div className="flex-1 p-4 max-w-[1600px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 overflow-y-auto">
        
        {/* KOLOM KIRI (5 KOLOM): KONTROL PEREKAMAN & METADATA PENELITIAN */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* KARTU 1: METADATA PARTISIPAN & GESTUR */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-indigo-400" />
              <span>1. Identitas & Label Gesture</span>
            </h3>

            <div className="space-y-3 text-xs">
              {/* Participant ID Anonim */}
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">
                  Participant ID Anonim (Tanpa Nama Asli):
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={participantId}
                    onChange={(e) => setParticipantId(e.target.value.toUpperCase())}
                    placeholder="P001, P002, dll."
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold focus:outline-none focus:border-indigo-500"
                  />
                  <button 
                    onClick={() => {
                      const rand = "P" + Math.floor(100 + Math.random() * 900);
                      setParticipantId(rand);
                    }}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-[10px] font-bold"
                  >
                    Acak ID
                  </button>
                </div>
              </div>

              {/* Pemilihan Label Gesture */}
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">
                  Label Gesture Target:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {DEFAULT_GESTURES.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => setSelectedGesture(g.id)}
                      className={`p-2 rounded-xl border text-left transition-all ${
                        selectedGesture === g.id
                          ? "bg-indigo-600/30 border-indigo-500 text-white shadow-md shadow-indigo-950"
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      <strong className="block text-xs font-black">{g.label}</strong>
                      <span className="text-[9px] text-slate-400 block truncate">{g.desc}</span>
                    </button>
                  ))}
                  {customGestures.map((cg) => (
                    <button
                      key={cg}
                      onClick={() => setSelectedGesture(cg)}
                      className={`p-2 rounded-xl border text-left transition-all ${
                        selectedGesture === cg
                          ? "bg-indigo-600/30 border-indigo-500 text-white shadow-md"
                          : "bg-slate-950 border-slate-800 text-slate-400"
                      }`}
                    >
                      <strong className="block text-xs font-black">{cg}</strong>
                      <span className="text-[9px] text-slate-400">Custom Dynamic Gesture</span>
                    </button>
                  ))}
                </div>

                {/* Input Tambah Kelas Gesture Baru */}
                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    value={newGestureInput}
                    onChange={(e) => setNewGestureInput(e.target.value)}
                    placeholder="Tambah kelas gesture dinamis lain..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button 
                    onClick={handleAddCustomGesture}
                    className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> Tambah
                  </button>
                </div>
              </div>

              {/* Handedness */}
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">
                  Tangan yang Direkam (Handedness):
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setHandedness("Right")}
                    className={`py-2 px-3 rounded-xl border text-center font-bold text-xs transition-all ${
                      handedness === "Right" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-950 text-slate-400 border-slate-800"
                    }`}
                  >
                    Tangan Kanan (Right)
                  </button>
                  <button
                    onClick={() => setHandedness("Left")}
                    className={`py-2 px-3 rounded-xl border text-center font-bold text-xs transition-all ${
                      handedness === "Left" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-950 text-slate-400 border-slate-800"
                    }`}
                  >
                    Tangan Kiri (Left)
                  </button>
                </div>
              </div>
            </div>

            
          </div>

          {/* KARTU 2: KONDISI PEREKAMAN RISET */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-purple-400" />
              <span>2. Parameter Kondisi Lingkungan</span>
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Pencahayaan:</label>
                <select
                  value={conditions.lighting}
                  onChange={(e) => setConditions((p) => ({ ...p, lighting: e.target.value as any }))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-white text-xs font-semibold"
                >
                  <option value="Terang">Terang (Siang/Lampu)</option>
                  <option value="Sedang">Sedang (Ruang Biasa)</option>
                  <option value="Redup">Redup (Cahaya Rendah)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Latar Belakang:</label>
                <select
                  value={conditions.background}
                  onChange={(e) => setConditions((p) => ({ ...p, background: e.target.value as any }))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-white text-xs font-semibold"
                >
                  <option value="Polos">Polos (Tembok)</option>
                  <option value="Ramai">Ramai (Ruang Kelas)</option>
                  <option value="Campuran">Campuran</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Posisi Partisipan:</label>
                <select
                  value={conditions.posture}
                  onChange={(e) => setConditions((p) => ({ ...p, posture: e.target.value as any }))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-white text-xs font-semibold"
                >
                  <option value="Duduk">Duduk di Meja Lab</option>
                  <option value="Berdiri">Berdiri</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Jarak Kamera:</label>
                <select
                  value={conditions.distance}
                  onChange={(e) => setConditions((p) => ({ ...p, distance: e.target.value as any }))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-white text-xs font-semibold"
                >
                  <option value="Dekat (<40cm)">Dekat (&lt;40cm)</option>
                  <option value="Sedang (40-70cm)">Sedang (40-70cm)</option>
                  <option value="Jauh (>70cm)">Jauh (&gt;70cm)</option>
                </select>
              </div>
            </div>

            
          </div>

        </div>

        {/* KOLOM KANAN (7 KOLOM): LIVE WEBCAM + RECORDER + LIVE 21 SKELETON */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col flex-1">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-rose-500 animate-pulse" />
                <h3 className="text-xs font-black text-white">Live Recorder & Landmark Synchronizer</h3>
              </div>
              <div className="flex items-center gap-2">
                {cameraActive ? (
                  <button 
                    onClick={matikanKamera}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold rounded-lg"
                  >
                    Matikan Kamera
                  </button>
                ) : (
                  <button 
                    onClick={aktifkanKamera}
                    disabled={cameraLoading}
                    className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-lg flex items-center gap-1 shadow-md"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{cameraLoading ? "Menghubungkan..." : "Nyalakan Kamera"}</span>
                  </button>
                )}
              </div>
            </div>

            

            {/* AREA VIDEO WEBCAM + OVERLAY CANVAS SKELETON */}
            <div className="w-full aspect-video bg-black rounded-2xl relative overflow-hidden border border-slate-800 flex items-center justify-center shadow-inner">
              {cameraActive ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover transform scale-x-[-1]"
                  />
                  <canvas
                    ref={canvasRef}
                    className="absolute inset-0 w-full h-full pointer-events-none"
                  />
                </>
              ) : (
                <div className="text-center p-6 text-slate-500">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-2 text-2xl">📷</div>
                  <p className="text-xs font-bold text-slate-400">Sensor kamera belum aktif.</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Nyalakan kamera untuk melihat tracking 21 titik persendian tangan.</p>
                </div>
              )}

              {/* OVERLAY COUNTDOWN 3-2-1 */}
              {countdown !== null && (
                <div className="absolute inset-0 bg-black/75 backdrop-blur-sm z-30 flex items-center justify-center">
                  <div className="text-7xl font-black text-white animate-ping">
                    {countdown}
                  </div>
                </div>
              )}

              {/* INDIKATOR STATUS PEREKAMAN AKTIF */}
              {isRecording && (
                <div className="absolute top-3 left-3 bg-rose-600 text-white px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-2 text-xs font-black z-20 animate-pulse border border-rose-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                  <span>RECORDING LIVE • {recordingSeconds}s ({landmarkBufferRef.current.length} Frames)</span>
                </div>
              )}

              {/* HUD REKOGNISI GESTURE */}
              {cameraActive && liveGesture && (
                <div className="absolute top-3 right-3 bg-slate-900/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-white flex items-center gap-2 text-[10px] font-bold z-20">
                  <span>{liveGesture.icon}</span>
                  <span className="text-indigo-300">{liveGesture.label}</span>
                </div>
              )}
            </div>

            {/* KONTROL UTAMA PEREKAMAN */}
            <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-slate-950 rounded-xl border border-slate-800">
              <div className="text-left">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Status Target</span>
                <p className="text-xs font-extrabold text-white">
                  Partisipan: <span className="text-indigo-400">{participantId}</span> | Label: <span className="text-emerald-400">{selectedGesture}</span> ({handedness})
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                {!isRecording ? (
                  <button
                    onClick={triggerStartCountdown}
                    disabled={!cameraActive || countdown !== null}
                    className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-white" />
                    <span>Mulai Rekam Sample</span>
                  </button>
                ) : (
                  <button
                    onClick={hentikanPerekaman}
                    className="w-full sm:w-auto px-5 py-2.5 bg-rose-600 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg flex items-center justify-center gap-2 animate-bounce"
                  >
                    <Square className="w-4 h-4 fill-white" />
                    <span>Hentikan & Tinjau</span>
                  </button>
                )}
              </div>
            </div>

            {/* KARTU CAPTURE GAMBAR LANGSUNG KE DRIVE / LAPTOP (AUTO-FOLDER PER KELAS) */}
            <div className="mt-4 p-4 bg-gradient-to-br from-indigo-950/40 via-slate-900/90 to-purple-950/30 rounded-2xl border-2 border-indigo-500/40 shadow-2xl">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3 pb-2 border-b border-indigo-500/20">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-white flex items-center gap-1.5">
                      <span>Capture Gambar Langsung ke Folder Drive per Kelas</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-black uppercase tracking-wider">
                        PyTorch ImageFolder
                      </span>
                    </h4>
                    <p className="text-[10px] text-indigo-200/70">
                      Otomatis membuat sub-folder per label gesture ({selectedGesture}/...) di laptop / Google Drive Anda
                    </p>
                  </div>
                </div>

                {/* Hubungkan Folder Target Drive / Lokal */}
                <button
                  onClick={pilihFolderTargetDrive}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shadow-md ${
                    targetDirName 
                      ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-600/30" 
                      : "bg-indigo-600 hover:bg-indigo-700 text-white"
                  }`}
                  title="Pilih folder di harddisk atau folder Google Drive for Desktop"
                >
                  {targetDirName ? <FolderCheck className="w-4 h-4 text-emerald-400" /> : <HardDrive className="w-4 h-4" />}
                  <span>{targetDirName ? `Folder: ${targetDirName}` : "Pilih Folder Drive / Laptop"}</span>
                </button>
              </div>

              {/* Status & Panduan Folder */}
              <div className="flex items-center justify-between text-[11px] mb-3 px-2 py-1.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-400">
                  Target Penyimpanan:{" "}
                  {targetDirName ? (
                    <strong className="text-emerald-400 font-mono">📁 {targetDirName}/{selectedGesture.replace(/\s+/g, "_")}/</strong>
                  ) : (
                    <span className="text-amber-300">IndexedDB Lokal (Klik 'Pilih Folder' untuk direct write ke Drive)</span>
                  )}
                </span>
                <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeSkeleton}
                    onChange={(e) => setIncludeSkeleton(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-[10px] font-bold">Sertakan Skeleton 21 Landmark</span>
                </label>
              </div>

              {/* TOMBOL AKSI CAPTURE FOTO */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* 1. Snapshot Tunggal */}
                <button
                  onClick={captureSingleImage}
                  disabled={!cameraActive || isCapturingImage || isBurstCapturing}
                  className="px-4 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95"
                >
                  <Camera className="w-4 h-4" />
                  <span>{isCapturingImage ? "Menyimpan..." : "Ambil 1 Foto Gestur"}</span>
                </button>

                {/* 2. Burst Sequence 15 Frames */}
                <button
                  onClick={() => triggerBurstSequence(15, 100)}
                  disabled={!cameraActive || isCapturingImage || isBurstCapturing}
                  className="px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95"
                  title="Mengambil 15 frame berturut-turut untuk sekuens waktu Transformer / LSTM"
                >
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span>
                    {isBurstCapturing
                      ? `Merekam ${burstProgress?.current}/${burstProgress?.total}...`
                      : "Burst 15 Frame (Dinamis)"}
                  </span>
                </button>

                {/* 3. Unduh ZIP Semua Gambar */}
                <button
                  onClick={() => exportImagesToZip()}
                  disabled={capturedImages.length === 0}
                  className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  title="Unduh seluruh foto dalam satu file ZIP yang otomatis terbagi per folder class"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>Unduh ZIP Gambar ({capturedImages.length})</span>
                </button>
              </div>

              {/* Feedback Notifikasi Terakhir */}
              {lastCaptureFeedback && (
                <div className="mt-2.5 p-2 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px] font-mono font-bold flex items-center justify-between animate-fadeIn">
                  <span>{lastCaptureFeedback}</span>
                  <button 
                    onClick={() => setLastCaptureFeedback(null)} 
                    className="text-emerald-400 hover:text-white px-1.5"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* COUNTER BADGE PER KELAS */}
              <div className="mt-3 pt-2.5 border-t border-slate-800 flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-1">Terkumpul:</span>
                {allGestureChoices.map((g) => {
                  const count = capturedImages.filter((img) => img.gestureLabel === g).length;
                  const isSelected = selectedGesture === g;
                  return (
                    <button
                      key={g}
                      onClick={() => setSelectedGesture(g)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                        isSelected
                          ? "bg-indigo-600 text-white ring-1 ring-indigo-400"
                          : "bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <span>{g}</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-black ${
                        count > 0 ? "bg-emerald-500/30 text-emerald-300" : "bg-slate-800 text-slate-500"
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* MODAL REVIEW REKAMAN SEBELUM DISIMPAN */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[200] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-indigo-500/50 rounded-3xl p-6 max-w-lg w-full shadow-2xl text-left">
            <h3 className="text-base font-black text-white mb-1">Tinjau Rekaman Video & 21 Landmarks</h3>
            <p className="text-xs text-slate-400 mb-4">
              Periksa kualitas gerakan sebelum disimpan ke database riset S2.
            </p>

            {recordedVideoUrl && (
              <div className="w-full aspect-video bg-black rounded-2xl overflow-hidden border border-slate-800 mb-4">
                <video src={recordedVideoUrl} controls autoPlay className="w-full h-full object-contain" />
              </div>
            )}

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-1 mb-5">
              <div className="flex justify-between text-slate-300">
                <span>Label Gesture:</span>
                <strong className="text-emerald-400">{selectedGesture}</strong>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Partisipan:</span>
                <strong>{participantId}</strong>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Total Frame Terekstrak:</span>
                <strong className="text-indigo-300">{recordedFrames.length} Frames (T x 21 x 3)</strong>
              </div>
            </div>

            

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={buangHasilRekaman}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-rose-300 text-xs font-bold rounded-xl transition-colors"
              >
                Buang / Ulangi
              </button>
              <button
                onClick={simpanSampleKeDataset}
                className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg hover:opacity-95 transition-all flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Simpan ke Dataset Riset</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PREVIEW VIDEO REKAMAN TERSIMPAN */}
      {previewVideoUrl && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[200] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-5 max-w-lg w-full text-center">
            <h4 className="text-sm font-bold text-white mb-3">Pratinjau Video Mentah Partisipan</h4>
            <video src={previewVideoUrl} controls autoPlay className="w-full aspect-video bg-black rounded-xl mb-4" />
            <button
              onClick={() => {
                URL.revokeObjectURL(previewVideoUrl);
                setPreviewVideoUrl(null);
              }}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl"
            >
              Tutup Pratinjau
            </button>
          </div>
        </div>
      )}

      {/* TABEL MANAJEMEN DATASET & PUSAT EKSPOR (BAWAH) */}
      <section className="px-6 py-6 border-t border-slate-800/80 bg-slate-900/60 mt-auto">
        <div className="max-w-[1600px] mx-auto">
          
          {/* TAB SWITCHER: GAMBAR VS VIDEO */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setDatasetViewTab("images")}
                className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
                  datasetViewTab === "images"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                    : "bg-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>Dataset Gambar per Folder Class ({capturedImages.length})</span>
              </button>

              <button
                onClick={() => setDatasetViewTab("videos")}
                className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
                  datasetViewTab === "videos"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                    : "bg-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <Video className="w-4 h-4" />
                <span>Dataset Video & 21 Landmarks Tensor ({recordingsList.length})</span>
              </button>
            </div>

            {/* ACTION BUTTONS BERDASARKAN TAB AKTIF */}
            {datasetViewTab === "images" ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => exportImagesToZip()}
                  disabled={capturedImages.length === 0}
                  className="px-3 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-40"
                  title="Unduh seluruh gambar dalam file ZIP yang sudah terbagi ke folder per class"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Semua Gambar (ZIP Folder Class)</span>
                </button>
                {capturedImages.length > 0 && (
                  <button
                    onClick={handleClearImages}
                    className="px-3 py-2 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/40 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Kosongkan Gambar</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => exportDatasetToCSV()}
                  className="px-3 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                  title="Format tabular per frame dengan 63 fitur untuk Random Forest dan analisis Pandas"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Ekspor CSV (Random Forest)</span>
                </button>

                <button
                  onClick={() => exportDatasetToJSON()}
                  className="px-3 py-2 bg-indigo-600/30 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                  title="Format sequence tensor T x 21 x 3 untuk Spatio-Temporal Transformer & PyTorch LSTM"
                >
                  <FileCode className="w-3.5 h-3.5" />
                  <span>Ekspor JSON (Tensor Transformer & LSTM)</span>
                </button>
              </div>
            )}
          </div>

          {/* KONTEN TAB 1: DATASET GAMBAR PER FOLDER CLASS */}
          {datasetViewTab === "images" && (
            <div>
              {/* FILTER KELAS GAMBAR */}
              <div className="flex items-center gap-3 mb-3 text-xs">
                <span className="text-slate-400 text-[11px] font-bold">Filter Kelas:</span>
                <select
                  value={filterGesture}
                  onChange={(e) => setFilterGesture(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-white text-xs font-bold"
                >
                  <option value="all">Semua Kelas ({capturedImages.length} Foto)</option>
                  {allGestureChoices.map((g) => {
                    const cnt = capturedImages.filter((i) => i.gestureLabel === g).length;
                    return (
                      <option key={g} value={g}>
                        {g} ({cnt})
                      </option>
                    );
                  })}
                </select>
              </div>

              {capturedImages.length === 0 ? (
                <div className="p-12 text-center bg-slate-950 rounded-2xl border border-slate-800 text-slate-500">
                  <ImageIcon className="w-10 h-10 mx-auto mb-2 text-slate-600" />
                  <p className="text-xs font-bold text-slate-400">Belum ada gambar yang di-capture.</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Gunakan tombol <strong>"Ambil 1 Foto Gestur"</strong> atau <strong>"Burst 15 Frame"</strong> di atas. Foto akan langsung tersimpan dan terbagi rapi ke folder kelas masing-masing.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 max-h-80 overflow-y-auto p-1 bg-slate-950 rounded-2xl border border-slate-800">
                  {capturedImages
                    .filter((img) => filterGesture === "all" || img.gestureLabel === filterGesture)
                    .map((img) => (
                      <ImageCard
                        key={img.id}
                        img={img}
                        onDelete={() => handleDeleteImage(img.id)}
                      />
                    ))}
                </div>
              )}
            </div>
          )}

          {/* KONTEN TAB 2: DATASET VIDEO & TENSOR LANDMARKS */}
          {datasetViewTab === "videos" && (
            <div>
              {/* FILTER TOOLBAR VIDEO */}
              <div className="flex items-center gap-3 mb-3 text-xs">
                <span className="text-slate-400 text-[11px] font-bold">Filter:</span>
                <select
                  value={filterParticipant}
                  onChange={(e) => setFilterParticipant(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-white text-xs"
                >
                  <option value="all">Semua Partisipan</option>
                  {uniqueParticipants.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>

                <select
                  value={filterGesture}
                  onChange={(e) => setFilterGesture(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-white text-xs"
                >
                  <option value="all">Semua Gesture</option>
                  {allGestureChoices.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              {/* TABEL DATASET SAMPLES */}
              <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-inner max-h-72 overflow-y-auto">
                {filteredList.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-xs">
                    Belum ada rekaman sample yang cocok dengan filter. Rekam sample baru di atas!
                  </div>
                ) : (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-900/90 text-slate-400 uppercase text-[9px] font-black border-b border-slate-800 sticky top-0 z-10">
                      <tr>
                        <th className="p-3">Sample ID</th>
                        <th className="p-3">Partisipan</th>
                        <th className="p-3">Label Gesture</th>
                        <th className="p-3">Tangan</th>
                        <th className="p-3">Durasi</th>
                        <th className="p-3">Frames</th>
                        <th className="p-3">Kondisi</th>
                        <th className="p-3">Waktu</th>
                        <th className="p-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300 text-[11px]">
                      {filteredList.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-900/50 transition-colors">
                          <td className="p-3 font-mono font-bold text-slate-200">{item.id}</td>
                          <td className="p-3 font-mono text-indigo-400 font-bold">{item.participantId}</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-full bg-indigo-950 border border-indigo-700/50 text-indigo-300 font-bold text-[10px]">
                              {item.gestureLabel}
                            </span>
                          </td>
                          <td className="p-3">{item.handedness}</td>
                          <td className="p-3">{(item.durationMs / 1000).toFixed(1)}s</td>
                          <td className="p-3 font-mono text-emerald-400">{item.frameCount}</td>
                          <td className="p-3 text-[10px] text-slate-400">
                            {item.conditions.lighting}, {item.conditions.background}
                          </td>
                          <td className="p-3 text-[10px] text-slate-500">
                            {new Date(item.timestamp).toLocaleTimeString("id-ID")}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {item.hasVideo && (
                                <>
                                  <button
                                    onClick={() => handlePreviewStoredVideo(item.id)}
                                    title="Putar ulang video"
                                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                                  >
                                    <Play className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => downloadRawVideo(item.id)}
                                    title="Download video mentah (.webm)"
                                    className="p-1.5 rounded-lg bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-700/40"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              <button
                                onClick={() => handleDeleteSample(item.id)}
                                title="Hapus sample (Privasi Partisipan)"
                                className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800/40"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

        </div>
      </section>

    </div>
  );
}

