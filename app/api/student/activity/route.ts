import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import LabActivity from "@/models/LabActivity";
import StudentProgress from "@/models/StudentProgress";

// In-memory / serverless cache fallback jika MongoDB belum dikonfigurasi
const memoryStore: Map<string, any> = new Map();

export async function POST(req: Request) {
  try {
    const payload = await req.json();

    if (!payload.sessionId || (!payload.participantId && !payload.nis)) {
      return NextResponse.json(
        { error: "Payload harus memiliki sessionId dan nis/participantId" },
        { status: 400 }
      );
    }

    // Pastikan nis & participantId selalu terisi konsisten
    const resolvedNis = String(payload.nis || payload.participantId);
    payload.nis = resolvedNis;
    payload.participantId = String(payload.participantId || resolvedNis);

    // Hitung durationSeconds jika endTime ada
    if (payload.startTime && payload.endTime) {
      const start = new Date(payload.startTime).getTime();
      const end = new Date(payload.endTime).getTime();
      payload.durationSeconds = Math.max(0, Math.round((end - start) / 1000));
    }

    // 1. Simpan ke in-memory store terlebih dahulu sebagai fallback instan
    memoryStore.set(payload.sessionId, {
      ...payload,
      updatedAt: new Date(),
    });

    // 2. Upayakan penyimpanan ke MongoDB Atlas jika koneksi tersedia
    let mongoSaved = false;
    try {
      const mongoUri = process.env.MONGODB_URI;
      if (mongoUri && !mongoUri.includes("<user>")) {
        await connectDB();
        await LabActivity.findOneAndUpdate(
          { sessionId: payload.sessionId },
          { $set: payload },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        if (payload.nis && !String(payload.nis).startsWith("P-")) {
          await StudentProgress.findOneAndUpdate(
            { nis: payload.nis },
            {
              $set: {
                virtualLabCompleted: true,
              },
            }
          ).catch(() => {});
        }
        mongoSaved = true;
      }
    } catch (dbErr) {
      console.warn("MongoDB sync warning (menggunakan server fallback):", dbErr);
    }

    return NextResponse.json(
      {
        message: "Data aktivitas praktikum berhasil disimpan",
        sessionId: payload.sessionId,
        storage: mongoSaved ? "mongodb" : "server_memory",
        savedAt: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error saving lab activity:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan data aktivitas praktikum", details: error.message },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const participantId = searchParams.get("participantId");
    const format = searchParams.get("format"); // "json" | "csv"

    let activities: any[] = [];

    // Coba ambil dari MongoDB jika terhubung
    try {
      const mongoUri = process.env.MONGODB_URI;
      if (mongoUri && !mongoUri.includes("<user>")) {
        await connectDB();
        const query = participantId ? { participantId } : {};
        activities = await LabActivity.find(query).sort({ updatedAt: -1 }).lean();
      }
    } catch (e) {
      console.warn("MongoDB read fallback:", e);
    }

    // Gabungkan dengan memoryStore jika MongoDB kosong
    if (!activities.length && memoryStore.size > 0) {
      activities = Array.from(memoryStore.values());
      if (participantId) {
        activities = activities.filter((a) => a.participantId === participantId);
      }
    }

    // Jika user meminta format CSV
    if (format === "csv") {
      const headers = [
        "Participant_ID",
        "Session_ID",
        "Waktu_Mulai",
        "Waktu_Selesai",
        "Durasi_Detik",
        "Mode_Interaksi",
        "Jumlah_Reagen",
        "Daftar_Reagen",
        "Nilai_pH",
        "Lakmus_Merah",
        "Lakmus_Biru",
        "Tebakan_Merah",
        "Tebakan_Biru",
        "Kesehatan_Gigi",
        "Kesehatan_Lambung",
        "Kesehatan_Ginjal",
        "Status",
      ];

      const rows = activities.map((a) => [
        `"${a.participantId || ""}"`,
        `"${a.sessionId || ""}"`,
        `"${a.startTime ? new Date(a.startTime).toISOString() : ""}"`,
        `"${a.endTime ? new Date(a.endTime).toISOString() : ""}"`,
        a.durationSeconds ?? 0,
        `"${a.interactionMode || "gesture"}"`,
        a.totalReagen ?? (a.reagentSequence?.length || 0),
        `"${(a.reagentSequence || []).map((r: any) => r.reagen).join("; ")}"`,
        a.simulatedPH?.toFixed(2) ?? "7.00",
        `"${a.litmusTest?.warnaMerahAkhir || ""}"`,
        `"${a.litmusTest?.warnaBiruAkhir || ""}"`,
        `"${a.litmusTest?.tebakanSiswaMerah || ""}"`,
        `"${a.litmusTest?.tebakanSiswaBiru || ""}"`,
        a.organResponses?.gigiHealth ?? 100,
        a.organResponses?.lambungHealth ?? 100,
        a.organResponses?.ginjalHealth ?? 100,
        `"${a.status || "in-progress"}"`,
      ]);

      const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

      return new Response(csvContent, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="virexa_lab_activity_${Date.now()}.csv"`,
        },
      });
    }

    return NextResponse.json({ activities, total: activities.length }, { status: 200 });
  } catch (error: any) {
    console.error("Error reading lab activities:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data aktivitas praktikum", details: error.message },
      { status: 500 }
    );
  }
}

