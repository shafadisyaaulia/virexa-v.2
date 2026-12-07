import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import mongoose from "mongoose";
import User from "@/models/User";
import StudentProgress from "@/models/StudentProgress";
import TestResult from "@/models/TestResult";
import LabActivity from "@/models/LabActivity";
import LKPD from "@/models/LKPD";

export async function GET() {
  const startTime = Date.now();
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Akses terbatas Super Admin" }, { status: 403 });
    }

    await connectDB();

    const dbState = mongoose.connection.readyState;
    const dbStatusMap: Record<number, string> = {
      0: "Disconnected",
      1: "Connected",
      2: "Connecting",
      3: "Disconnecting",
    };

    const [userCount, studentCount, testCount, labCount, lkpdCount] = await Promise.all([
      User.countDocuments(),
      StudentProgress.countDocuments(),
      TestResult.countDocuments(),
      LabActivity.countDocuments(),
      LKPD.countDocuments(),
    ]);

    const mem = process.memoryUsage();
    const responseTimeMs = Date.now() - startTime;

    return NextResponse.json(
      {
        status: dbState === 1 ? "HEALTHY" : "DEGRADED",
        timestamp: new Date().toISOString(),
        responseTimeMs,
        database: {
          status: dbStatusMap[dbState] || "Unknown",
          readyState: dbState,
          collections: {
            users: userCount,
            students: studentCount,
            tests: testCount,
            labActivities: labCount,
            lkpd: lkpdCount,
          },
        },
        server: {
          uptimeSeconds: Math.floor(process.uptime()),
          nodeVersion: process.version,
          memoryUsage: {
            rssMB: Math.round(mem.rss / 1024 / 1024),
            heapTotalMB: Math.round(mem.heapTotal / 1024 / 1024),
            heapUsedMB: Math.round(mem.heapUsed / 1024 / 1024),
          },
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        status: "UNHEALTHY",
        error: error.message || "Gagal memeriksa kesehatan sistem",
        responseTimeMs: Date.now() - startTime,
      },
      { status: 500 }
    );
  }
}

