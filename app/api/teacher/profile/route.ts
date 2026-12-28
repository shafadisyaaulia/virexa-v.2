import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Classroom from "@/models/Classroom";

export const dynamic = "force-dynamic";

const profileSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(120),
  school: z.string().min(2, "Nama sekolah minimal 2 karakter").max(160).optional(),
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    await connectDB();
    const emailLower = session.user.email.toLowerCase();
    const user: any = await User.findOne({ email: emailLower })
      .select("name email school role status")
      .lean();

    if (!user) {
      return NextResponse.json({
        profile: {
          name: session.user.name || "Guru IPA",
          email: emailLower,
          school: "SMP Negeri 8 Banda Aceh",
          role: (session.user as any).role || "teacher",
        },
      });
    }

    return NextResponse.json({ profile: user });
  } catch (err) {
    console.error("GET teacher profile error:", err);
    return NextResponse.json({ error: "Gagal memuat profil guru." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email || !["teacher", "admin"].includes(session.user.role)) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const parsed = profileSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data profil tidak valid." },
        { status: 400 }
      );
    }

    await connectDB();
    const emailLower = session.user.email.toLowerCase();
    const newName = parsed.data.name.trim();
    const newSchool = parsed.data.school?.trim();

    const updateUser: Record<string, any> = { name: newName };
    if (newSchool) updateUser.school = newSchool;

    const updatedUser: any = await User.findOneAndUpdate(
      { email: emailLower },
      { $set: updateUser },
      { new: true }
    )
      .select("name email school role status")
      .lean();

    // Sinkronkan nama & sekolah guru ke SEMUA kelas miliknya agar tanda tangan PDF,
    // halaman masuk siswa, Dashboard Guru & Super Admin langsung ikut berubah
    const updateClassroom: Record<string, any> = { teacherName: newName };
    if (newSchool) updateClassroom.school = newSchool;

    const classSync = await Classroom.updateMany(
      { teacherEmail: { $regex: new RegExp(`^${emailLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") } },
      { $set: updateClassroom }
    );

    return NextResponse.json({
      message: `Profil diperbarui menjadi "${newName}". ${classSync.modifiedCount} kelas ikut disinkronkan.`,
      profile: updatedUser || { name: newName, email: emailLower, school: newSchool || "SMP Negeri 8 Banda Aceh" },
      syncedClasses: classSync.modifiedCount,
    });
  } catch (err) {
    console.error("PATCH teacher profile error:", err);
    return NextResponse.json({ error: "Gagal menyimpan profil guru." }, { status: 500 });
  }
}
