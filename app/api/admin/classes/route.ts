import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { Types } from "mongoose";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Classroom from "@/models/Classroom";

export const dynamic = "force-dynamic";

const createClassSchema = z.object({
  name: z.string().min(1),
  school: z.string().min(1).default("SMP Negeri 8 Banda Aceh"),
  academicYear: z.string().min(4).default("2026/2027"),
  classCode: z.string().optional(),
  teacherName: z.string().optional(),
  teacherEmail: z.string().optional(),
});

const patchClassSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).optional(),
  school: z.string().min(1).optional(),
  academicYear: z.string().min(4).optional(),
  classCode: z.string().min(3).optional(),
  teacherName: z.string().optional(),
  teacherEmail: z.string().optional(),
  isActive: z.boolean().optional(),
});

function makeClassCode(name: string, year: string) {
  const cleanName = name.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6) || "CLS";
  const shortYear = year.slice(-2) || "27";
  const rand = Math.random().toString(36).substring(2, 4).toUpperCase();
  return `IPA-${cleanName}-${shortYear}${rand}`;
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Akses ditolak. Khusus Super Admin." }, { status: 403 });
    }

    const parsed = createClassSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Data kelas baru tidak valid." }, { status: 400 });
    }

    await connectDB();
    const code = (parsed.data.classCode?.trim().toUpperCase() || makeClassCode(parsed.data.name, parsed.data.academicYear));
    const exists = await Classroom.findOne({ classCode: code }).lean();
    if (exists) {
      return NextResponse.json({ error: `Kode kelas ${code} sudah digunakan.` }, { status: 409 });
    }

    const created = await Classroom.create({
      classCode: code,
      name: parsed.data.name.trim(),
      school: parsed.data.school.trim(),
      academicYear: parsed.data.academicYear.trim(),
      teacherName: parsed.data.teacherName?.trim() || "Guru IPA",
      teacherEmail: parsed.data.teacherEmail?.trim().toLowerCase() || session.user.email || "",
      isActive: true,
    });

    return NextResponse.json({ message: `Kelas ${created.name} (${created.classCode}) berhasil dibuat.`, classroom: created }, { status: 201 });
  } catch (error) {
    console.error("Admin POST class error:", error);
    return NextResponse.json({ error: "Gagal membuat kelas baru." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Akses ditolak. Khusus Super Admin." }, { status: 403 });
    }

    const parsed = patchClassSchema.safeParse(await req.json());
    if (!parsed.success || !Types.ObjectId.isValid(parsed.data.id)) {
      return NextResponse.json({ error: "Data pembaruan kelas tidak valid." }, { status: 400 });
    }

    await connectDB();
    const updateData: Record<string, any> = {};
    if (parsed.data.name !== undefined) updateData.name = parsed.data.name.trim();
    if (parsed.data.school !== undefined) updateData.school = parsed.data.school.trim();
    if (parsed.data.academicYear !== undefined) updateData.academicYear = parsed.data.academicYear.trim();
    if (parsed.data.classCode !== undefined) updateData.classCode = parsed.data.classCode.trim().toUpperCase();
    if (parsed.data.teacherName !== undefined) updateData.teacherName = parsed.data.teacherName.trim();
    if (parsed.data.teacherEmail !== undefined) updateData.teacherEmail = parsed.data.teacherEmail.trim().toLowerCase();
    if (parsed.data.isActive !== undefined) updateData.isActive = parsed.data.isActive;

    const updated = await Classroom.findByIdAndUpdate(
      parsed.data.id,
      { $set: updateData },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Kelas tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ message: "Data kelas berhasil diperbarui.", classroom: updated });
  } catch (error) {
    console.error("Admin PATCH class error:", error);
    return NextResponse.json({ error: "Gagal memperbarui kelas." }, { status: 500 });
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
      return NextResponse.json({ error: "ID kelas tidak valid." }, { status: 400 });
    }

    await connectDB();
    const deleted: any = await Classroom.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Kelas tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ message: `Kelas ${deleted.name} (${deleted.classCode}) berhasil dihapus.` });
  } catch (error) {
    console.error("Admin DELETE class error:", error);
    return NextResponse.json({ error: "Gagal menghapus kelas." }, { status: 500 });
  }
}
