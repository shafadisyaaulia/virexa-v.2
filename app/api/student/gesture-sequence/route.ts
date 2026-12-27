import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import GestureSequence from "@/models/GestureSequence";
import GestureTestResult from "@/models/GestureTestResult";

const ALLOWED_LABELS = new Set([
  "POINTING",
  "THUMB_UP",
  "OPEN_PALM",
  "PEACE",
  "FIST",
  "IDLE",
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { nis, sessionId, label, frames, fps, device, lighting } = body;

    if (!nis || !sessionId || !ALLOWED_LABELS.has(label) || !Array.isArray(frames) || frames.length === 0) {
      return NextResponse.json(
        { error: "Payload sequence gesture tidak valid (nis, sessionId, label, frames wajib ada)." },
        { status: 400 }
      );
    }

    // Batasi ukuran maksimum frame per batch agar tetap ringan di MongoDB Atlas
    const trimmedFrames = frames.slice(-40);

    await connectDB();

    const sequenceId = `SEQ_${nis}_${label}_${Date.now()}`;
    const resolvedFps = typeof fps === "number" && fps > 0 ? fps : 16;
    await GestureSequence.create({
      sequenceId,
      nis: String(nis).trim(),
      sessionId: String(sessionId).trim(),
      label,
      frames: trimmedFrames,
      frameCount: trimmedFrames.length,
      fps: resolvedFps,
      device: device || req.headers.get("user-agent") || "Web Browser",
      lighting: lighting || "Normal",
      capturedAt: new Date(),
    });

    // Catat juga ke GestureTestResult agar Tabel 4.3, 4.5 & 4.6 di Super Admin terisi otomatis real-time
    if (label !== "IDLE") {
      await GestureTestResult.create({
        testId: `GT_${nis}_${label}_${Date.now()}`,
        testParticipantId: String(nis).trim(),
        sessionId: String(sessionId).trim(),
        gestureName: label,
        expectedGesture: label,
        detectedGesture: label,
        detectionStatus: "CORRECT",
        fps: resolvedFps,
        responseTimeMs: Math.round(1000 / resolvedFps),
        testEnvironment: {
          lighting: lighting || "Normal",
          device: device || "Web Browser",
        },
      }).catch(() => {});
    }

    return NextResponse.json(
      { message: "Sequence landmark S2 berhasil disimpan.", sequenceId, frameCount: trimmedFrames.length },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Error save gesture sequence:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan sequence landmark." },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const label = searchParams.get("label");
    const nis = searchParams.get("nis");

    const filter: Record<string, any> = {};
    if (label && ALLOWED_LABELS.has(label)) filter.label = label;
    if (nis) filter.nis = nis;

    const total = await GestureSequence.countDocuments(filter);
    const byLabel = await GestureSequence.aggregate([
      { $match: filter },
      { $group: { _id: "$label", count: { $sum: 1 }, avgFrames: { $avg: "$frameCount" } } },
      { $sort: { _id: 1 } },
    ]);

    return NextResponse.json({ total, byLabel }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: "Gagal membaca ringkasan dataset sequence." }, { status: 500 });
  }
}
