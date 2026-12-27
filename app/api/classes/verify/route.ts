import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Classroom from "@/models/Classroom";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const code = String(searchParams.get("code") || "").trim().toUpperCase();
    if (!code || code.length < 3) {
      return NextResponse.json({ found: false }, { status: 200 });
    }

    await connectDB();
    const cls = (await Classroom.findOne({ classCode: code, isActive: true }).lean()) as any;
    if (!cls) {
      return NextResponse.json({ found: false }, { status: 200 });
    }

    return NextResponse.json(
      {
        found: true,
        classroom: {
          classCode: cls.classCode,
          name: cls.name,
          school: cls.school,
          academicYear: cls.academicYear,
          teacherName: cls.teacherName || "Guru Mata Pelajaran IPA",
        },
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ found: false }, { status: 200 });
  }
}
