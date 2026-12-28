import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import LearningSession from "@/models/LearningSession";
import StudentProgress from "@/models/StudentProgress";
import LKPD from "@/models/LKPD";

const sessionSchema = z.object({
  action: z.enum(["start", "end"]),
  sessionId: z.string().min(1),
  nis: z.string().min(1),
  nama: z.string().min(1),
  kelas: z.string().optional(),
  deviceInformation: z
    .object({
      userAgent: z.string().optional(),
      screenWidth: z.number().optional(),
      screenHeight: z.number().optional(),
      platform: z.string().optional(),
    })
    .optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = sessionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Payload sesi tidak valid" }, { status: 400 });
    }

    await connectDB();
    const { action, sessionId, nis, nama, kelas, deviceInformation } = parsed.data;

    if (action === "start") {
      // Upsert learning session
      const session = await LearningSession.findOneAndUpdate(
        { sessionId },
        {
          $set: {
            nis,
            nama,
            kelas: kelas || "",
            sessionStart: new Date(),
            sessionStatus: "active",
            deviceInformation,
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      // Kaitkan sessionId aktif ke StudentProgress
      await StudentProgress.findOneAndUpdate(
        { nis },
        {
          $set: {
            nama,
            kelas: kelas || "",
            activeSessionId: sessionId,
          },
        },
        { upsert: true }
      );

      return NextResponse.json({ message: "Sesi belajar dimulai", session }, { status: 200 });
    } else {
      // End session
      const session = await LearningSession.findOneAndUpdate(
        { sessionId },
        {
          $set: {
            sessionEnd: new Date(),
            sessionStatus: "completed",
          },
        },
        { new: true }
      );

      return NextResponse.json({ message: "Sesi belajar diakhiri", session }, { status: 200 });
    }
  } catch (error: any) {
    console.error("Error managing learning session:", error);
    return NextResponse.json(
      { error: "Terjadi gangguan saat mencatat sesi belajar. Silakan coba kembali." },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const nis = searchParams.get("nis");
    const sessionId = searchParams.get("sessionId");

    if (!nis && !sessionId) {
      return NextResponse.json({ error: "nis atau sessionId diperlukan" }, { status: 400 });
    }

    await connectDB();
    const query = nis ? { nis } : { activeSessionId: sessionId };
    const progress: any = await StudentProgress.findOne(query).lean();
    let enrichedProgress = progress;

    if (progress?.nis) {
      const lkpdDoc = await LKPD.findOne({ nis: progress.nis })
        .select("_id submissionStatus submittedAt")
        .lean();
      enrichedProgress = {
        ...progress,
        lkpdSubmitted: Boolean(
          lkpdDoc ||
            progress.lkpdScore !== undefined ||
            progress.currentStage === "post-test" ||
            progress.stage === "post-test" ||
            progress.status === "awaiting-lkpd" ||
            progress.status === "completed"
        ),
      };
    }

    return NextResponse.json({ success: true, progress: enrichedProgress }, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching student progress:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data progres siswa" },
      { status: 500 }
    );
  }
}


