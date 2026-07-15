import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import StudentProgress from "@/models/StudentProgress";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
    }

    await connectDB();

    const [users, progresses] = await Promise.all([
      User.find({}).sort({ createdAt: -1 }).select("name email role status school grade createdAt").lean(),
      StudentProgress.find({}).select("nis nama kelas sekolah stage status preTestScore postTestScore learningGain lkpdScore updatedAt").lean(),
    ]);

    const normalizedUsers = users.map((u: any) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      school: u.school || "",
      grade: u.grade || "",
      createdAt: u.createdAt,
    }));

    const normalizedProgresses = progresses.map((p: any) => ({
      nis: p.nis,
      nama: p.nama,
      kelas: p.kelas || "",
      sekolah: p.sekolah || "",
      stage: p.stage,
      status: p.status,
      preTestScore: p.preTestScore,
      postTestScore: p.postTestScore,
      learningGain: p.learningGain,
      lkpdScore: p.lkpdScore,
      updatedAt: p.updatedAt,
    }));

    const pendingTeachers = normalizedUsers.filter((u) => u.role === "teacher" && u.status === "pending").length;
    const activeTeachers = normalizedUsers.filter((u) => u.role === "teacher" && u.status === "active").length;

    return NextResponse.json(
      {
        users: normalizedUsers,
        progresses: normalizedProgresses,
        stats: {
          totalUsers: normalizedUsers.length,
          totalStudents: normalizedUsers.filter((u) => u.role === "student").length,
          totalTeachers: normalizedUsers.filter((u) => u.role === "teacher").length,
          pendingTeachers,
          activeTeachers,
          learningRecords: normalizedProgresses.length,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching admin users:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
