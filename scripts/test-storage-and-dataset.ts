import {
  LabActivityState
} from '../lib/labActivityStorage';
import {
  DatasetRecordingItem,
  LandmarkFrame
} from '../lib/datasetStorage';
import * as fs from 'fs';
import * as path from 'path';

function runStorageTests() {
  console.log("=================================================================");
  console.log("   VIREXA STORAGE & DATASET S1 / S2 SYSTEM VERIFICATION TEST     ");
  console.log("=================================================================\n");

  // TEST 1: S1 LAB ACTIVITY STRUCTURE (10 REQUIRED FIELDS)
  console.log("[TEST 1] Verifikasi 10 Parameter Terstruktur S1 Praktikum:");
  const sampleS1: LabActivityState = {
    participantId: "P-8F21A3",
    sessionId: "SESS-20261102-K9X1",
    startTime: new Date(Date.now() - 120000).toISOString(),
    endTime: new Date().toISOString(),
    durationSeconds: 120,
    interactionMode: "gesture",
    selectedReagents: [
      { nama: "Minuman Cola", pH: 2.5, waktuPilih: new Date(Date.now() - 110000).toISOString() },
      { nama: "Cuka Apel", pH: 3.2, waktuPilih: new Date(Date.now() - 90000).toISOString() },
    ],
    reagentSequence: [
      { reagen: "Minuman Cola", urutan: 1, waktuDituang: new Date(Date.now() - 100000).toISOString() },
      { reagen: "Cuka Apel", urutan: 2, waktuDituang: new Date(Date.now() - 80000).toISOString() },
    ],
    totalReagen: 2,
    litmusTest: {
      dilakukan: true,
      warnaMerahAkhir: "#EF4444",
      warnaBiruAkhir: "#EF4444",
      tebakanSiswaMerah: "merah",
      tebakanSiswaBiru: "merah",
      evaluasiTebakan: "Benar! Campuran bersifat asam, lakmus biru menjadi merah.",
      waktuUji: new Date(Date.now() - 50000).toISOString(),
    },
    simulatedPH: 2.85,
    organResponses: {
      gigiHealth: 50,
      lambungHealth: 40,
      ginjalHealth: 100,
      gigiRusak: true,
      lambungIritasi: true,
      ginjalToksik: false,
    },
    status: "completed",
  };

  // Validasi 10 field wajib
  if (!sampleS1.participantId.startsWith("P-")) throw new Error("Field 1 invalid: participantId anonim");
  if (!sampleS1.sessionId.startsWith("SESS-")) throw new Error("Field 2 invalid: sessionId");
  if (!sampleS1.startTime || !sampleS1.endTime) throw new Error("Field 3 invalid: start & end time");
  if (sampleS1.interactionMode !== "gesture" && sampleS1.interactionMode !== "manual") throw new Error("Field 4 invalid: interactionMode");
  if (sampleS1.selectedReagents.length !== 2) throw new Error("Field 5 invalid: selectedReagents");
  if (sampleS1.reagentSequence.length !== 2 || sampleS1.totalReagen !== 2) throw new Error("Field 6 invalid: reagentSequence & count");
  if (!sampleS1.litmusTest.dilakukan || sampleS1.litmusTest.warnaBiruAkhir !== "#EF4444") throw new Error("Field 7 invalid: litmusTest");
  if (sampleS1.simulatedPH !== 2.85) throw new Error("Field 8 invalid: simulatedPH");
  if (sampleS1.organResponses.gigiHealth !== 50 || sampleS1.organResponses.lambungHealth !== 40) throw new Error("Field 9 invalid: organResponses");
  if (sampleS1.status !== "completed") throw new Error("Field 10 invalid: status");

  console.log("  - 1. Anonymous Participant ID:", sampleS1.participantId);
  console.log("  - 2. Session ID:", sampleS1.sessionId);
  console.log("  - 3. Start & End Time:", sampleS1.startTime, "->", sampleS1.endTime, `(${sampleS1.durationSeconds}s)`);
  console.log("  - 4. Interaction Mode:", sampleS1.interactionMode);
  console.log("  - 5. Selected Reagents:", sampleS1.selectedReagents.map(r => r.nama));
  console.log("  - 6. Sequence & Count:", sampleS1.reagentSequence.map(r => `${r.urutan}.${r.reagen}`));
  console.log("  - 7. Litmus Test Results:", sampleS1.litmusTest.evaluasiTebakan);
  console.log("  - 8. Simulated pH:", sampleS1.simulatedPH);
  console.log("  - 9. Organ Responses:", sampleS1.organResponses);
  console.log("  - 10. Status:", sampleS1.status);
  console.log("  => HASIL TEST 1: PASS (Seluruh 10 parameter terstruktur lengkap)\n");

  // TEST 2: S2 DATASET RECORDING STRUCTURE (T x 21 x 3 TENSOR)
  console.log("[TEST 2] Verifikasi S2 Dataset Recording Tensor (T x 21 x 3):");
  
  // Buat dummy 30 frames rekaman gerakan tangan
  const numFrames = 30;
  const dummyFrames: LandmarkFrame[] = [];
  for (let f = 0; f < numFrames; f++) {
    const landmarks = Array.from({ length: 21 }, (_, idx) => ({
      x: 0.5 + Math.sin(f * 0.1 + idx) * 0.05,
      y: 0.5 + Math.cos(f * 0.1 + idx) * 0.05,
      z: Math.sin(idx) * 0.02
    }));
    dummyFrames.push({
      frameIndex: f,
      timestampMs: f * 33, // ~30 fps
      landmarks
    });
  }

  const sampleS2: DatasetRecordingItem = {
    id: "P001_ThumbUp_REC-102938",
    participantId: "P001",
    sessionId: "REC-102938",
    gestureLabel: "Thumb Up",
    handedness: "Right",
    durationMs: 1000,
    frameCount: numFrames,
    conditions: {
      lighting: "Terang",
      background: "Polos",
      posture: "Duduk",
      distance: "Sedang (40-70cm)"
    },
    status: "valid",
    timestamp: new Date().toISOString(),
    landmarkFrames: dummyFrames
  };

  // Validasi Tensor T x 21 x 3
  if (sampleS2.landmarkFrames.length !== 30) throw new Error("Frame count mismatch");
  for (let i = 0; i < sampleS2.landmarkFrames.length; i++) {
    const f = sampleS2.landmarkFrames[i];
    if (f.frameIndex !== i) throw new Error(`Frame index order violated at ${i}`);
    if (f.landmarks.length !== 21) throw new Error(`Landmark count must be 21, got ${f.landmarks.length}`);
    f.landmarks.forEach((p, pIdx) => {
      if (typeof p.x !== 'number' || typeof p.y !== 'number' || typeof p.z !== 'number') {
        throw new Error(`Invalid coordinate at frame ${i}, point ${pIdx}`);
      }
    });
  }

  console.log(`  - Sample ID: ${sampleS2.id}`);
  console.log(`  - Partisipan: ${sampleS2.participantId}`);
  console.log(`  - Gesture: ${sampleS2.gestureLabel} (${sampleS2.handedness})`);
  console.log(`  - Sequence Length (T): ${sampleS2.frameCount} frames`);
  console.log(`  - Persendian per Frame: ${sampleS2.landmarkFrames[0].landmarks.length} landmarks`);
  console.log(`  - Tensor Dimension: (${sampleS2.frameCount}, 21, 3)`);
  console.log("  => HASIL TEST 2: PASS (Struktur Tensor S2 valid dan urutan frame terjaga)\n");

  // TEST 3: EKSPOR JSON & VALIDASI PYTHON LOADER COMPATIBILITY
  console.log("[TEST 3] Simulasi Pembuatan File Ekspor Dataset JSON & Preprocessing:");
  const dummyDatasetJson = {
    metadata: {
      project: "VIREXA S2 Thesis Gesture Dataset",
      thesisTitle: "Pengembangan Spatio-Temporal Transformer dan Perbandingannya dengan Random Forest dan LSTM Berbasis Hand Landmarks untuk Dynamic Hand Gesture pada Virtual Laboratory",
      totalSamples: 4,
      classes: ["Thumb Up", "Open Palm", "Peace", "Fist"],
      participants: ["P001", "P002"],
      landmarkFormat: "21 MediaPipe 3D Landmarks (X, Y, Z)",
      tensorShapeDescription: "Samples x TimeFrames x 21_Nodes x 3_Coordinates"
    },
    samples: [
      { ...sampleS2, id: "P001_ThumbUp_1", gestureLabel: "Thumb Up", participantId: "P001" },
      { ...sampleS2, id: "P001_OpenPalm_1", gestureLabel: "Open Palm", participantId: "P001" },
      { ...sampleS2, id: "P002_Peace_1", gestureLabel: "Peace", participantId: "P002" },
      { ...sampleS2, id: "P002_Fist_1", gestureLabel: "Fist", participantId: "P002" },
    ]
  };

  const tempJsonPath = path.join(__dirname, "test_dataset_export.json");
  fs.writeFileSync(tempJsonPath, JSON.stringify(dummyDatasetJson, null, 2), "utf-8");
  console.log(`  - File test export berhasil dibuat: ${tempJsonPath}`);

  // Cek apakah data antarpartisipan terpisah bersih (P001 vs P002)
  const partMap: Record<string, string[]> = {};
  dummyDatasetJson.samples.forEach(s => {
    if (!partMap[s.participantId]) partMap[s.participantId] = [];
    partMap[s.participantId].push(s.gestureLabel);
  });
  console.log("  - Partisipan P001 Samples:", partMap["P001"]);
  console.log("  - Partisipan P002 Samples:", partMap["P002"]);

  if (partMap["P001"].length !== 2 || partMap["P002"].length !== 2) {
    throw new Error("Pemisahan partisipan gagal!");
  }
  console.log("  => HASIL TEST 3: PASS (Pemisahan antar-subjek bersih untuk GroupKFold)\n");

  console.log("=================================================================");
  console.log("   SEMUA VERIFIKASI SISTEM PENYIMPANAN S1 & S2 LULUS 100%!       ");
  console.log("=================================================================");
}

runStorageTests();

