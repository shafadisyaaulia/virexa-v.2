import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import StudentProgress from "@/models/StudentProgress";
import LKPD from "@/models/LKPD";

const lkpdSchema = z.object({
  lkpdScore: z.number().min(0).max(100),
  teacherFeedback: z.string().optional(),
});

export async function PATCH(req: Request, { params }: { params: { nis: string } }) {
  try {
    const session = await getServerSession(authOptions);
    const isProd = process.env.NODE_ENV === "production";
    if (isProd && (!session?.user || !["teacher", "admin"].includes(session.user.role))) {
      return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
    }

    const parsedBody = lkpdSchema.safeParse(await req.json());
    if (!parsedBody.success) {
      return NextResponse.json({ error: "Nilai LKPD tidak valid" }, { status: 400 });
    }

    await connectDB();
    const { lkpdScore, teacherFeedback } = parsedBody.data;

    // 1. Update StudentProgress
    const updated = await StudentProgress.findOneAndUpdate(
      { nis: params.nis },
      {
        $set: {
          lkpdScore,
          status: "completed",
          completionStatus: "completed",
        },
      },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Data siswa tidak ditemukan" }, { status: 404 });
    }

    // 2. Update atau buat LKPD record
    await LKPD.findOneAndUpdate(
      { nis: params.nis },
      {
        $set: {
          teacherScore: lkpdScore,
          teacherFeedback: teacherFeedback || "",
          submissionStatus: "graded",
          assessedAt: new Date(),
          assessedBy: session?.user?.name || session?.user?.email || "Guru",
        },
      },
      { upsert: true }
    );

    return NextResponse.json(
      { message: "Nilai LKPD berhasil disimpan dan status siswa selesai", student: updated },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error updating LKPD:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server saat menyimpan nilai LKPD" }, { status: 500 });
  }
}
