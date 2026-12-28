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

const patchStudentSchema = z.object({
  nama: z.string().min(1).optional(),
  kelas: z.string().optional(),
  sekolah: z.string().optional(),
  classCode: z.string().optional(),
  academicYear: z.string().optional(),
  lkpdScore: z.number().min(0).max(100).nullable().optional(),
  status: z.enum(["in-progress", "awaiting-lkpd", "completed"]).optional(),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Akses ditolak. Khusus Super Admin." }, { status: 403 });
    }
    if (!Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: "ID siswa tidak valid." }, { status: 400 });
    }

    const body = await req.json();
    const parsed = patchStudentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data pembaruan siswa tidak valid." }, { status: 400 });
    }

    await connectDB();
    const updateData: Record<string, any> = {};
    if (parsed.data.nama !== undefined) updateData.nama = parsed.data.nama.trim();
    if (parsed.data.kelas !== undefined) updateData.kelas = parsed.data.kelas.trim();
    if (parsed.data.sekolah !== undefined) updateData.sekolah = parsed.data.sekolah.trim();
    if (parsed.data.classCode !== undefined) updateData.classCode = parsed.data.classCode.trim().toUpperCase();
    if (parsed.data.academicYear !== undefined) updateData.academicYear = parsed.data.academicYear.trim();
    if (parsed.data.lkpdScore !== undefined) updateData.lkpdScore = parsed.data.lkpdScore;
    if (parsed.data.status !== undefined) updateData.status = parsed.data.status;

    const updated = await StudentProgress.findByIdAndUpdate(
      params.id,
      { $set: updateData },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Data siswa tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ message: "Data siswa berhasil diperbarui.", student: updated });
  } catch (error) {
    console.error("Admin PATCH student error:", error);
    return NextResponse.json({ error: "Gagal memperbarui data siswa." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Akses ditolak. Khusus Super Admin." }, { status: 403 });
    }
    if (!Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: "ID siswa tidak valid." }, { status: 400 });
    }

    await connectDB();
    const student: any = await StudentProgress.findByIdAndDelete(params.id).lean();
    if (!student) {
      return NextResponse.json({ error: "Data siswa tidak ditemukan." }, { status: 404 });
    }

    if (student.nis) {
      await Promise.all([
        TestResult.deleteMany({ nis: student.nis }),
        LabActivity.deleteMany({ $or: [{ nis: student.nis }, { participantId: student.nis }] }),
        LKPD.deleteMany({ nis: student.nis }),
        LearningSession.deleteMany({ nis: student.nis }),
        UserResponseSurvey.deleteMany({ nis: student.nis }),
      ]);
    }

    return NextResponse.json({
      message: `Siswa ${student.nama || student.nis} beserta seluruh riwayat terkait berhasil dihapus.`,
    });
  } catch (error) {
    console.error("Admin DELETE student error:", error);
    return NextResponse.json({ error: "Gagal menghapus data siswa." }, { status: 500 });
  }
}
