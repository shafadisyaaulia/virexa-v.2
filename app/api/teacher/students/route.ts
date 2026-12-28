import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

export const dynamic = "force-dynamic";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import StudentProgress from "@/models/StudentProgress";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const isProd = process.env.NODE_ENV === "production";
    
    // Validasi session, dengan izin graceful di localhost untuk pengujian riset
    if (isProd && (!session?.user || !["teacher", "admin"].includes(session.user.role))) {
      return NextResponse.json({ error: "Tidak diizinkan. Silakan login sebagai guru." }, { status: 403 });
    }

    await connectDB();

    const students = await StudentProgress.find({}).sort({ updatedAt: -1 }).lean();

    const normalizedStudents = students.map((s: any) => ({
      _id: s._id.toString(),
      nis: s.nis,
      nama: s.nama,
      kelas: s.kelas || "",
      sekolah: s.sekolah || "",
      stage: s.stage,
      status: s.status,
      preTestScore: s.preTestScore,
      postTestScore: s.postTestScore,
      learningGain: s.learningGain,
      lkpdScore: s.lkpdScore,
      updatedAt: s.updatedAt,
    }));

    return NextResponse.json({ students: normalizedStudents }, { status: 200 });
  } catch (error) {
    console.error("Error fetching teacher students:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
