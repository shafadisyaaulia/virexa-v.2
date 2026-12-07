/**
 * VIREXA Dataset Storage Engine (Penelitian Tesis S2)
 * 
 * "Pengembangan Spatio-Temporal Transformer dan Perbandingannya dengan
 * Random Forest dan LSTM Berbasis Hand Landmarks untuk Dynamic Hand Gesture
 * pada Virtual Laboratory"
 * 
 * Menggunakan IndexedDB untuk menyimpan:
 * 1. Raw Video Blobs (.webm) berukuran besar secara lokal dan privat
 * 2. 21 Hand Landmarks sequence tensor (T x 21 x 3)
 * 3. Captured Image Frames (.jpg) per class/folder untuk format PyTorch ImageFolder
 * 4. File System Access API untuk direct write ke Laptop / Google Drive Desktop
 * 5. Metadata penelitian (Participant ID anonim, Session ID, Handedness, Kondisi)
 * 6. Eksportir CSV, JSON, ZIP Images, dan helper Python / NPZ
 */

import { zipSync, strToU8 } from "fflate";

export interface LandmarkPoint {
  x: number;
  y: number;
  z: number;
}

export interface LandmarkFrame {
  frameIndex: number;
  timestampMs: number;
  landmarks: LandmarkPoint[]; // 21 landmarks
}

export interface RecordingConditions {
  lighting: "Terang" | "Sedang" | "Redup";
  background: "Polos" | "Ramai" | "Campuran";
  posture: "Duduk" | "Berdiri";
  distance: "Dekat (<40cm)" | "Sedang (40-70cm)" | "Jauh (>70cm)";
}

export interface DatasetRecordingItem {
  id: string; // Unique recording ID: REC_...
  participantId: string; // Anonymous: P001, P002, etc.
  sessionId: string;
  gestureLabel: string; // Thumb Up, Open Palm, Peace, Fist, dll.
  handedness: "Left" | "Right";
  durationMs: number;
  frameCount: number;
  conditions: RecordingConditions;
  status: "valid" | "needs_review" | "discarded";
  timestamp: string; // ISO
  videoBlob?: Blob; // Raw video
  landmarkFrames: LandmarkFrame[]; // Sequence T x 21 x 3
}

export type RecordingMetadata = Omit<DatasetRecordingItem, "videoBlob" | "landmarkFrames"> & {
  hasVideo: boolean;
};

export interface CapturedImageItem {
  id: string; // IMG_ThumbUp_P001_178492819
  gestureLabel: string; // Thumb Up, Open Palm, Peace, Fist, dll.
  participantId: string;
  sessionId: string;
  frameIndex?: number;
  timestamp: string; // ISO
  imageBlob: Blob; // JPEG blob
  filename: string; // e.g. "P001_ThumbUp_178492819.jpg"
  hasLandmarks: boolean;
  landmarks?: LandmarkPoint[];
}

const DB_NAME = "virexa_dataset_s2_db";
const DB_VERSION = 2;
const STORE_NAME = "gesture_recordings";
const IMAGES_STORE = "captured_images";

let dbInstance: IDBDatabase | null = null;

export function openDatasetDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      return reject(new Error("IndexedDB hanya tersedia di browser."));
    }

    if (dbInstance) {
      return resolve(dbInstance);
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (e: IDBVersionChangeEvent) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("participantId", "participantId", { unique: false });
        store.createIndex("gestureLabel", "gestureLabel", { unique: false });
        store.createIndex("timestamp", "timestamp", { unique: false });
      }
      if (!db.objectStoreNames.contains(IMAGES_STORE)) {
        const imgStore = db.createObjectStore(IMAGES_STORE, { keyPath: "id" });
        imgStore.createIndex("participantId", "participantId", { unique: false });
        imgStore.createIndex("gestureLabel", "gestureLabel", { unique: false });
        imgStore.createIndex("timestamp", "timestamp", { unique: false });
      }
    };

    request.onsuccess = (e) => {
      dbInstance = (e.target as IDBOpenDBRequest).result;
      resolve(dbInstance);
    };

    request.onerror = (e) => {
      reject(new Error(`Gagal membuka IndexedDB: ${(e.target as any).error}`));
    };
  });
}

/**
 * Simpan sample perekaman dataset baru
 */
export async function saveDatasetRecording(recording: DatasetRecordingItem): Promise<string> {
  const db = await openDatasetDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAME], "readwrite");
    const store = tx.objectStore(STORE_NAME);

    const request = store.put(recording);

    request.onsuccess = () => resolve(recording.id);
    request.onerror = (e) => reject((e.target as any).error);
  });
}

/**
 * Ambil daftar metadata seluruh sample (ringan, tanpa memuat video blob ke memory)
 */
