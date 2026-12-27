import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

// Hanya Guru IPA yang dapat mendaftar akun email. Super Admin tidak dapat mendaftar publik.
const registerSchema = z.object({
  name: z.string().min(3, "Nama lengkap minimal 3 karakter"),
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  role: z.literal("teacher").default("teacher"),
  school: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Blokir ketat segala upaya pendaftaran Super Admin
    if (body?.role === "admin") {
      return NextResponse.json(
        { error: "Pendaftaran akun Super Admin tidak diizinkan." },
        { status: 403 }
      );
    }

    const parsed = registerSchema.safeParse({
      ...body,
      role: "teacher",
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { name, email, password, school } = parsed.data;

    await connectDB();

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan gunakan email lain atau langsung login." },
        { status: 409 }
      );
    }

    const hashed = await bcrypt.hash(password, 10);

    // Akun Guru baru berstatus pending hingga disetujui oleh Super Admin
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashed,
      role: "teacher",
      status: "pending",
      school: school?.trim() || "SMP Negeri 8 Banda Aceh",
    });

    return NextResponse.json(
      {
        message:
          "Pendaftaran Guru IPA berhasil! Akun Anda menunggu persetujuan Super Admin sebelum dapat digunakan login.",
        userId: user._id,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan server saat mendaftarkan akun guru." },
      { status: 500 }
    );
  }
}
