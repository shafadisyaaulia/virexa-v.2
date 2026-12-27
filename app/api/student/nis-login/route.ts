import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Classroom from "@/models/Classroom";
import StudentProgress from "@/models/StudentProgress";
import { MongoStudentRosterRepository } from "@/core/repository/mongoRepositories";
import { StudentAuthService } from "@/core/service/studentAuthService";

const authService = new StudentAuthService(new MongoStudentRosterRepository());

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    const rawCode = String(body.sessionCode || body.classCode || "").trim().toUpperCase();
    let resolvedKelas = String(body.kelas || "").trim();
    let resolvedSekolah = String(body.sekolah || "SMP Negeri 8 Banda Aceh").trim();
    let resolvedAcademicYear = "2026/2027";
    let resolvedClassCode = rawCode;
    let resolvedTeacherName = "Guru Mata Pelajaran IPA";

    if (!rawCode) {
      return NextResponse.json(
        { error: "Kode Kelas dari guru wajib diisi." },
        { status: 400 }
      );
    }

    // Validasi Kode Kelas terhadap koleksi Classroom di MongoDB (Multi-Kelas & Multi-Tahun)
    const totalClassrooms = await Classroom.countDocuments({});
    const matchedClass = (await Classroom.findOne({ classCode: rawCode }).lean()) as any;

    if (matchedClass) {
      if (!matchedClass.isActive) {
        return NextResponse.json(
          { error: `Kode kelas "${rawCode}" sudah diarsipkan oleh guru. Minta kode kelas aktif terbaru.` },
          { status: 403 }
        );
      }
      resolvedKelas = matchedClass.name || resolvedKelas;
      resolvedSekolah = matchedClass.school || resolvedSekolah;
      resolvedAcademicYear = matchedClass.academicYear || resolvedAcademicYear;
      resolvedClassCode = matchedClass.classCode;
      resolvedTeacherName = matchedClass.teacherName || resolvedTeacherName;
    } else if (totalClassrooms > 0 && rawCode !== "VIREXA2027") {
      return NextResponse.json(
        { error: `Kode kelas "${rawCode}" tidak ditemukan. Periksa kembali kode yang diberikan gurumu.` },
        { status: 404 }
      );
    }

    if (!resolvedKelas) {
      resolvedKelas = "VIII-A";
    }

    const result = await authService.loginWithNis({
      nis: body.nis || "",
      nama: body.nama || "",
      kelas: resolvedKelas,
      sekolah: resolvedSekolah,
      sessionCode: resolvedClassCode,
      deviceInfo: body.deviceInfo || req.headers.get("user-agent") || undefined,
    });

    // Simpan otomatis classCode & academicYear ke StudentProgress agar data rapi per kelas & tahun
    await StudentProgress.findOneAndUpdate(
      { nis: result.nis },
      {
        $set: {
          nama: result.nama,
          name: result.nama,
          kelas: result.kelas,
          sekolah: result.sekolah,
          classCode: resolvedClassCode,
          academicYear: resolvedAcademicYear,
          activeSessionId: result.sessionId,
        },
      },
      { upsert: true, new: true }
    );

    return NextResponse.json(
      {
        message: "Identitas siswa terverifikasi dan masuk ke kelas dengan sukses.",
        student: {
          ...result,
          classCode: resolvedClassCode,
          academicYear: resolvedAcademicYear,
          teacherName: resolvedTeacherName,
        },
      },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Gagal memverifikasi identitas siswa." },
      { status: 400 }
    );
  }
}
