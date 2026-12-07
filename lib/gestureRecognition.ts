/**
 * VIREXA MediaPipe Hands Gesture Recognition Engine
 * 
 * Mengenali 4 gesture praktikum utama dari 21 3D hand landmarks:
 * 1. THUMB_UP   (👍) -> Konfirmasi & tuang reagen terpilih
 * 2. OPEN_PALM  (🖐️) -> Batal pilihan reagen / tindakan
 * 3. PEACE      (✌️) -> Ambil / celup kertas lakmus
 * 4. FIST       (✊) -> Aduk larutan & buka meter pH
 * 
 * Dilengkapi dengan:
 * - Normalisasi skala tangan adaptif (wrist-to-MCP scale)
 * - Dukungan tangan kiri dan kanan
 * - Stabilisasi gesture multi-frame (mencegah false trigger)
 * - Visual hand landmark canvas overlay (skeleton & points)
 */

export interface HandLandmark {
  x: number;
  y: number;
  z?: number;
}

export type GestureType = 'THUMB_UP' | 'OPEN_PALM' | 'PEACE' | 'FIST' | 'POINTING' | 'NONE';

export interface GestureResult {
  type: GestureType;
  label: string;
  icon: string;
  actionHint: string;
  confidence: number;
}

// 21 Landmark Connections untuk skeleton tangan
export const HAND_CONNECTIONS: [number, number][] = [
  // Thumb
  [0, 1], [1, 2], [2, 3], [3, 4],
  // Index
  [0, 5], [5, 6], [6, 7], [7, 8],
  // Middle
  [0, 9], [9, 10], [10, 11], [11, 12],
  // Ring
  [0, 13], [13, 14], [14, 15], [15, 16],
  // Pinky
  [0, 17], [17, 18], [18, 19], [19, 20],
  // Palm base knuckles
  [5, 9], [9, 13], [13, 17]
];

// Fingertip landmark indices
export const FINGERTIPS = [4, 8, 12, 16, 20];

