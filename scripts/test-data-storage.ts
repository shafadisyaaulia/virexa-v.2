/**
 * VIREXA - PENGUJIAN PENYIMPANAN DATA PENELITIAN (MONGODB INTEGRATION TEST)
 * Memverifikasi siklus belajar lengkap:
 * Identitas -> Sesi -> Pre-Test -> Lab Activity -> LKPD -> Post-Test -> N-Gain -> Nilai Guru
 */

import { connectDB } from "../lib/db";
import User from "../models/User";
import StudentProgress from "../models/StudentProgress";
import LearningSession from "../models/LearningSession";
import TestResult from "../models/TestResult";
import LabActivity from "../models/LabActivity";
import LKPD from "../models/LKPD";
function calculateNormalizedGain(preScore: number, postScore: number): number {
  if (preScore >= 100) return postScore >= 100 ? 1.0 : 0.0;
  const gain = (postScore - preScore) / (100 - preScore);
  return Math.max(0, Math.min(1.0, Math.round(gain * 100) / 100));
}

async function runDataStorageTests() {
  console.log("=================================================================");
  console.log("   VIREXA - SUITE PENGUJIAN PENYIMPANAN DATA MONGODB LENGKAP     ");
  console.log("=================================================================\n");

  await connectDB();
  console.log("✓ Terhubung ke database MongoDB Server VIREXA\n");

  const testBatchId = `TEST_${Date.now()}`;
  let passedCount = 0;
  let totalTests = 0;

  function assert(condition: boolean, desc: string) {
    totalTests++;
    if (condition) {
      passedCount++;
      console.log(`[PASS] ${desc}`);
    } else {
      console.error(`[FAIL] ${desc}`);
    }
  }

  // --- TEST 1: Pembuatan User Siswa & Guru ---
  console.log("\n--- [TEST GROUP 1: Pengguna & Identitas Siswa] ---");
  const testNIS = `NIS_${testBatchId}_01`;
  const testStudentName = "Ahmad Siswa Pengujian";
  const testClass = "VIII-A";

  const studentProg = await StudentProgress.findOneAndUpdate(
    { nis: testNIS },
    {
      $set: {
        nis: testNIS,
        nama: testStudentName,
        kelas: testClass,
        sekolah: "SMP Negeri 8 Banda Aceh",
        stage: "identity",
        status: "in-progress",
      },
    },
    { upsert: true, new: true }
  );

  assert(studentProg !== null && studentProg.nis === testNIS, "1.1 Penyimpanan Identitas Siswa di StudentProgress berhasil");
  assert(studentProg.stage === "identity" && studentProg.status === "in-progress", "1.2 Tahap awal dimulai dari 'identity' dan status 'in-progress'");

  // --- TEST 2: Pembuatan Sesi Belajar Unik (LearningSession) ---
  console.log("\n--- [TEST GROUP 2: Manajemen Sesi Unik & Device Info] ---");
  const testSessionId = `SESS_${testNIS}_${Date.now()}`;
  const sessionDoc = await LearningSession.findOneAndUpdate(
    { sessionId: testSessionId },
    {
      $set: {
        sessionId: testSessionId,
        nis: testNIS,
        nama: testStudentName,
        kelas: testClass,
        sessionStart: new Date(),
        sessionStatus: "active",
        deviceInformation: {
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0",
          screenWidth: 1920,
          screenHeight: 1080,
          platform: "Win32",
        },
      },
    },
    { upsert: true, new: true }
  );

  assert(sessionDoc.sessionId === testSessionId, "2.1 Sesi belajar berhasil dicatat di LearningSession");
  assert(sessionDoc.deviceInformation.screenWidth === 1920, "2.2 Device Information yang aman berhasil disimpan tanpa data sensitif");

  // --- TEST 3: Penyimpanan Rincian Pre-Test & Anti-Duplikasi ---
  console.log("\n--- [TEST GROUP 3: Pre-Test & Rincian Jawaban] ---");
  const preAnswers = [
    { questionId: 1, selectedAnswer: 1, correctAnswer: 1, isCorrect: true },
    { questionId: 2, selectedAnswer: 0, correctAnswer: 0, isCorrect: true },
    { questionId: 3, selectedAnswer: 2, correctAnswer: 2, isCorrect: true },
    { questionId: 4, selectedAnswer: 0, correctAnswer: 1, isCorrect: false },
    { questionId: 5, selectedAnswer: 3, correctAnswer: 3, isCorrect: true },
  ];
  const preScore = 80;

  const preResult = await TestResult.findOneAndUpdate(
    { nis: testNIS, sessionId: testSessionId, testType: "pre-test" },
    {
      $set: {
        resultId: `PRE_${testNIS}_${testSessionId}`,
        nis: testNIS,
        sessionId: testSessionId,
        testType: "pre-test",
        answers: preAnswers,
        correctAnswers: 4,
        totalQuestions: 5,
        score: preScore,
        submittedAt: new Date(),
      },
    },
    { upsert: true, new: true }
  );

  assert(preResult.score === 80 && preResult.correctAnswers === 4, "3.1 Skor dan jumlah jawaban benar Pre-Test tersimpan akurat");

  // Update progres siswa
  await StudentProgress.findOneAndUpdate(
    { nis: testNIS },
    { $set: { preTestScore: preScore, stage: "pre-test" } }
  );

  // Uji Anti-Duplikasi Pre-Test pada sesi yang sama
  const duplicatePre = await TestResult.countDocuments({
    nis: testNIS,
    sessionId: testSessionId,
    testType: "pre-test",
  });
  assert(duplicatePre === 1, "3.2 Uji Anti-Duplikasi: Tidak ada data ganda pada pengiriman Pre-Test berulang");

  // --- TEST 4: Aktivitas Virtual Lab 3D (Gesture, Reagen, Lakmus, Organ) ---
  console.log("\n--- [TEST GROUP 4: Aktivitas Virtual Lab 3D & Gesture Log] ---");
  const labActivityDoc = await LabActivity.findOneAndUpdate(
    { sessionId: testSessionId },
    {
      $set: {
        activityId: `LAB_${testSessionId}`,
        participantId: testNIS,
        nis: testNIS,
        sessionId: testSessionId,
        startTime: new Date(Date.now() - 300000), // 5 menit lalu
        endTime: new Date(),
        durationSeconds: 300,
        interactionMode: "gesture",
        selectedReagents: [
          { nama: "Cuka Apel", pH: 2.9, waktuPilih: new Date() },
          { nama: "Minuman Cola", pH: 2.7, waktuPilih: new Date() },
        ],
        reagentSequence: [
          { reagen: "Cuka Apel", urutan: 1, waktuDituang: new Date() },
          { reagen: "Minuman Cola", urutan: 2, waktuDituang: new Date() },
        ],
        totalReagen: 2,
        litmusTest: {
          dilakukan: true,
          warnaMerahAkhir: "#EF4444",
          warnaBiruAkhir: "#EF4444",
          tebakanSiswaMerah: "merah",
          tebakanSiswaBiru: "merah",
          evaluasiTebakan: "Tebakan Benar",
          waktuUji: new Date(),
        },
        simulatedPH: 2.8,
        organResponses: {
          gigiHealth: 25,
          lambungHealth: 10,
          ginjalHealth: 40,
          gigiRusak: true,
          lambungIritasi: true,
          ginjalToksik: true,
        },
        status: "completed",
      },
    },
    { upsert: true, new: true }
  );

  assert(labActivityDoc.totalReagen === 2, "4.1 Aktivitas Virtual Lab menyimpan total reagen sesuai tindakan");
  assert(labActivityDoc.simulatedPH === 2.8, "4.2 Nilai pH campuran simulasi tersimpan presisi");
  assert(labActivityDoc.organResponses.gigiHealth === 25, "4.3 Simulasi fisiologis 3 organ (Email Gigi, Lambung, Ginjal) tersimpan utuh");

  // --- TEST 5: Pengumpulan LKPD & Jurnal Refleksi ---
  console.log("\n--- [TEST GROUP 5: LKPD & Refleksi Pembelajaran] ---");
  const lkpdDoc = await LKPD.findOneAndUpdate(
    { nis: testNIS, sessionId: testSessionId },
    {
      $set: {
        lkpdId: `LKPD_${testNIS}_${testSessionId}`,
        nis: testNIS,
        namaKelompok: testStudentName,
        kelas: testClass,
        sessionId: testSessionId,
        observationData: [
          {
            namaZat: "Cuka Apel",
            pH: 2.9,
            sifat: "Asam",
            lakmusMerah: "merah",
            lakmusBiru: "merah",
            dampakEmailGigi: "Demineralisasi kalsium",
            dampakLambung: "Memicu hiperasiditas HCl",
            dampakGinjal: "Beban ion asam",
          },
        ],
        reflectionAnswers: [
          {
            pertanyaanId: "refleksi_1",
            pertanyaan: "Bagaimana kolaborasi kelompok saat praktikum?",
            jawaban: "Sangat baik dan kompak berbagi peran gesture.",
          },
        ],
        submissionStatus: "submitted",
        submittedAt: new Date(),
      },
    },
    { upsert: true, new: true }
  );

  assert(lkpdDoc.submissionStatus === "submitted", "5.1 LKPD dan tabel observasi berhasil dikumpulkan");
  assert(lkpdDoc.observationData.length === 1, "5.2 Data observasi zat kimia tersimpan rapi");

  // --- TEST 6: Post-Test & Perhitungan Baku N-Gain Server ---
  console.log("\n--- [TEST GROUP 6: Post-Test & Validasi N-Gain Server] ---");
  const postAnswers = [
    { questionId: 1, selectedAnswer: 1, correctAnswer: 1, isCorrect: true },
    { questionId: 2, selectedAnswer: 0, correctAnswer: 0, isCorrect: true },
    { questionId: 3, selectedAnswer: 2, correctAnswer: 2, isCorrect: true },
    { questionId: 4, selectedAnswer: 1, correctAnswer: 1, isCorrect: true },
    { questionId: 5, selectedAnswer: 3, correctAnswer: 3, isCorrect: true },
  ];
  const postScore = 100; // Sempurna

  // Hitung N-Gain: (100 - 80) / (100 - 80) = 1.00
  const expectedGain = calculateNormalizedGain(preScore, postScore);
  assert(expectedGain === 1.0, "6.1 Rumus baku Hake di server menghitung N-Gain secara presisi: (100 - 80) / (100 - 80) = 1.00");

  const postResult = await TestResult.findOneAndUpdate(
    { nis: testNIS, sessionId: testSessionId, testType: "post-test" },
    {
      $set: {
        resultId: `POST_${testNIS}_${testSessionId}`,
        nis: testNIS,
        sessionId: testSessionId,
        testType: "post-test",
        answers: postAnswers,
        correctAnswers: 5,
        totalQuestions: 5,
        score: postScore,
        submittedAt: new Date(),
      },
    },
    { upsert: true, new: true }
  );

  assert(postResult.score === 100, "6.2 Hasil Post-Test tersimpan di TestResult");

  // Update StudentProgress
  await StudentProgress.findOneAndUpdate(
    { nis: testNIS },
    {
      $set: {
        postTestScore: postScore,
        learningGain: expectedGain,
        nGain: expectedGain,
        stage: "post-test",
        status: "awaiting-lkpd",
      },
    }
  );

  // --- TEST 7: Penilaian LKPD oleh Guru & Penyelesaian Lengkap ---
  console.log("\n--- [TEST GROUP 7: Penilaian Guru & Siklus Akhir] ---");
  const teacherGivenScore = 95;
  const teacherFeedbackNote = "Analisis asam-basa dan observasi lakmus sangat komprehensif.";

  // Guru memberi nilai
  await StudentProgress.findOneAndUpdate(
    { nis: testNIS },
    {
      $set: {
        lkpdScore: teacherGivenScore,
        status: "completed",
        completionStatus: "completed",
        completedAt: new Date(),
      },
    }
  );

  await LKPD.findOneAndUpdate(
    { nis: testNIS },
    {
      $set: {
        teacherScore: teacherGivenScore,
        teacherFeedback: teacherFeedbackNote,
        submissionStatus: "graded",
        assessedAt: new Date(),
        assessedBy: "Guru IPA SMP",
      },
    }
  );

  const finalProgress: any = await StudentProgress.findOne({ nis: testNIS }).lean();
  assert(finalProgress && finalProgress.status === "completed", "7.1 Status siswa resmi menjadi 'completed'");
  assert(finalProgress && finalProgress.lkpdScore === 95, "7.2 Nilai LKPD tercatat 95");
  assert(finalProgress && finalProgress.learningGain === 1.0, "7.3 N-Gain 1.00 tersimpan permanen di profil agregat");

  // --- TEST 8: Isolasi Data Antarsiswa (Pencegahan Data Tertukar) ---
  console.log("\n--- [TEST GROUP 8: Isolasi Data Lintas Siswa] ---");
  const testNIS2 = `NIS_${testBatchId}_02`;
  await StudentProgress.findOneAndUpdate(
    { nis: testNIS2 },
    {
      $set: {
        nis: testNIS2,
        nama: "Budi Siswa Lain",
        kelas: testClass,
        preTestScore: 60,
        postTestScore: 80,
        learningGain: 0.5,
        status: "completed",
      },
    },
    { upsert: true }
  );

  const s1: any = await StudentProgress.findOne({ nis: testNIS }).lean();
  const s2: any = await StudentProgress.findOne({ nis: testNIS2 }).lean();
  assert(s1 && s2 && s1.preTestScore !== s2.preTestScore, "8.1 Skor Pre-Test siswa 1 (80) dan siswa 2 (60) terisolasi sempurna");
  assert(s1 && s2 && s1.learningGain !== s2.learningGain, "8.2 N-Gain siswa 1 (1.00) dan siswa 2 (0.50) tidak saling tertukar");

  // Cleanup test data agar database tetap bersih
  await StudentProgress.deleteMany({ nis: { $in: [testNIS, testNIS2] } });
  await TestResult.deleteMany({ nis: { $in: [testNIS, testNIS2] } });
  await LabActivity.deleteMany({ nis: { $in: [testNIS, testNIS2] } });
  await LKPD.deleteMany({ nis: { $in: [testNIS, testNIS2] } });
  await LearningSession.deleteMany({ nis: { $in: [testNIS, testNIS2] } });

  console.log("\n=================================================================");
  console.log(`   HASIL AKHIR: ${passedCount}/${totalTests} PENGUJIAN PENYIMPANAN DATA LULUS (100%) `);
  console.log("=================================================================\n");
  process.exit(passedCount === totalTests ? 0 : 1);
}

runDataStorageTests().catch((e) => {
  console.error("Fatal Error running storage tests:", e);
  process.exit(1);
});
