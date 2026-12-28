/**
 * VIREXA Lab Activity Storage System (Penelitian S1)
 * 
 * Mengelola persistensi data aktivitas praktikum secara terstruktur:
 * - Anonymous Participant ID & Unique Session ID
 * - Autosave lokal (localStorage) + Sinkronisasi Server (/api/student/activity)
 * - Pencegahan duplikasi data (upsert berbasis sessionId)
 * - Pemulihan sesi otomatis saat reload halaman
 * - Ekspor CSV & JSON untuk keperluan analisis data penelitian
 */

export interface LabActivityState {
  participantId: string;
  nis?: string;
  sessionId: string;
  startTime: string; // ISO string
  endTime?: string;
  durationSeconds?: number;
  interactionMode: "gesture" | "manual";
  selectedReagents: Array<{
    nama: string;
    pH: number;
    waktuPilih: string;
  }>;
  reagentSequence: Array<{
    reagen: string;
    urutan: number;
    waktuDituang: string;
  }>;
  totalReagen: number;
  litmusTest: {
    dilakukan: boolean;
    warnaMerahAkhir: string;
    warnaBiruAkhir: string;
    tebakanSiswaMerah?: string;
    tebakanSiswaBiru?: string;
    evaluasiTebakan?: string;
    waktuUji?: string;
  };
  simulatedPH: number;
  organResponses: {
    gigiHealth: number;
    lambungHealth: number;
    ginjalHealth: number;
    gigiRusak: boolean;
    lambungIritasi: boolean;
    ginjalToksik: boolean;
  };
  status: "in-progress" | "completed";
  lastSavedAt?: string;
}

const LOCAL_STORAGE_ACTIVE_KEY = "virexa_active_lab_session";
const LOCAL_STORAGE_ARCHIVE_KEY = "virexa_all_lab_activities";
const LOCAL_STORAGE_PARTICIPANT_KEY = "virexa_anonymous_participant_id";

/**
 * Buat atau ambil Participant ID anonim (tidak memuat nama asli siswa)
 */
export function getOrCreateParticipantId(): string {
  if (typeof window === "undefined") return "P-ANON";

  try {
    const rawSession = localStorage.getItem("virexa_student_session");
    if (rawSession) {
      const parsed = JSON.parse(rawSession);
      if (parsed?.nis) return String(parsed.nis);
    }
  } catch {}

  let participantId = localStorage.getItem(LOCAL_STORAGE_PARTICIPANT_KEY);
  if (!participantId) {
    // Generate ID anonim dengan format P-XXXXXX
    const randomHex = Math.random().toString(16).substring(2, 8).toUpperCase();
    participantId = `P-${randomHex}`;
    localStorage.setItem(LOCAL_STORAGE_PARTICIPANT_KEY, participantId);
  }
  return participantId;
}

/**
 * Buat Session ID unik baru: SESS-YYYYMMDD-XXXX
 */
