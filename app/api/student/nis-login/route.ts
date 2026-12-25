import { NextRequest, NextResponse } from "next/server";
import { MongoStudentRosterRepository } from "@/core/repository/mongoRepositories";
import { StudentAuthService } from "@/core/service/studentAuthService";

const authService = new StudentAuthService(new MongoStudentRosterRepository());

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = await authService.loginWithNis({
      nis: body.nis || "",
      nama: body.nama || "",
      kelas: body.kelas || "",
      sekolah: body.sekolah,
      sessionCode: body.sessionCode || "",
      deviceInfo: body.deviceInfo || req.headers.get("user-agent") || undefined,
    });

    return NextResponse.json(
      {
        message: "Identitas siswa terverifikasi dan sesi praktikum siap dimulai.",
        student: result,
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
