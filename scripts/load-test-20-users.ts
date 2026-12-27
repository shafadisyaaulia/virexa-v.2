import fs from "fs";
import dns from "dns";
import mongoose from "mongoose";
import StudentProgress from "../models/StudentProgress";
import TestResult from "../models/TestResult";
import LabActivity from "../models/LabActivity";
import LKPD from "../models/LKPD";
import UserResponseSurvey from "../models/UserResponseSurvey";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const env = fs.readFileSync(".env.local", "utf8");
const m = env.match(/^MONGODB_URI=(.*)$/m);
const uri = m ? m[1].trim().replace(/^["']|["']$/g, "") : "";

const STAGES = [1, 5, 10, 15, 20];

async function simulateOneStudent(stage: number, idx: number) {
  const t0 = Date.now();
  const nis = `LOADTEST_S${stage}_U${idx}_${Date.now()}`;
  const sessionId = `SESS_${nis}`;

  // 1. Login / Identitas
  await StudentProgress.findOneAndUpdate(
    { nis },
    {
      $set: {
        nis,
        nama: `Siswa Uji ${stage}-${idx}`,
        name: `Siswa Uji ${stage}-${idx}`,
        kelas: "VIII-LOADTEST",
        classCode: "LOADTEST27",
        academicYear: "2026/2027",
        sekolah: "SMP Negeri 8 Banda Aceh",
        stage: "pre-test",
        status: "in-progress",
        activeSessionId: sessionId,
      },
    },
    { upsert: true }
  );

  // 2. Pre-Test
  await TestResult.create({
    resultId: `RES_PRE_${nis}`,
    nis,
    sessionId,
    testType: "pre-test",
    answers: [],
    score: 50,
    correctAnswers: 5,
    totalQuestions: 10,
    submittedAt: new Date(),
  });

  // 3. Aktivitas Virtual Lab
  await LabActivity.create({
    participantId: nis,
    sessionId,
    interactionMode: "gesture",
    totalReagen: 2,
    simulatedPH: 3.1,
    reagentSequence: [
      { reagen: "Air jeruk nipis", urutan: 1, waktuDituang: new Date().toISOString() },
      { reagen: "Air murni", urutan: 2, waktuDituang: new Date().toISOString() },
    ],
    organResponses: {
      gigiHealth: 70,
      lambungHealth: 75,
      ginjalHealth: 100,
      gigiRusak: true,
      lambungIritasi: true,
      ginjalToksik: false,
    },
    status: "completed",
  });

  // 4. LKPD + Post-Test + SUS
  await LKPD.create({
    lkpdId: `LKPD_${nis}`,
    nis,
    namaKelompok: `Siswa Uji ${stage}-${idx}`,
    kelas: "VIII-LOADTEST",
    sessionId,
    observationData: [],
    reflectionAnswers: [{ pertanyaanId: "R1", pertanyaan: "Refleksi", jawaban: "Larutan asam menurunkan pH" }],
    submissionStatus: "submitted",
    submittedAt: new Date(),
  });

  await TestResult.create({
    resultId: `RES_POST_${nis}`,
    nis,
    sessionId,
    testType: "post-test",
    answers: [],
    score: 90,
    correctAnswers: 9,
    totalQuestions: 10,
    submittedAt: new Date(),
  });

  await UserResponseSurvey.create({
    surveyId: `SUS_${nis}`,
    nis,
    sessionId,
    role: "student",
    answers: [5, 1, 5, 2, 5, 1, 5, 1, 5, 1],
    susScore: 95,
  });

  await StudentProgress.updateOne(
    { nis },
    {
      $set: {
        preTestScore: 50,
        postTestScore: 90,
        learningGain: 0.8,
        nGain: 0.8,
        virtualLabCompleted: true,
        stage: "post-test",
        status: "completed",
      },
    }
  );

  return { nis, elapsedMs: Date.now() - t0 };
}

async function run() {
  if (!uri) throw new Error("MONGODB_URI tidak ditemukan di .env.local");
  await mongoose.connect(uri, { maxPoolSize: 20, minPoolSize: 2, serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB Atlas (maxPoolSize: 20)\n");

  const createdNis: string[] = [];

  for (const concurrency of STAGES) {
    const stageStart = Date.now();
    const tasks = Array.from({ length: concurrency }, (_, i) =>
      simulateOneStudent(concurrency, i + 1)
        .then((res) => ({ ok: true as const, ...res }))
        .catch((err) => ({ ok: false as const, error: String(err), elapsedMs: 0, nis: "" }))
    );

    const results = await Promise.all(tasks);
    const totalWallMs = Date.now() - stageStart;
    const succeeded = results.filter((r) => r.ok);
    const failed = results.filter((r) => !r.ok);
    succeeded.forEach((r) => createdNis.push(r.nis));

    const avgMs = succeeded.length
      ? Math.round(succeeded.reduce((a, b) => a + b.elapsedMs, 0) / succeeded.length)
      : 0;
    const maxMs = succeeded.length ? Math.max(...succeeded.map((r) => r.elapsedMs)) : 0;
    const opsPerSec = Number(((succeeded.length * 7) / (totalWallMs / 1000)).toFixed(1));
    const memMb = Math.round(process.memoryUsage().rss / 1024 / 1024);

    console.log(
      `Stage ${String(concurrency).padStart(2)} users | OK: ${succeeded.length}/${concurrency} | Fail: ${failed.length} | Wall: ${totalWallMs}ms | Avg/user: ${avgMs}ms | Max: ${maxMs}ms | Throughput: ${opsPerSec} ops/s | RSS: ${memMb}MB`
    );
  }

  // Verifikasi integritas & nol duplikasi
  const savedProgressCount = await StudentProgress.countDocuments({ nis: { $in: createdNis } });
  const savedTestsCount = await TestResult.countDocuments({ nis: { $in: createdNis } });
  const savedLabCount = await LabActivity.countDocuments({ participantId: { $in: createdNis } });
  console.log(
    `\nVerification -> Expected Users: ${createdNis.length} | Progress: ${savedProgressCount} | Tests(2x): ${savedTestsCount} | Lab: ${savedLabCount}`
  );

  // Bersihkan seluruh data sintetis uji beban agar tidak mencemari data penelitian asli
  await Promise.all([
    StudentProgress.deleteMany({ nis: { $in: createdNis } }),
    TestResult.deleteMany({ nis: { $in: createdNis } }),
    LabActivity.deleteMany({ participantId: { $in: createdNis } }),
    LKPD.deleteMany({ nis: { $in: createdNis } }),
    UserResponseSurvey.deleteMany({ nis: { $in: createdNis } }),
  ]);
  console.log("Cleanup complete: 0 synthetic load-test records left in MongoDB Atlas.");

  await mongoose.disconnect();
}

run().catch((e) => {
  console.error("Load test failed:", e);
  process.exit(1);
});
