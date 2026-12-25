import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { MongoStudentRosterRepository } from "@/core/repository/mongoRepositories";
import { StudentAuthService } from "@/core/service/studentAuthService";

const authService = new StudentAuthService(new MongoStudentRosterRepository());

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (session && role !== "teacher" && role !== "admin") {
      return NextResponse.json(
        { error: "Hanya Guru atau Super Admin yang dapat mengimpor daftar siswa." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const rows = Array.isArray(body.rows) ? body.rows : [];
    const summary = await authService.importRoster(rows);

    return NextResponse.json(
      {
        message: `Import berhasil: ${summary.inserted} siswa baru ditambahkan, ${summary.updated} diperbarui.`,
        ...summary,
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