export async function getAllRecordingMetadata(): Promise<RecordingMetadata[]> {
  const db = await openDatasetDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAME], "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.openCursor();
    const list: RecordingMetadata[] = [];

    request.onsuccess = (e) => {
      const cursor = (e.target as IDBRequest<IDBCursorWithValue>).result;
      if (cursor) {
        const val = cursor.value;
        list.push({
          id: val.id,
          participantId: val.participantId,
          sessionId: val.sessionId,
          gestureLabel: val.gestureLabel,
          handedness: val.handedness,
          durationMs: val.durationMs,
          frameCount: val.frameCount,
          conditions: val.conditions,
          status: val.status,
          timestamp: val.timestamp,
          hasVideo: !!val.videoBlob,
        });
        cursor.continue();
      } else {
        // Sort descending by timestamp
        list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        resolve(list);
      }
    };

    request.onerror = (e) => reject((e.target as any).error);
  });
}

/**
 * Ambil detail lengkap 1 sample beserta video Blob dan landmarks
 */
export async function getRecordingById(id: string): Promise<DatasetRecordingItem | null> {
  const db = await openDatasetDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAME], "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onsuccess = () => resolve(request.result || null);
    request.onerror = (e) => reject((e.target as any).error);
  });
}

/**
 * Hapus 1 sample rekaman
 */
export async function deleteRecordingById(id: string): Promise<void> {
  const db = await openDatasetDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAME], "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = (e) => reject((e.target as any).error);
  });
}

/**
 * Bersihkan seluruh data rekaman (reset)
 */
export async function clearAllRecordings(): Promise<void> {
  const db = await openDatasetDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAME], "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = (e) => reject((e.target as any).error);
  });
}

/**
 * Download Video Mentah WebM dari memori lokal IndexedDB
 */
export async function downloadRawVideo(id: string): Promise<void> {
  const item = await getRecordingById(id);
  if (!item || !item.videoBlob) {
    alert("Video mentah tidak ditemukan untuk sample ini.");
    return;
  }

  const url = URL.createObjectURL(item.videoBlob);
  const a = document.createElement("a");
  a.href = url;
  // Format nama file: ParticipantID_SessionID_GestureLabel.webm
  const safeLabel = item.gestureLabel.replace(/\s+/g, "_");
  a.download = `${item.participantId}_${item.sessionId}_${safeLabel}.webm`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Ekspor Landmark Dataset ke format CSV Flat (Cocok untuk Random Forest tabular)
 * Setiap baris berisi: frame_idx, timestamp, landmark_idx, x, y, z, handedness, label, participant_id, session_id
 */
export async function exportDatasetToCSV(filename?: string) {
  const db = await openDatasetDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_NAME], "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const items: DatasetRecordingItem[] = request.result || [];
      if (!items.length) {
        alert("Belum ada data rekaman yang tersedia untuk diekspor.");
        return resolve();
      }

      const headers = [
        "sample_id",
        "participant_id",
        "session_id",
        "gesture_label",
        "handedness",
        "condition_lighting",
        "condition_background",
        "condition_posture",
        "condition_distance",
        "frame_index",
        "timestamp_ms",
        "landmark_id",
        "x",
        "y",
        "z"
      ];

      const csvRows: string[] = [headers.join(",")];

      items.forEach((item) => {
        item.landmarkFrames.forEach((frame) => {
          frame.landmarks.forEach((pt, lIdx) => {
            csvRows.push([
              `"${item.id}"`,
              `"${item.participantId}"`,
              `"${item.sessionId}"`,
              `"${item.gestureLabel}"`,
              `"${item.handedness}"`,
              `"${item.conditions.lighting}"`,
              `"${item.conditions.background}"`,
              `"${item.conditions.posture}"`,
              `"${item.conditions.distance}"`,
              frame.frameIndex,
              frame.timestampMs,
              lIdx,
              pt.x.toFixed(6),
              pt.y.toFixed(6),
              pt.z.toFixed(6)
            ].join(","));
          });
        });
      });

      const csvBlob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(csvBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename || `virexa_gesture_dataset_landmarks_${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      resolve();
    };

    request.onerror = (e) => reject((e.target as any).error);
  });
}

/**
 * Ekspor Landmark Dataset ke format JSON Hierarkis (Cocok untuk PyTorch, LSTM, & Spatio-Temporal Transformer)
 * Menjaga struktur tensor sequence T x 21 x 3 per sample
 */
export async function exportDatasetToJSON(filename?: string) {
  const db = await openDatasetDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_NAME], "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const items: DatasetRecordingItem[] = request.result || [];
      if (!items.length) {
        alert("Belum ada data rekaman yang tersedia untuk diekspor.");
        return resolve();
      }

      // Buat struktur dataset formal untuk machine learning S2
      const formattedDataset = {
        metadata: {
          project: "VIREXA S2 Thesis Gesture Dataset",
          thesisTitle:
            "Pengembangan Spatio-Temporal Transformer dan Perbandingannya dengan Random Forest dan LSTM Berbasis Hand Landmarks untuk Dynamic Hand Gesture pada Virtual Laboratory",
          exportedAt: new Date().toISOString(),
          totalSamples: items.length,
          classes: Array.from(new Set(items.map((i) => i.gestureLabel))),
          participants: Array.from(new Set(items.map((i) => i.participantId))),
          landmarkFormat: "21 MediaPipe 3D Landmarks (X, Y, Z)",
          tensorShapeDescription: "Samples x TimeFrames x 21_Nodes x 3_Coordinates",
        },
        samples: items.map((item) => ({
          sampleId: item.id,
          participantId: item.participantId,
          sessionId: item.sessionId,
          gestureLabel: item.gestureLabel,
          handedness: item.handedness,
          durationMs: item.durationMs,
          frameCount: item.frameCount,
          conditions: item.conditions,
          status: item.status,
          recordedAt: item.timestamp,
          // Tensor sequence T x 21 x 3
          sequenceTensor: item.landmarkFrames.map((f) => ({
            frameIndex: f.frameIndex,
            timestampMs: f.timestampMs,
            landmarks: f.landmarks.map((l) => [Number(l.x.toFixed(5)), Number(l.y.toFixed(5)), Number(l.z.toFixed(5))]),
          })),
        })),
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(formattedDataset, null, 2));
      const a = document.createElement("a");
      a.href = dataStr;
      a.download = filename || `virexa_gesture_dataset_tensor_${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      resolve();
    };

    request.onerror = (e) => reject((e.target as any).error);
  });
}

