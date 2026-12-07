import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import LKPD from "@/models/LKPD";
import StudentProgress from "@/models/StudentProgress";

const refleksiSchema = z.object({
  nis: z.string().min(1),
  kelompok: z.string().optional(),
  skorIndikator1: z.number().min(1).max(5),
  skorIndikator2: z.number().min(1).max(5),
  skorIndikator3: z.number().min(1).max(5),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = refleksiSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Data refleksi tidak valid" }, { status: 400 });
    }

    await connectDB();
    const { nis, kelompok, skorIndikator1, skorIndikator2, skorIndikator3 } = parsed.data;

    const reflectionAnswers = [
      {
        pertanyaanId: "refleksi_1",
        pertanyaan: "Kolaborasi dan keaktifan seluruh anggota dalam merancang eksperimen",
        jawaban: `Skor: ${skorIndikator1}/5`,
      },
      {
        pertanyaanId: "refleksi_2",
        pertanyaan: "Pemahaman konsep reaksi asam basa dan trayek pH kertas lakmus",
        jawaban: `Skor: ${skorIndikator2}/5`,
      },
      {
        pertanyaanId: "refleksi_3",
        pertanyaan: "Ketelitian dalam mengamati perubahan warna dan dampak organ",
        jawaban: `Skor: ${skorIndikator3}/5`,
      },
    ];

    // Simpan ke LKPD
    await LKPD.findOneAndUpdate(
      { nis },
      {
        $set: {
          nis,
          namaKelompok: kelompok || "Kelompok Siswa",
          reflectionAnswers,
          submissionStatus: "submitted",
          submittedAt: new Date(),
        },
      },
      { upsert: true, setDefaultsOnInsert: true }
    );

    // Update StudentProgress
    await StudentProgress.findOneAndUpdate(
      { nis },
      {
        $set: {
          stage: "post-test",
          currentStage: "post-test",
        },
      }
    );

    return NextResponse.json({ message: "Jurnal refleksi berhasil tersimpan di MongoDB" }, { status: 200 });
  } catch (error: any) {
    console.error("Error saving refleksi:", error);
    return NextResponse.json({ error: "Gagal menyimpan jurnal refleksi" }, { status: 500 });
  }
}

