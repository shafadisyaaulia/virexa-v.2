import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import StudentProgress from "@/models/StudentProgress";

const identitySchema = z.object({
  nama: z.string().min(2),
  nis: z.string().min(2),
  sekolah: z.string().optional(),
  kelas: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = identitySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Data identitas tidak valid" }, { status: 400 });
    }

    await connectDB();

    const { nama, nis, sekolah, kelas } = parsed.data;
    await StudentProgress.findOneAndUpdate(
      { nis },
      {
        $set: {
          nama,
          sekolah: sekolah || "",
          kelas: kelas || "",
          stage: "identity",
          status: "in-progress",
        },
      },
      { upsert: true, setDefaultsOnInsert: true }
    );

    return NextResponse.json({ message: "Identitas siswa tersimpan" }, { status: 200 });
  } catch (error) {
    console.error("Error save identity:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
