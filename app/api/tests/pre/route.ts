import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import StudentProgress from "@/models/StudentProgress";

const preTestSchema = z.object({
  nis: z.string().min(1),
  skorPretest: z.number().min(0).max(100),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = preTestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Payload pre-test tidak valid" }, { status: 400 });
    }

    await connectDB();

    const { nis, skorPretest } = parsed.data;

    await StudentProgress.findOneAndUpdate(
      { nis },
      {
        $set: {
          preTestScore: skorPretest,
          stage: "pre-test",
          status: "in-progress",
        },
      },
      { upsert: true, setDefaultsOnInsert: true }
    );

    return NextResponse.json({ message: "Hasil pre-test tersimpan" }, { status: 200 });
  } catch (error) {
    console.error("Error save pre-test:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
