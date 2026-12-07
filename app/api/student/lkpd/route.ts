import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import LKPD from "@/models/LKPD";
import StudentProgress from "@/models/StudentProgress";

const lkpdSchema = z.object({
  nis: z.string().min(1),
  namaKelompok: z.string().min(1),
  kelas: z.string().optional(),
  sessionId: z.string().min(1),
  observationData: z.array(
    z.object({
      namaZat: z.string(),
      pH: z.number(),
      sifat: z.enum(["Asam", "Basa", "Netral"]),
      lakmusMerah: z.string(),
      lakmusBiru: z.string(),
      dampakEmailGigi: z.string().optional(),
      dampakLambung: z.string().optional(),
      dampakGinjal: z.string().optional(),
    })
  ).default([]),
  reflectionAnswers: z.array(
    z.object({
      pertanyaanId: z.string(),
      pertanyaan: z.string(),
      jawaban: z.string(),
    })
  ).default([]),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = lkpdSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Format data LKPD tidak valid", details: parsed.error.format() },
        { status: 400 }
      );
    }

    await connectDB();
    const { nis, namaKelompok, kelas, sessionId, observationData, reflectionAnswers } = parsed.data;

    const lkpdId = `LKPD_${nis}_${sessionId}`;

    const lkpdDoc = await LKPD.findOneAndUpdate(
      { nis, sessionId },
      {
        $set: {
          lkpdId,
          namaKelompok,
          kelas: kelas || "",
          observationData,
          reflectionAnswers,
          submissionStatus: "submitted",
          submittedAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Update status progress siswa menjadi awaiting-lkpd jika belum completed
    await StudentProgress.findOneAndUpdate(
      { nis },
      {
        $set: {
          nama: namaKelompok,
          kelas: kelas || "",
          status: "awaiting-lkpd",
        },
      }
    );

    return NextResponse.json(
      { message: "Data LKPD dan jurnal refleksi berhasil tersimpan ke sistem", lkpdId: lkpdDoc.lkpdId },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error saving LKPD:", error);
    return NextResponse.json(
      { error: "Data belum berhasil disimpan. Periksa koneksi dan coba kembali." },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const nis = searchParams.get("nis");

    if (!nis) {
      return NextResponse.json({ error: "Parameter NIS wajib disertakan" }, { status: 400 });
    }

    await connectDB();
    const lkpd = await LKPD.findOne({ nis }).sort({ submittedAt: -1 }).lean();

    return NextResponse.json({ lkpd: lkpd || null }, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching LKPD:", error);
    return NextResponse.json({ error: "Terjadi gangguan saat mengambil data LKPD" }, { status: 500 });
  }
}

