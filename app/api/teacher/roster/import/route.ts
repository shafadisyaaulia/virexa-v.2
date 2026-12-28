import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Classroom from "@/models/Classroom";
import StudentProgress from "@/models/StudentProgress";
import { MongoStudentRosterRepository } from "@/core/repository/mongoRepositories";
import { StudentAuthService } from "@/core/service/studentAuthService";

export const dynamic = "force-dynamic";

const authService = new StudentAuthService(new MongoStudentRosterRepository());

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    const emailLower = String(session?.user?.email || "").toLowerCase();

    if (!session?.user || (role !== "teacher" && role !== "admin")) {
      return NextResponse.json(
        { error: "Hanya Guru atau Super Admin yang dapat mengimpor daftar siswa." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const rawRows = Array.isArray(body.rows) ? body.rows : [];
    const targetClassCode = String(body.classCode || "").trim().toUpperCase();

    if (!targetClassCode) {
      return NextResponse.json(
        { error: "Pilih Kelas Tujuan terlebih dahulu agar data siswa tidak tercampur antar kelas." },
        { status: 400 }
      );
    }

    await connectDB();
    const targetClass: any = await Classroom.findOne({ classCode: targetClassCode }).lean();
    if (!targetClass) {
      return NextResponse.json(
        { error: `Kelas dengan kode ${targetClassCode} tidak ditemukan.` },
        { status: 404 }
      );
    }

    // Keamanan isolasi data: Guru hanya boleh mengimpor siswa ke kelas miliknya sendiri
    if (role === "teacher" && String(targetClass.teacherEmail || "").toLowerCase() !== emailLower) {
      return NextResponse.json(
        { error: "Akses ditolak. Anda hanya dapat mengimpor siswa ke kelas milik Anda sendiri." },
        { status: 403 }
      );
    }

    // Normalisasi seluruh baris agar terikat ke kelas tujuan yang dipilih
    const normalizedRows = rawRows
      .map((r: any) => ({
        nis: String(r?.nis || "").trim(),
        nama: String(r?.nama || "").trim(),
        kelas: targetClass.name || String(r?.kelas || "").trim(),
        sekolah: targetClass.school || String(r?.sekolah || "SMP Negeri 8 Banda Aceh").trim(),
      }))
      .filter((r: any) => r.nis && r.nama);

    const summary = await authService.importRoster(normalizedRows);

    // Sinkronkan ke StudentProgress dengan classCode & academicYear kelas tujuan
    // tanpa menimpa skor Pre-Test / Post-Test / LKPD yang sudah ada
    let syncedToProgress = 0;
    for (const r of normalizedRows) {
      await StudentProgress.findOneAndUpdate(
        { nis: r.nis },
        {
          $set: {
            nama: r.nama,
            kelas: targetClass.name,
            sekolah: targetClass.school,
            classCode: targetClass.classCode,
            academicYear: targetClass.academicYear || "2026/2027",
          },
          $setOnInsert: {
            stage: "identity",
            status: "in-progress",
          },
        },
        { upsert: true, setDefaultsOnInsert: true }
      );
      syncedToProgress++;
    }

    return NextResponse.json(
      {
        message: `Impor ke Kelas ${targetClass.name} (${targetClass.classCode}) berhasil: ${summary.inserted} baru, ${summary.updated} diperbarui (${syncedToProgress} siswa langsung tampil).`,
        ...summary,
        syncedToProgress,
        classCode: targetClass.classCode,
      },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Gagal mengimpor daftar siswa." },
      { status: 400 }
    );
  }
}
