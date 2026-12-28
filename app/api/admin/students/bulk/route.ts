import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { Types } from "mongoose";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import StudentProgress from "@/models/StudentProgress";
import TestResult from "@/models/TestResult";
import LabActivity from "@/models/LabActivity";
import LKPD from "@/models/LKPD";
import LearningSession from "@/models/LearningSession";
import UserResponseSurvey from "@/models/UserResponseSurvey";

export const dynamic = "force-dynamic";

const bulkDeleteSchema = z.object({
  ids: z.array(z.string()).min(1),
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Akses ditolak. Khusus Super Admin." }, { status: 403 });
    }

    const parsed = bulkDeleteSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Pilih minimal satu siswa untuk dihapus." }, { status: 400 });
    }

    const validIds = parsed.data.ids.filter((id) => Types.ObjectId.isValid(id));
    if (!validIds.length) {
      return NextResponse.json({ error: "ID siswa tidak valid." }, { status: 400 });
    }

    await connectDB();
    const targetStudents = await StudentProgress.find({ _id: { $in: validIds } })
      .select("_id nis")
      .lean();
    const nisList = targetStudents.map((s: any) => s.nis).filter(Boolean);

    const deleteRes = await StudentProgress.deleteMany({ _id: { $in: validIds } });

    if (nisList.length > 0) {
      await Promise.all([
        TestResult.deleteMany({ nis: { $in: nisList } }),
        LabActivity.deleteMany({ $or: [{ nis: { $in: nisList } }, { participantId: { $in: nisList } }] }),
        LKPD.deleteMany({ nis: { $in: nisList } }),
        LearningSession.deleteMany({ nis: { $in: nisList } }),
        UserResponseSurvey.deleteMany({ nis: { $in: nisList } }),
      ]);
    }

    return NextResponse.json({
      message: `${deleteRes.deletedCount} siswa beserta seluruh riwayat tes, praktikum, dan angketnya berhasil dihapus.`,
      deletedCount: deleteRes.deletedCount,
    });
  } catch (error) {
    console.error("Admin bulk delete students error:", error);
    return NextResponse.json({ error: "Gagal menghapus siswa terpilih." }, { status: 500 });
  }
}