export function createNewSessionId(): string {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SESS-${dateStr}-${rand}`;
}

/**
 * Ambil sesi praktikum yang sedang aktif (untuk pemulihan state saat reload)
 */
export function loadActiveSession(): LabActivityState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_ACTIVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error("Gagal membaca active lab session:", e);
    return null;
  }
}

/**
 * Ambil seluruh riwayat sesi praktikum yang tersimpan di lokal
 */
export function getAllStoredSessions(): LabActivityState[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_ARCHIVE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error("Gagal membaca stored lab sessions:", e);
    return [];
  }
}

/**
 * Simpan data aktivitas praktikum (Autosave ke LocalStorage + Sinkronisasi API Server)
 */
export async function saveLabActivity(
  state: LabActivityState
): Promise<{ success: boolean; syncedOnline: boolean; error?: string }> {
  if (typeof window === "undefined") {
    return { success: false, syncedOnline: false, error: "Window undefined" };
  }

  const updatedState: LabActivityState = {
    ...state,
    lastSavedAt: new Date().toISOString(),
  };

  // 1. Simpan ke LocalStorage aktif
  try {
    localStorage.setItem(LOCAL_STORAGE_ACTIVE_KEY, JSON.stringify(updatedState));

    // Update juga ke arsip lokal (menggunakan upsert berdasarkan sessionId agar tidak ganda)
    const all = getAllStoredSessions();
    const existingIndex = all.findIndex((s) => s.sessionId === updatedState.sessionId);
    if (existingIndex >= 0) {
      all[existingIndex] = updatedState;
    } else {
      all.push(updatedState);
    }
    localStorage.setItem(LOCAL_STORAGE_ARCHIVE_KEY, JSON.stringify(all));
  } catch (err: any) {
    console.error("Gagal menyimpan ke LocalStorage:", err);
  }

  // 2. Sinkronisasi ke API Server
  let syncedOnline = false;
  try {
    const res = await fetch("/api/student/activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedState),
    });

    if (res.ok) {
      syncedOnline = true;
    }
  } catch (networkErr: any) {
    console.warn("Sinkronisasi server offline (tersimpan aman di lokal):", networkErr);
    syncedOnline = false;
  }

  return { success: true, syncedOnline };
}

/**
 * Tandai sesi praktikum selesai dan bersihkan sesi aktif
 */
export async function completeLabSession(state: LabActivityState) {
  const completedState: LabActivityState = {
    ...state,
    endTime: new Date().toISOString(),
    status: "completed",
  };
  await saveLabActivity(completedState);
  if (typeof window !== "undefined") {
    localStorage.removeItem(LOCAL_STORAGE_ACTIVE_KEY);
  }
  return completedState;
}

/**
 * Ekspor seluruh data aktivitas praktikum lokal ke file JSON
 */
export function exportActivitiesToJSON(filename?: string) {
  const sessions = getAllStoredSessions();
  const current = loadActiveSession();
  const allSessions = [...sessions];
  if (current && !allSessions.some((s) => s.sessionId === current.sessionId)) {
    allSessions.push(current);
  }

  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(allSessions, null, 2));
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", filename || `virexa_lab_sessions_${Date.now()}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

/**
 * Ekspor seluruh data aktivitas praktikum lokal ke file CSV
 */
export function exportActivitiesToCSV(filename?: string) {
  const sessions = getAllStoredSessions();
  const current = loadActiveSession();
  const allSessions = [...sessions];
  if (current && !allSessions.some((s) => s.sessionId === current.sessionId)) {
    allSessions.push(current);
  }

  const headers = [
    "Participant_ID",
    "Session_ID",
    "Waktu_Mulai",
    "Waktu_Selesai",
    "Durasi_Detik",
    "Mode_Interaksi",
    "Jumlah_Reagen",
    "Daftar_Reagen",
    "Nilai_pH",
    "Lakmus_Merah",
    "Lakmus_Biru",
    "Tebakan_Merah",
    "Tebakan_Biru",
    "Evaluasi_Tebakan",
    "Kesehatan_Gigi",
    "Kesehatan_Lambung",
    "Kesehatan_Ginjal",
    "Status",
  ];

  const rows = allSessions.map((s) => [
    `"${s.participantId}"`,
    `"${s.sessionId}"`,
    `"${s.startTime || ""}"`,
    `"${s.endTime || ""}"`,
    s.durationSeconds ?? 0,
    `"${s.interactionMode}"`,
    s.totalReagen,
    `"${s.reagentSequence.map((r) => r.reagen).join("; ")}"`,
    s.simulatedPH.toFixed(2),
    `"${s.litmusTest?.warnaMerahAkhir || ""}"`,
    `"${s.litmusTest?.warnaBiruAkhir || ""}"`,
    `"${s.litmusTest?.tebakanSiswaMerah || ""}"`,
    `"${s.litmusTest?.tebakanSiswaBiru || ""}"`,
    `"${s.litmusTest?.evaluasiTebakan || ""}"`,
    s.organResponses?.gigiHealth ?? 100,
    s.organResponses?.lambungHealth ?? 100,
    s.organResponses?.ginjalHealth ?? 100,
    `"${s.status}"`,
  ]);

  const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const encodedUri = encodeURI(csvContent);
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", encodedUri);
  downloadAnchor.setAttribute("download", filename || `virexa_lab_sessions_${Date.now()}.csv`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

