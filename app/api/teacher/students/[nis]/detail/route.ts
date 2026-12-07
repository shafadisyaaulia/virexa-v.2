import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import StudentProgress from "@/models/StudentProgress";
import TestResult from "@/models/TestResult";
import LabActivity from "@/models/LabActivity";
import LKPD from "@/models/LKPD";
import LearningSession from "@/models/LearningSession";

export async function GET(
  req: Request,
  { params }: { params: { nis: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const isProd = process.env.NODE_ENV === "production";
    if (isProd && (!session?.user || !["teacher", "admin"].includes(session.user.role))) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
    }

    const { nis } = params;
    if (!nis) {
      return NextResponse.json({ error: "Parameter NIS tidak ditemukan" }, { status: 400 });
    }

    await connectDB();

    const [progress, preTest, postTest, labActivities, lkpd, sessions] = await Promise.all([
      StudentProgress.findOne({ nis }).lean(),
      TestResult.findOne({ nis, testType: "pre-test" }).sort({ submittedAt: -1 }).lean(),
      TestResult.findOne({ nis, testType: "post-test" }).sort({ submittedAt: -1 }).lean(),
      LabActivity.find({ $or: [{ nis }, { participantId: nis }] }).sort({ startTime: -1 }).lean(),
      LKPD.findOne({ nis }).sort({ submittedAt: -1 }).lean(),
      LearningSession.find({ nis }).sort({ sessionStart: -1 }).lean(),
    ]);

    if (!progress) {
      return NextResponse.json({ error: "Data siswa tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json(
      {
        student: progress,
        preTest: preTest || null,
        postTest: postTest || null,
        labActivities: labActivities || [],
        lkpd: lkpd || null,
        sessions: sessions || [],
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error fetching student detail:", error);
    return NextResponse.json(
      { error: "Terjadi gangguan saat mengambil detail evaluasi siswa" },
      { status: 500 }
    );
  }
}

