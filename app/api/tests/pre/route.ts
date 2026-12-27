import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import StudentProgress from "@/models/StudentProgress";
import TestResult from "@/models/TestResult";

const preTestSchema = z.object({
  nis: z.string().min(1),
  nama: z.string().optional(),
  kelas: z.string().optional(),
  sessionId: z.string().optional(),
  skorPretest: z.number().min(0).max(100),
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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = preTestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Payload pre-test tidak valid" }, { status: 400 });
    }

    await connectDB();

    const {
      nis,
      nama,
      kelas,
      sessionId,
      skorPretest,
      answers,
      totalQuestions,
      correctAnswers,
    } = parsed.data;

    // Cegah pengiriman ganda (idempotency & aturan 1x pengerjaan)
    const existingProgress = await StudentProgress.findOne({ nis }).lean() as any;
    if (existingProgress && existingProgress.preTestScore !== undefined && existingProgress.preTestScore !== null) {
      return NextResponse.json(
        { error: "Pre-test ini sudah pernah dikirim.", score: existingProgress.preTestScore },
        { status: 409 }
      );
    }

    const finalSessionId = sessionId || `SESS_${nis}_${Date.now()}`;
    const resultId = `PRE_${nis}_${finalSessionId}`;

    // 1. Simpan rincian pengujian ke TestResult (Single Source of Truth)
    if (answers && answers.length > 0) {
      const calculatedCorrect = answers.filter((a) => a.isCorrect).length;
      await TestResult.findOneAndUpdate(
        { nis, sessionId: finalSessionId, testType: "pre-test" },
        {
          $set: {
            resultId,
            nis,
            sessionId: finalSessionId,
            testType: "pre-test",
            answers,
            correctAnswers: correctAnswers ?? calculatedCorrect,
            totalQuestions: totalQuestions ?? answers.length,
            score: skorPretest,
            submittedAt: new Date(),
          },
        },
        { upsert: true, setDefaultsOnInsert: true }
      );
    }

    // 2. Perbarui progres agregat siswa di StudentProgress (Langsung maju ke Virtual Lab)
    const updatePayload: Record<string, any> = {
      preTestScore: skorPretest,
      stage: "virtual-lab",
      currentStage: "virtual-lab",
      status: "in-progress",
      completionStatus: "in-progress",
      activeSessionId: finalSessionId,
    };
    if (nama) updatePayload.nama = nama;
    if (kelas) updatePayload.kelas = kelas;

    await StudentProgress.findOneAndUpdate(
      { nis },
      { $set: updatePayload },
      { upsert: true, setDefaultsOnInsert: true }
    );

    return NextResponse.json(
      { message: "Jawaban pre-test berhasil tersimpan di sistem", score: skorPretest },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error save pre-test:", error);
    return NextResponse.json(
      { error: "Pengiriman gagal. Jawaban belum tercatat. Silakan coba kembali." },
      { status: 500 }
    );
  }
}