// =========================================================================
// FITUR CAPTURE GAMBAR BERDASARKAN KELAS (PYTORCH IMAGEFOLDER FORMAT)
// =========================================================================

/**
 * Simpan capture gambar ke IndexedDB
 */
export async function saveCapturedImage(item: CapturedImageItem): Promise<string> {
  const db = await openDatasetDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([IMAGES_STORE], "readwrite");
    const store = tx.objectStore(IMAGES_STORE);
    const request = store.put(item);
    request.onsuccess = () => resolve(item.id);
    request.onerror = (e) => reject((e.target as any).error);
  });
}

/**
 * Ambil seluruh capture gambar dari IndexedDB
 */
export async function getAllCapturedImages(): Promise<CapturedImageItem[]> {
  const db = await openDatasetDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([IMAGES_STORE], "readonly");
    const store = tx.objectStore(IMAGES_STORE);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = (e) => reject((e.target as any).error);
  });
}

/**
 * Hapus 1 capture gambar dari IndexedDB berdasarkan ID
 */
export async function deleteCapturedImage(id: string): Promise<void> {
  const db = await openDatasetDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([IMAGES_STORE], "readwrite");
    const store = tx.objectStore(IMAGES_STORE);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = (e) => reject((e.target as any).error);
  });
}

/**
 * Hapus seluruh data gambar dari IndexedDB
 */
export async function clearAllCapturedImages(): Promise<void> {
  const db = await openDatasetDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([IMAGES_STORE], "readwrite");
    const store = tx.objectStore(IMAGES_STORE);
    const request = store.clear();
    request.onsuccess = () => resolve();
    request.onerror = (e) => reject((e.target as any).error);
  });
}

/**
 * Simpan gambar langsung ke direktori laptop / Google Drive via File System Access API
 * Otomatis membuat subfolder berdasarkan class/label gestur (misal: "Thumb_Up/")
 */
export async function saveImageToFileSystemDirectory(
  dirHandle: any,
  item: CapturedImageItem
): Promise<string> {
  if (!dirHandle) throw new Error("Folder target belum dipilih.");
  
  // Bersihkan nama folder class agar ramah filesystem (misal: "Thumb_Up")
  const cleanClassName = item.gestureLabel.trim().replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_-]/g, "");
  
  // Dapatkan atau buat subfolder class
  const classFolderHandle = await dirHandle.getDirectoryHandle(cleanClassName, { create: true });
  
  // Buat file image di dalam subfolder
  const fileHandle = await classFolderHandle.getFileHandle(item.filename, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(item.imageBlob);
  await writable.close();

  // Jika ada landmark, simpan juga koordinat json pendampingnya di folder yang sama
  if (item.landmarks && item.landmarks.length > 0) {
    const jsonFilename = item.filename.replace(/\.[^/.]+$/, "") + "_landmarks.json";
    const jsonFileHandle = await classFolderHandle.getFileHandle(jsonFilename, { create: true });
    const jsonWritable = await jsonFileHandle.createWritable();
    const jsonPayload = JSON.stringify({
      id: item.id,
      gestureLabel: item.gestureLabel,
      participantId: item.participantId,
      sessionId: item.sessionId,
      timestamp: item.timestamp,
      landmarks: item.landmarks,
    }, null, 2);
    await jsonWritable.write(new Blob([jsonPayload], { type: "application/json" }));
    await jsonWritable.close();
  }

  return `${cleanClassName}/${item.filename}`;
}

