import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import StudentProgress from "@/models/StudentProgress";

const lkpdSchema = z.object({
  lkpdScore: z.number().min(0).max(100),
});

export async function PATCH(req: Request, { params }: { params: { nis: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !["teacher", "admin"].includes(session.user.role)) {
      return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
    }

    const parsedBody = lkpdSchema.safeParse(await req.json());
    if (!parsedBody.success) {
      return NextResponse.json({ error: "Nilai LKPD tidak valid" }, { status: 400 });
    }

    await connectDB();

    const updated = await StudentProgress.findOneAndUpdate(
      { nis: params.nis },
      {
        $set: {
          lkpdScore: parsedBody.data.lkpdScore,
          status: "completed",
        },
      },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Data siswa tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ message: "Nilai LKPD berhasil disimpan", student: updated }, { status: 200 });
  } catch (error) {
    console.error("Error updating LKPD:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
