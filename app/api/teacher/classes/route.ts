import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Classroom from "@/models/Classroom";
import StudentProgress from "@/models/StudentProgress";
import User from "@/models/User";

function generateReadableClassCode(className: string, academicYear: string): string {
  const cleanClass = className
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 4) || "CLS";
  const yearSuffix = academicYear.replace(/[^0-9]/g, "").slice(-2) || "27";
  const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `${cleanClass}-${yearSuffix}${rand}`;
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !["teacher", "admin"].includes(session.user.role)) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const includeArchived = searchParams.get("includeArchived") === "true";

    const query: Record<string, unknown> = {};
    if (!includeArchived) {
      // tetap tampilkan semua agar guru bisa melihat arsip & aktif di panel kelola kelas
    }
    if (session.user.role === "teacher" && session.user.email) {
      query.$or = [
        { teacherEmail: session.user.email.toLowerCase() },
        { teacherEmail: { $exists: false } },
        { teacherEmail: "" },
      ];
    }

    const classes = await Classroom.find(query).sort({ isActive: -1, createdAt: -1 }).lean();

    // Hitung jumlah siswa aktual per kelas dari MongoDB
    const countsByCode = await StudentProgress.aggregate([
      { $match: { classCode: { $exists: true, $ne: "" } } },
      { $group: { _id: "$classCode", count: { $sum: 1 } } },
    ]);
    const countMap = new Map<string, number>();
    for (const row of countsByCode) {
      countMap.set(String(row._id).toUpperCase(), row.count);
    }

    const enriched = classes.map((c: any) => ({
      ...c,
      studentCount: countMap.get(String(c.classCode).toUpperCase()) || 0,
    }));

    return NextResponse.json({ classes: enriched }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Gagal memuat daftar kelas." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !["teacher", "admin"].includes(session.user.role)) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    await connectDB();
    const body = await req.json();

    const name = String(body.name || "").trim();
    const school = String(body.school || "SMP Negeri 8 Banda Aceh").trim();
    const academicYear = String(body.academicYear || "2026/2027").trim();
    const customCode = String(body.classCode || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-_]/g, "");

    if (!name) {
      return NextResponse.json({ error: "Nama kelas wajib diisi (contoh: VIII-A)." }, { status: 400 });
    }

    let finalCode = customCode || generateReadableClassCode(name, academicYear);

    const existing = await Classroom.findOne({ classCode: finalCode }).lean();
    if (existing) {
      if (customCode) {
        return NextResponse.json(
          { error: `Kode kelas "${finalCode}" sudah digunakan. Gunakan kode lain.` },
          { status: 409 }
        );
      }
      finalCode = generateReadableClassCode(name, academicYear);
    }

    const teacherEmail = session.user.email?.toLowerCase() || "";
    const dbTeacher: any = teacherEmail
      ? await User.findOne({ email: teacherEmail }).select("name school").lean()
      : null;

    const created = await Classroom.create({
      classCode: finalCode,
      name,
      school: school || dbTeacher?.school || "SMP Negeri 8 Banda Aceh",
      academicYear,
      teacherEmail,
      teacherName: dbTeacher?.name || session.user.name || "Guru IPA",
      isActive: true,
    });

    return NextResponse.json(
      {
        message: `Kelas ${name} berhasil dibuat dengan kode akses ${finalCode}.`,
        classroom: created,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Gagal membuat kelas baru." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !["teacher", "admin"].includes(session.user.role)) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    await connectDB();
    const body = await req.json();
    const id = String(body.id || "").trim();
    if (!id) {
      return NextResponse.json({ error: "ID kelas wajib diisi." }, { status: 400 });
    }

    const classroom = await Classroom.findById(id);
    if (!classroom) {
      return NextResponse.json({ error: "Kelas tidak ditemukan." }, { status: 404 });
    }

    if (typeof body.isActive === "boolean") {
      classroom.isActive = body.isActive;
    }
    if (body.regenerateCode) {
      classroom.classCode = generateReadableClassCode(classroom.name, classroom.academicYear);
    }
    if (body.name) classroom.name = String(body.name).trim();
    if (body.academicYear) classroom.academicYear = String(body.academicYear).trim();

    await classroom.save();
    return NextResponse.json({ message: "Pengaturan kelas diperbarui.", classroom }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Gagal memperbarui kelas." },
      { status: 500 }
    );
  }
}
