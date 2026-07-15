import { NextResponse } from "next/server";
import { z } from "zod";
import { Types } from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

const updateSchema = z.object({
  status: z.enum(["active", "suspended"]),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
    }

    if (!Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: "ID user tidak valid" }, { status: 400 });
    }

    const parsed = updateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload tidak valid" }, { status: 400 });
    }

    await connectDB();

    const updated = await User.findOneAndUpdate(
      { _id: params.id, role: "teacher" },
      { $set: { status: parsed.data.status } },
      { new: true }
    )
      .select("name email role status")
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "Akun guru tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ message: "Status guru diperbarui", user: updated }, { status: 200 });
  } catch (error) {
    console.error("Error updating teacher status:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
