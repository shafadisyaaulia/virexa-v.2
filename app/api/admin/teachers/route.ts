import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { Types } from "mongoose";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export const dynamic = "force-dynamic";

const createTeacherSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  school: z.string().optional(),
  status: z.enum(["active", "pending", "suspended"]).default("active"),
});

const patchTeacherSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  school: z.string().optional(),
  status: z.enum(["active", "pending", "suspended"]).optional(),
  password: z.string().min(6).optional(),
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Akses ditolak. Khusus Super Admin." }, { status: 403 });
    }

    const parsed = createTeacherSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Data akun guru tidak valid (password min. 6 karakter)." }, { status: 400 });
    }

    await connectDB();
    const emailLower = parsed.data.email.trim().toLowerCase();
    const exists = await User.findOne({ email: emailLower }).lean();
    if (exists) {
      return NextResponse.json({ error: "Email tersebut sudah terdaftar." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const created = await User.create({
      name: parsed.data.name.trim(),
      email: emailLower,
      password: passwordHash,
      role: "teacher",
      status: parsed.data.status,
      school: parsed.data.school?.trim() || "SMP Negeri 8 Banda Aceh",
    });

    return NextResponse.json(
      {
        message: `Akun guru ${created.name} berhasil ditambahkan.`,
        teacher: {
          _id: created._id,
          name: created.name,
          email: created.email,
          school: created.school,
          status: created.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin POST teacher error:", error);
    return NextResponse.json({ error: "Gagal menambahkan akun guru." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Akses ditolak. Khusus Super Admin." }, { status: 403 });
    }

    const parsed = patchTeacherSchema.safeParse(await req.json());
    if (!parsed.success || !Types.ObjectId.isValid(parsed.data.id)) {
      return NextResponse.json({ error: "Data pembaruan guru tidak valid." }, { status: 400 });
    }

    await connectDB();
    const updateData: Record<string, any> = {};
    if (parsed.data.name !== undefined) updateData.name = parsed.data.name.trim();
    if (parsed.data.email !== undefined) updateData.email = parsed.data.email.trim().toLowerCase();
    if (parsed.data.school !== undefined) updateData.school = parsed.data.school.trim();
    if (parsed.data.status !== undefined) updateData.status = parsed.data.status;
    if (parsed.data.password) {
      updateData.password = await bcrypt.hash(parsed.data.password, 10);
    }

    const updated = await User.findOneAndUpdate(
      { _id: parsed.data.id, role: "teacher" },
      { $set: updateData },
      { new: true }
    )
      .select("-password")
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "Akun guru tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ message: "Akun guru berhasil diperbarui.", teacher: updated });
  } catch (error) {
    console.error("Admin PATCH teacher error:", error);
    return NextResponse.json({ error: "Gagal memperbarui akun guru." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Akses ditolak. Khusus Super Admin." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id") || "";
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID guru tidak valid." }, { status: 400 });
    }

    await connectDB();
    const deleted: any = await User.findOneAndDelete({ _id: id, role: "teacher" }).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Akun guru tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ message: `Akun guru ${deleted.name} berhasil dihapus.` });
  } catch (error) {
    console.error("Admin DELETE teacher error:", error);
    return NextResponse.json({ error: "Gagal menghapus akun guru." }, { status: 500 });
  }
}
