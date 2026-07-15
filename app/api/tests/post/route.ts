import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import StudentProgress from "@/models/StudentProgress";

const postTestSchema = z.object({
  nis: z.string().min(1),
  skorPosttest: z.number().min(0).max(100),
  learningGain: z.number().min(0).max(1).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = postTestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Payload post-test tidak valid" }, { status: 400 });
    }

    await connectDB();

    const { nis, skorPosttest, learningGain } = parsed.data;

    await StudentProgress.findOneAndUpdate(
      { nis },
      {
        $set: {
          postTestScore: skorPosttest,
          learningGain,
          stage: "post-test",
          status: "awaiting-lkpd",
          materialsPassed: true,
          virtualLabCompleted: true,
        },
      },
      { upsert: true, setDefaultsOnInsert: true }
    );

    return NextResponse.json({ message: "Hasil post-test tersimpan" }, { status: 200 });
  } catch (error) {
    console.error("Error save post-test:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