export function dist2D(a: HandLandmark, b: HandLandmark): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function dist3D(a: HandLandmark, b: HandLandmark): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = (a.z ?? 0) - (b.z ?? 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Klasifikasi gesture dari 21 koordinat landmark MediaPipe
 */
export function classifyHandGesture(
  landmarks: HandLandmark[],
  handedness: 'Left' | 'Right' = 'Right'
): GestureResult {
  if (!landmarks || landmarks.length < 21) {
    return {
      type: 'NONE',
      label: 'Tidak ada tangan',
      icon: '🔍',
      actionHint: 'Arahkan tangan ke kamera',
      confidence: 0
    };
  }

  // Normalisasi skala tangan berdasarkan jarak pergelangan (0) ke pangkal jari tengah (9)
  const wrist = landmarks[0];
  const handScale = dist2D(wrist, landmarks[9]);

  // Hindari deteksi jika tangan terlalu jauh atau landmark tidak valid
  if (handScale < 0.05) {
    return {
      type: 'NONE',
      label: 'Tangan terlalu jauh',
      icon: '🔍',
      actionHint: 'Dekatkan tangan ke kamera',
      confidence: 0.1
    };
  }

  // Evaluasi 4 jari panjang (Index, Middle, Ring, Pinky)
  // Tiap jari: [MCP, PIP, DIP, TIP]
  const isFingerExtended = (mcp: number, pip: number, dip: number, tip: number) => {
    const tipToWrist = dist2D(landmarks[tip], wrist);
    const pipToWrist = dist2D(landmarks[pip], wrist);
    const tipToMcp = dist2D(landmarks[tip], landmarks[mcp]);
    const pipToMcp = dist2D(landmarks[pip], landmarks[mcp]);

    // Ujung jari harus lebih jauh dari pergelangan dan pangkal jari
    return tipToWrist > pipToWrist * 1.12 && tipToMcp > pipToMcp * 1.15;
  };

  const isFingerCurled = (mcp: number, pip: number, dip: number, tip: number) => {
    const tipToWrist = dist2D(landmarks[tip], wrist);
    const pipToWrist = dist2D(landmarks[pip], wrist);
    const tipToMcp = dist2D(landmarks[tip], landmarks[mcp]);
    const pipToMcp = dist2D(landmarks[pip], landmarks[mcp]);

    // Ujung jari menekuk ke arah telapak / pangkal
    return tipToWrist < pipToWrist * 1.05 || tipToMcp < pipToMcp * 0.95;
  };

  const indexExtended = isFingerExtended(5, 6, 7, 8);
  const middleExtended = isFingerExtended(9, 10, 11, 12);
  const ringExtended = isFingerExtended(13, 14, 15, 16);
  const pinkyExtended = isFingerExtended(17, 18, 19, 20);

  const indexCurled = isFingerCurled(5, 6, 7, 8);
  const middleCurled = isFingerCurled(9, 10, 11, 12);
  const ringCurled = isFingerCurled(13, 14, 15, 16);
  const pinkyCurled = isFingerCurled(17, 18, 19, 20);

  // Evaluasi Jempol (Thumb)
  // Joint: 0 (wrist) -> 1 (CMC) -> 2 (MCP) -> 3 (IP) -> 4 (TIP)
  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const thumbMcp = landmarks[2];
  const indexMcp = landmarks[5];

  // Jempol mengarah ke atas (koordinat Y berkurang ke atas)
  const thumbPointingUp =
    thumbTip.y < thumbIp.y &&
    thumbIp.y < thumbMcp.y &&
    thumbTip.y < indexMcp.y - handScale * 0.08;

  const thumbExtendedOut = dist2D(thumbTip, wrist) > dist2D(thumbMcp, wrist) * 1.15;
  const thumbSpreadFromIndex = dist2D(thumbTip, indexMcp) > handScale * 0.4;

  // 1. GESTURE: THUMB UP (👍) - Konfirmasi / Tuang Reagen
  // Syarat: 4 jari tertekuk rapat, jempol terentang mengarah ke atas
  if (indexCurled && middleCurled && ringCurled && pinkyCurled && thumbPointingUp && thumbExtendedOut) {
    return {
      type: 'THUMB_UP',
      label: 'Jempol (Thumb Up)',
      icon: '👍',
      actionHint: 'Konfirmasi penuangan reagen',
      confidence: 0.92
    };
  }

  // 2. GESTURE: OPEN PALM (🖐️) - Batal Tindakan / Pilihan
  // Syarat: Semua 4 jari terentang lurus dan jempol terbuka
  if (indexExtended && middleExtended && ringExtended && pinkyExtended && thumbSpreadFromIndex) {
    return {
      type: 'OPEN_PALM',
      label: 'Telapak Terbuka (Open Palm)',
      icon: '🖐️',
      actionHint: 'Batalkan pilihan reagen / tindakan',
      confidence: 0.95
    };
  }

  // 3. GESTURE: PEACE / V SIGN (✌️) - Kertas Lakmus
  // Syarat: Jari telunjuk dan tengah terentang, jari manis dan kelingking tertekuk,
  // jempol terlipat/tidak mengacung tinggi, jarak ujung telunjuk & tengah terpisah (V)
  const peaceTipsDistance = dist2D(landmarks[8], landmarks[12]);
  const thumbNotHigh = thumbTip.y > landmarks[8].y && thumbTip.y > landmarks[12].y;

  if (indexExtended && middleExtended && ringCurled && pinkyCurled && thumbNotHigh && peaceTipsDistance > handScale * 0.12) {
    return {
      type: 'PEACE',
      label: 'Dua Jari (Peace / V)',
      icon: '✌️',
      actionHint: 'Celupkan kertas lakmus',
      confidence: 0.93
    };
  }

  // 4. GESTURE: FIST (✊) - Aduk & Analisis pH
  // Syarat: Seluruh jari tertekuk ke telapak tangan, jempol terlipat (bukan mengacung ke atas)
  const thumbTucked = !thumbPointingUp && (dist2D(thumbTip, landmarks[6]) < handScale * 0.75 || thumbTip.y > thumbMcp.y - handScale * 0.05);

  if (indexCurled && middleCurled && ringCurled && pinkyCurled && thumbTucked) {
    return {
      type: 'FIST',
      label: 'Mengepal (Fist)',
      icon: '✊',
      actionHint: 'Aduk campuran & buka analisis pH',
      confidence: 0.94
    };
  }

  // 5. GESTURE: POINTING (👉) - Virtual Pointer Memilih Reagen
  // Syarat: Telunjuk terentang lurus, jari tengah, manis, dan kelingking tertekuk rapat
  // Pembeda tegas dengan Peace: jari tengah HARUS tertekuk (middleCurled)
  if (indexExtended && middleCurled && ringCurled && pinkyCurled) {
    return {
      type: 'POINTING',
      label: 'Menunjuk (Index Pointing)',
      icon: '👉',
      actionHint: 'Arahkan telunjuk ke kotak reagen untuk memilih',
      confidence: 0.96
    };
  }

  // Default: Tangan terdeteksi namun belum membentuk 4 gestur praktikum utama
  return {
    type: 'NONE',
    label: 'Tangan Terdeteksi',
    icon: '✋',
    actionHint: 'Bentuk salah satu gestur panduan',
    confidence: 0.5
  };
}

/**
 * Stabilizer untuk mencegah false trigger dan debouncing gesture
 */
export class GestureStabilizer {
  private requiredFrames: number;
  private cooldownMs: number;
  private currentCandidate: GestureType = 'NONE';
  private consecutiveCount: number = 0;
  private lastTriggeredTime: number = 0;
  private lastTriggeredGesture: GestureType = 'NONE';
  private waitingForRelease: boolean = false;

  constructor(requiredFrames = 5, cooldownMs = 1800) {
    this.requiredFrames = requiredFrames;
    this.cooldownMs = cooldownMs;
  }

  /**
   * Update frame deteksi baru dan kembalikan gesture terkonfirmasi jika stabil
   */
  update(detected: GestureType): {
    confirmedGesture: GestureType | null;
    progress: number;
    isCoolingDown: boolean;
  } {
    const now = Date.now();
    const isCoolingDown = now - this.lastTriggeredTime < this.cooldownMs;

    // Jika tangan tidak terdeteksi atau kembali ke 'NONE', reset status waiting release
    if (detected === 'NONE') {
      this.currentCandidate = 'NONE';
      this.consecutiveCount = 0;
      this.waitingForRelease = false;
      return { confirmedGesture: null, progress: 0, isCoolingDown };
    }

    // Jika masih dalam cooldown atau menunggu user melepas pose sebelumnya
    if (isCoolingDown || (this.waitingForRelease && detected === this.lastTriggeredGesture)) {
      return { confirmedGesture: null, progress: 0, isCoolingDown: true };
    }

    // User berganti pose, hilangkan flag waitingForRelease
    if (this.waitingForRelease && detected !== this.lastTriggeredGesture) {
      this.waitingForRelease = false;
    }

    // Akumulasi frame stabil
    if (detected === this.currentCandidate) {
      this.consecutiveCount++;
    } else {
      this.currentCandidate = detected;
      this.consecutiveCount = 1;
    }

    const progress = Math.min(1, this.consecutiveCount / this.requiredFrames);

    // Jika telah mencapai ambang frame stabil
    if (this.consecutiveCount >= this.requiredFrames) {
      this.lastTriggeredTime = now;
      this.lastTriggeredGesture = detected;
      this.waitingForRelease = true; // Mencegah repeat tanpa melepas tangan
      this.consecutiveCount = 0;
      return { confirmedGesture: detected, progress: 1, isCoolingDown: true };
    }

    return { confirmedGesture: null, progress, isCoolingDown: false };
  }

  reset() {
    this.currentCandidate = 'NONE';
    this.consecutiveCount = 0;
    this.waitingForRelease = false;
    this.lastTriggeredGesture = 'NONE';
  }
}

/**
 * Render visual overlay skeleton dan landmark 21 titik pada canvas
 */
export function drawHandSkeleton(
  ctx: CanvasRenderingContext2D,
  landmarks: HandLandmark[],
  width: number,
  height: number,
  gesture: GestureResult,
  mirrored: boolean = true,
  dwellProgress: number = 0
) {
  ctx.clearRect(0, 0, width, height);

  if (!landmarks || landmarks.length < 21) return;

  // Tentukan warna berdasarkan tipe gesture
  let primaryColor = '#38bdf8'; // Sky blue default
  let glowColor = 'rgba(56, 189, 248, 0.4)';

  if (gesture.type === 'THUMB_UP') {
    primaryColor = '#10b981'; // Emerald
    glowColor = 'rgba(16, 185, 129, 0.5)';
  } else if (gesture.type === 'OPEN_PALM') {
    primaryColor = '#f43f5e'; // Rose
    glowColor = 'rgba(244, 63, 94, 0.5)';
  } else if (gesture.type === 'PEACE') {
    primaryColor = '#8b5cf6'; // Violet
    glowColor = 'rgba(139, 92, 246, 0.5)';
  } else if (gesture.type === 'FIST') {
    primaryColor = '#f59e0b'; // Amber
    glowColor = 'rgba(245, 158, 11, 0.5)';
  } else if (gesture.type === 'POINTING') {
    primaryColor = '#6366f1'; // Indigo pointer
    glowColor = 'rgba(99, 102, 241, 0.6)';
  }

  const toScreenX = (normX: number) => {
    return mirrored ? (1 - normX) * width : normX * width;
  };
  const toScreenY = (normY: number) => normY * height;

  // 1. Gambar garis tulang penghubung (Hand Skeleton)
  ctx.save();
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = primaryColor;
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 10;

  for (const [from, to] of HAND_CONNECTIONS) {
    const p1 = landmarks[from];
    const p2 = landmarks[to];
    ctx.beginPath();
    ctx.moveTo(toScreenX(p1.x), toScreenY(p1.y));
    ctx.lineTo(toScreenX(p2.x), toScreenY(p2.y));
    ctx.stroke();
  }
  ctx.restore();

  // 2. Gambar 21 titik persendian (Landmarks)
  ctx.save();
  landmarks.forEach((p, index) => {
    const sx = toScreenX(p.x);
    const sy = toScreenY(p.y);
    const isTip = FINGERTIPS.includes(index);

    // Titik sendi
    ctx.beginPath();
    ctx.arc(sx, sy, isTip ? 5.5 : 3.5, 0, 2 * Math.PI);
    ctx.fillStyle = isTip ? '#ffffff' : primaryColor;
    ctx.strokeStyle = isTip ? primaryColor : '#ffffff';
    ctx.lineWidth = 2;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = isTip ? 12 : 6;
    ctx.fill();
    ctx.stroke();
  });
  // 3. Khusus Index Pointing: gambar reticle pointer target pada landmark 8 (ujung telunjuk)
  if (gesture.type === 'POINTING' && landmarks[8]) {
    ctx.save();
    const p8X = toScreenX(landmarks[8].x);
    const p8Y = toScreenY(landmarks[8].y);

    // Reticle dasar
    ctx.beginPath();
    ctx.arc(p8X, p8Y, 14, 0, 2 * Math.PI);
    ctx.strokeStyle = dwellProgress > 0 ? '#10b981' : '#6366f1';
    ctx.lineWidth = 2.5;
    ctx.setLineDash(dwellProgress > 0 ? [] : [4, 4]);
    ctx.shadowColor = dwellProgress > 0 ? 'rgba(16, 185, 129, 0.8)' : 'rgba(99, 102, 241, 0.8)';
    ctx.shadowBlur = 10;
    ctx.stroke();

    // Dwell Circular Progress Ring (800ms timer animation langsung di canvas tanpa re-render React)
    if (dwellProgress > 0) {
      ctx.beginPath();
      ctx.arc(p8X, p8Y, 20, -Math.PI / 2, -Math.PI / 2 + Math.min(1, dwellProgress) * 2 * Math.PI);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 14;
      ctx.stroke();
    }

    // Titik pusat telunjuk
    ctx.beginPath();
    ctx.arc(p8X, p8Y, 4.5, 0, 2 * Math.PI);
    ctx.fillStyle = dwellProgress > 0 ? '#10b981' : '#ffffff';
    ctx.fill();
    ctx.restore();
  }
}

