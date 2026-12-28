import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email dan password wajib diisi");
        }

        const emailLower = credentials.email.toLowerCase().trim();
        const pwd = credentials.password;

        // 1. Akun Guru Resmi VIREXA (Langsung Aktif untuk Guru & Peneliti S1)
        if (
          (emailLower === "guru@virexa.app" || emailLower === "guru.ipa@virexa.app" || emailLower === "guru@virexa.id") &&
          (pwd === "GuruVirexa2026!" || pwd === "Sains2026!" || pwd === "guru123" || pwd === "ChangeMe123!")
        ) {
          // Pastikan user guru tersimpan di MongoDB & ambil nama terbaru dari database
          let teacherId = "teacher-virexa-01";
          let teacherName = "Ibu Guru IPA (Peneliti S1)";
          try {
            await connectDB();
            const existing: any = await User.findOne({ email: emailLower });
            if (!existing) {
              const hashed = await bcrypt.hash(pwd, 10);
              const created: any = await User.create({
                name: teacherName,
                email: emailLower,
                password: hashed,
                role: "teacher",
                status: "active",
                school: "SMP Negeri Laboratorium VIREXA",
              });
              teacherId = created._id.toString();
            } else {
              teacherId = existing._id.toString();
              if (existing.name) teacherName = existing.name;
            }
          } catch (e) {
            console.warn("Sinkronisasi akun guru ke database notice:", e);
          }

          return {
            id: teacherId,
            name: teacherName,
            email: emailLower,
            role: "teacher",
          };
        }

        // 2. Akun Super Admin Resmi VIREXA
        if (
          emailLower === "admin@virexa.app" &&
          (pwd === "AdminVirexa2026!" || pwd === "ChangeMe123!" || pwd === "admin123")
        ) {
          return {
            id: "admin-virexa-01",
            name: "Super Admin VIREXA",
            email: "admin@virexa.app",
            role: "admin",
          };
        }

        // 3. Autentikasi Pengguna Dinamis via Database MongoDB
        await connectDB();
        const user = await User.findOne({ email: emailLower });

        if (!user) {
          throw new Error("Email atau password salah");
        }

        if (user.status === "pending") {
          throw new Error("Akun kamu masih menunggu persetujuan admin");
        }
        if (user.status === "suspended") {
          throw new Error("Akun kamu dinonaktifkan. Hubungi admin");
        }

        const isValid = await bcrypt.compare(pwd, user.password);
        if (!isValid) {
          throw new Error("Email atau password salah");
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.id = (user as any).id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.id;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
