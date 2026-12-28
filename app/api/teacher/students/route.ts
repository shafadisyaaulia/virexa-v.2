import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import StudentProgress from "@/models/StudentProgress";
import Classroom from "@/models/Classroom";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !["teacher", "admin"].includes(session.user.role)) {
      return NextResponse.json({ error: "Tidak diizinkan. Silakan login sebagai guru." }, { status: 403 });
    }

    await connectDB();

    let query: Record<string, any> = {};
    // Isolasi data: Guru hanya boleh melihat siswa pada kelas yang dikelolanya sendiri
    if (session.user.role === "teacher" && session.user.email) {
      const emailLower = session.user.email.toLowerCase();
      const myClasses = await Classroom.find({
        teacherEmail: { $regex: new RegExp(`^${emailLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
      })
        .select("classCode")
        .lean();
      const myCodes = myClasses.map((c: any) => String(c.classCode || "").toUpperCase()).filter(Boolean);
      query = myCodes.length > 0 ? { classCode: { $in: myCodes } } : { classCode: "__NO_CLASS__" };
    }

    const students = await StudentProgress.find(query).sort({ updatedAt: -1 }).lean();

    const normalizedStudents = students.map((s: any) => ({
      _id: s._id.toString(),
      nis: s.nis,
      nama: s.nama,
      kelas: s.kelas || "",
      sekolah: s.sekolah || "",
      classCode: s.classCode || "",
      academicYear: s.academicYear || "",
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
