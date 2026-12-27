import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import StudentProgress from "@/models/StudentProgress";
import TestResult from "@/models/TestResult";

const postTestSchema = z.object({
  nis: z.string().min(1),
  nama: z.string().optional(),
  kelas: z.string().optional(),
  sessionId: z.string().optional(),
  skorPosttest: z.number().min(0).max(100),
  learningGain: z.number().optional(),
  answers: z
    .array(
      z.object({
        questionId: z.number(),
        questionText: z.string().optional(),
        selectedAnswer: z.number(),
        selectedText: z.string().optional(),
        correctAnswer: z.number(),
        isCorrect: z.boolean(),
      })
    )
    .optional(),
  totalQuestions: z.number().optional(),
  correctAnswers: z.number().optional(),
});

function calculateNormalizedGain(preScore: number, postScore: number): number {
  if (preScore >= 100) {
    return postScore >= 100 ? 1.0 : 0.0;
  }
  const gain = (postScore - preScore) / (100 - preScore);
  // Bulatkan hingga 2 desimal
  return Math.max(0, Math.min(1.0, Math.round(gain * 100) / 100));
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = postTestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Payload post-test tidak valid" }, { status: 400 });
    }

    await connectDB();

    const {
      nis,
      nama,
      kelas,
      sessionId,
      skorPosttest,
      answers,
      totalQuestions,
      correctAnswers,
    } = parsed.data;

    // Ambil data pre-test siswa untuk perhitungan N-Gain yang valid di server
    const currentProgress = await StudentProgress.findOne({ nis });
    if (currentProgress && currentProgress.postTestScore !== undefined && currentProgress.postTestScore !== null) {
      return NextResponse.json(
        { error: "Post-test ini sudah pernah dikirim.", score: currentProgress.postTestScore },
        { status: 409 }
      );
    }
    const preScore = currentProgress?.preTestScore ?? 0;

    // Hitung N-Gain baku di server (mencegah manipulasi klien)
    const computedNGain = calculateNormalizedGain(preScore, skorPosttest);

    const finalSessionId = sessionId || currentProgress?.activeSessionId || `SESS_${nis}_${Date.now()}`;
    const resultId = `POST_${nis}_${finalSessionId}`;

    // 1. Simpan rincian pengujian ke TestResult
    if (answers && answers.length > 0) {
      const calculatedCorrect = answers.filter((a) => a.isCorrect).length;
      await TestResult.findOneAndUpdate(
        { nis, sessionId: finalSessionId, testType: "post-test" },
        {
          $set: {
            resultId,
            nis,
            sessionId: finalSessionId,
            testType: "post-test",
            answers,
            correctAnswers: correctAnswers ?? calculatedCorrect,
            totalQuestions: totalQuestions ?? answers.length,
            score: skorPosttest,
            submittedAt: new Date(),
          },
        },
        { upsert: true, setDefaultsOnInsert: true }
      );
    }

    // 2. Perbarui progres akhir siswa di StudentProgress
    const updatePayload: Record<string, any> = {
      postTestScore: skorPosttest,
      learningGain: computedNGain,
      nGain: computedNGain,
      stage: "post-test",
      currentStage: "post-test",
      status: "awaiting-lkpd",
      completionStatus: "awaiting-lkpd",
      materialsPassed: true,
      virtualLabCompleted: true,
      completedAt: new Date(),
    };
    if (nama) updatePayload.nama = nama;
    if (kelas) updatePayload.kelas = kelas;

    await StudentProgress.findOneAndUpdate(
      { nis },
      { $set: updatePayload },
      { upsert: true, setDefaultsOnInsert: true }
    );

    return NextResponse.json(
      {
        message: "Hasil post-test dan perhitungan N-Gain berhasil tersimpan di sistem",
        score: skorPosttest,
        preScore,
        nGain: computedNGain,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error save post-test:", error);
    return NextResponse.json(
      { error: "Pengiriman gagal. Jawaban belum tercatat. Silakan coba kembali." },
      { status: 500 }
    );
  }
}