/**
 * Ekspor seluruh gambar ke dalam file ZIP tunggal
 * Sudah otomatis terbagi ke dalam subfolder berdasarkan class gestur (PyTorch ImageFolder format)
 */
export async function exportImagesToZip(items?: CapturedImageItem[]): Promise<void> {
  let imagesToExport = items;
  if (!imagesToExport) {
    imagesToExport = await getAllCapturedImages();
  }

  if (!imagesToExport.length) {
    alert("Belum ada data gambar yang tersimpan untuk diekspor ke ZIP.");
    return;
  }

  const zipFilesMap: Record<string, Uint8Array> = {};

  for (const img of imagesToExport) {
    const cleanClassName = img.gestureLabel.trim().replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_-]/g, "");
    const relativePath = `${cleanClassName}/${img.filename}`;
    
    // Ubah blob ke Uint8Array
    const arrayBuffer = await img.imageBlob.arrayBuffer();
    zipFilesMap[relativePath] = new Uint8Array(arrayBuffer);

    // Jika memiliki landmark, sertakan file JSON pendamping di dalam folder
    if (img.landmarks && img.landmarks.length > 0) {
      const jsonRelativePath = `${cleanClassName}/${img.filename.replace(/\.[^/.]+$/, "")}_landmarks.json`;
      const jsonStr = JSON.stringify({
        id: img.id,
        gestureLabel: img.gestureLabel,
        participantId: img.participantId,
        sessionId: img.sessionId,
        timestamp: img.timestamp,
        landmarks: img.landmarks,
      }, null, 2);
      zipFilesMap[jsonRelativePath] = strToU8(jsonStr);
    }
  }

  // Tambahkan file README dan ringkasan dataset di root ZIP
  const summary = {
    dataset: "VIREXA S2 Dynamic Hand Gesture Image Dataset",
    exportedAt: new Date().toISOString(),
    totalImages: imagesToExport.length,
    classes: Array.from(new Set(imagesToExport.map((i) => i.gestureLabel))),
    classCounts: imagesToExport.reduce((acc, curr) => {
      acc[curr.gestureLabel] = (acc[curr.gestureLabel] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    format: "PyTorch torchvision.datasets.ImageFolder compatible",
  };
  zipFilesMap["dataset_summary.json"] = strToU8(JSON.stringify(summary, null, 2));

  // Kompresi ZIP menggunakan fflate
  const zipData = zipSync(zipFilesMap);
  const zipBlob = new Blob([zipData], { type: "application/zip" });

  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `virexa_dataset_images_per_class_${Date.now()}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Upload gambar langsung ke Google Drive Webhook Peneliti
 * Mengirim gambar secara background ke Google Drive dan langsung terbagi ke folder class!
 */
export async function uploadImageToGoogleDriveWebhook(
  webhookUrl: string,
  className: string,
  filename: string,
  imageBlob: Blob
): Promise<{ success: boolean; message?: string }> {
  try {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const b64 = result.split(",")[1];
        resolve(b64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(imageBlob);
    });

    const payloadObj = {
      className: className.trim().replace(/\s+/g, "_"),
      filename,
      base64Image: base64,
    };

    // 1. Coba kirim via server internal proxy /api/upload-drive (Aman dari CORS & detail log)
    try {
      const proxyRes = await fetch("/api/upload-drive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadObj),
      });
      const proxyData = await proxyRes.json();
      if (proxyData.success) {
        return { success: true };
      }
      if (proxyData.code === 401) {
        console.warn("⚠️ Google Apps Script 401 Unauthorized:", proxyData.message);
      }
    } catch {
      // Abaikan jika route lokal tidak terjangkau dan coba direct
    }

    // 2. Fallback direct request ke Google Apps Script Webhook
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payloadObj),
      mode: "no-cors", // Cegah blokir CORS di browser saat redirect Google
    });

    return { success: true };
  } catch (err: any) {
    console.error("Gagal upload ke Google Drive webhook:", err);
    return { success: false, message: err.message };
  }
}
