import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

export const dynamic = "force-dynamic";
import * as XLSX from "xlsx";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import StudentProgress from "@/models/StudentProgress";
import TestResult from "@/models/TestResult";
import LabActivity from "@/models/LabActivity";
import LKPD from "@/models/LKPD";
import GestureTestResult from "@/models/GestureTestResult";
import GestureSequence from "@/models/GestureSequence";
import UserResponseSurvey from "@/models/UserResponseSurvey";

const GESTURE_DEFS = [
  { key: "POINTING", label: "Jari Telunjuk (Index Pointing)", aliases: ["pointing", "index pointing", "index_pointing", "point"] },
  { key: "THUMB_UP", label: "Acung Jempol (Thumb Up)", aliases: ["thumb_up", "thumb up", "thumbs_up", "jempol"] },
  { key: "OPEN_PALM", label: "Telapak Terbuka (Open Palm)", aliases: ["open_palm", "open palm", "palm", "telapak"] },
  { key: "PEACE", label: "Dua Jari (Peace)", aliases: ["peace", "victory", "two fingers", "dua jari"] },
  { key: "FIST", label: "Kepalan Tangan (Fist)", aliases: ["fist", "kepalan", "kepal"] },
];

function safeCell(val: unknown): string | number {
  if (val === null || val === undefined) return "-";
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  const s = String(val);
  // Cegah formula injection di Excel
  if (/^[=+\-@]/.test(s)) return `'${s}`;
  return s;
}

function autoWidthSheet(rows: Record<string, unknown>[]): XLSX.WorkSheet {
  const ws = XLSX.utils.json_to_sheet(rows);
  if (rows.length > 0) {
    const keys = Object.keys(rows[0]);
    ws["!cols"] = keys.map((k) => {
      const maxLen = Math.max(
        k.length,
        ...rows.slice(0, 100).map((r) => String(r[k] ?? "").length)
      );
      return { wch: Math.min(48, Math.max(12, maxLen + 3)) };
    });
  }
  return ws;
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !["teacher", "admin"].includes(session.user.role)) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const kelasParam = String(searchParams.get("kelas") || "").trim();
    const tahunParam = String(searchParams.get("tahun") || "").trim();

    const studentFilter: Record<string, any> = {};
    if (kelasParam && kelasParam !== "ALL" && kelasParam !== "Semua") {
      studentFilter.kelas = kelasParam;
    }
    if (tahunParam && tahunParam !== "ALL" && tahunParam !== "Semua") {
      studentFilter.academicYear = tahunParam;
    }

    const students = await StudentProgress.find(studentFilter).sort({ kelas: 1, nama: 1 }).lean();
    const nisList = students.map((s: any) => s.nis);

    const [tests, labActivities, lkpds, surveys, gestureTests, gestureSequences] = await Promise.all([
      nisList.length ? TestResult.find({ nis: { $in: nisList } }).sort({ createdAt: 1 }).lean() : [],
      nisList.length ? LabActivity.find({ participantId: { $in: nisList } }).sort({ createdAt: 1 }).lean() : LabActivity.find({}).sort({ createdAt: 1 }).lean(),
      nisList.length ? LKPD.find({ nis: { $in: nisList } }).sort({ createdAt: 1 }).lean() : [],
      nisList.length ? UserResponseSurvey.find({ nis: { $in: nisList } }).sort({ createdAt: 1 }).lean() : UserResponseSurvey.find({}).sort({ createdAt: 1 }).lean(),
      GestureTestResult.find({}).lean(),
      GestureSequence.find({}).select("label fps frameCount nis createdAt").lean(),
    ]);

    const studentMap = new Map<string, any>();
    students.forEach((s: any) => studentMap.set(String(s.nis), s));

    const susByNis = new Map<string, number>();
    surveys.forEach((s: any) => {
      if (s.nis && typeof s.susScore === "number") susByNis.set(String(s.nis), s.susScore);
    });

    const now = new Date();
    const dateSlug = now.toISOString().split("T")[0];
    const tanggalUnduh = now.toLocaleString("id-ID", {
      dateStyle: "full",
      timeStyle: "short",
    });
    const labelKelas = kelasParam && kelasParam !== "ALL" && kelasParam !== "Semua" ? kelasParam : "Semua Kelas";
    const labelTahun = tahunParam && tahunParam !== "ALL" && tahunParam !== "Semua" ? tahunParam : "Semua Tahun Ajaran";

    // ===== SHEET 2: REKAP SISWA & N-GAIN =====
    const preNums: number[] = [];
    const postNums: number[] = [];
    const gainNums: number[] = [];
    const lkpdNums: number[] = [];

    const rekapRows = students.map((s: any, idx: number) => {
      const pre = typeof s.preTestScore === "number" ? s.preTestScore : null;
      const post = typeof s.postTestScore === "number" ? s.postTestScore : null;
      const selisih = pre !== null && post !== null ? Number((post - pre).toFixed(1)) : null;
      let gain: number | null =
        typeof s.nGain === "number"
          ? s.nGain
          : typeof s.learningGain === "number"
          ? s.learningGain
          : null;
      if (gain === null && pre !== null && post !== null && pre < 100) {
        gain = Number(((post - pre) / (100 - pre)).toFixed(2));
      }
      const kategori =
        gain === null ? "-" : gain >= 0.7 ? "Tinggi" : gain >= 0.3 ? "Sedang" : "Rendah";

      if (pre !== null) preNums.push(pre);
      if (post !== null) postNums.push(post);
      if (gain !== null) gainNums.push(gain);
      if (typeof s.lkpdScore === "number") lkpdNums.push(s.lkpdScore);

      return {
        No: idx + 1,
        NIS: safeCell(s.nis),
        "Nama Siswa": safeCell(s.nama || s.name),
        Kelas: safeCell(s.kelas),
        "Kode Kelas": safeCell(s.classCode),
        "Tahun Ajaran": safeCell(s.academicYear || "2026/2027"),
        Sekolah: safeCell(s.sekolah),
        "Nilai Pre-Test": pre ?? "-",
        "Nilai Post-Test": post ?? "-",
        "Selisih Nilai": selisih ?? "-",
        "Skor N-Gain": gain ?? "-",
        "Kategori N-Gain": kategori,
        "Nilai LKPD": typeof s.lkpdScore === "number" ? s.lkpdScore : "-",
        "Skor SUS": susByNis.get(String(s.nis)) ?? "-",
        "Status Belajar": safeCell(s.status),
      };
    });

    const avgOf = (arr: number[]) =>
      arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : 0;

    rekapRows.push({
      No: 0,
      NIS: "RINGKASAN",
      "Nama Siswa": "RATA-RATA KESELURUHAN",
      Kelas: labelKelas,
      "Kode Kelas": "-",
      "Tahun Ajaran": labelTahun,
      Sekolah: "-",
      "Nilai Pre-Test": avgOf(preNums),
      "Nilai Post-Test": avgOf(postNums),
      "Selisih Nilai": Number((avgOf(postNums) - avgOf(preNums)).toFixed(2)),
      "Skor N-Gain": avgOf(gainNums),
      "Kategori N-Gain":
        avgOf(gainNums) >= 0.7 ? "Tinggi" : avgOf(gainNums) >= 0.3 ? "Sedang" : "Rendah",
      "Nilai LKPD": avgOf(lkpdNums),
      "Skor SUS": avgOf(Array.from(susByNis.values())),
      "Status Belajar": `${students.filter((s: any) => s.status === "completed").length}/${students.length} Selesai`,
    });

    // ===== SHEET 1: INFO & RINGKASAN PENELITIAN =====
    const infoRows = [
      { Parameter: "Judul Ekspor", Nilai: "Laporan Master Data Penelitian VIREXA" },
      { Parameter: "Tanggal & Waktu Unduh", Nilai: tanggalUnduh },
      { Parameter: "Nama Kelas", Nilai: labelKelas },
      { Parameter: "Tahun Ajaran", Nilai: labelTahun },
      { Parameter: "Diunduh Oleh", Nilai: `${session.user.name || session.user.email} (${session.user.role})` },
      { Parameter: "Total Siswa", Nilai: students.length },
      { Parameter: "Rata-rata Pre-Test", Nilai: avgOf(preNums) },
      { Parameter: "Rata-rata Post-Test", Nilai: avgOf(postNums) },
      { Parameter: "Rata-rata N-Gain (Hake)", Nilai: avgOf(gainNums) },
      { Parameter: "Rata-rata Nilai LKPD", Nilai: avgOf(lkpdNums) },
      { Parameter: "Rata-rata Skor SUS", Nilai: avgOf(Array.from(susByNis.values())) },
      { Parameter: "Total Rekaman Sekuens S2", Nilai: gestureSequences.length },
    ];

    // ===== SHEET 3: PRE-TEST & POST-TEST =====
    const testRows = (tests.length ? tests : []).map((t: any, idx: number) => {
      const st = studentMap.get(String(t.nis));
      return {
        No: idx + 1,
        NIS: safeCell(t.nis),
        "Nama Siswa": safeCell(st?.nama || t.studentName),
        Kelas: safeCell(st?.kelas || "-"),
        "Jenis Tes": safeCell(t.testType),
        "Jawaban Benar": t.correctAnswers ?? "-",
        "Total Soal": t.totalQuestions ?? "-",
        Skor: t.score ?? "-",
        "Waktu Kirim": t.submittedAt ? new Date(t.submittedAt).toLocaleString("id-ID") : "-",
      };
    });

    // ===== SHEET 4: AKTIVITAS LAB & ORGAN 3D =====
    const labRows = labActivities.map((a: any, idx: number) => {
      const st = studentMap.get(String(a.participantId || a.nis));
      const ph = Number(a.simulatedPH ?? a.phResult ?? 7.0);
      const bahan = Array.isArray(a.reagentSequence)
        ? a.reagentSequence.map((r: any) => r.reagen || r).join(" + ")
        : "-";
      return {
        No: idx + 1,
        "NIS / ID": safeCell(a.participantId || a.nis),
        "Nama Siswa": safeCell(st?.nama || "-"),
        Kelas: safeCell(st?.kelas || "-"),
        "Bahan Dicampur": safeCell(bahan),
        "Jumlah Bahan": a.totalReagen ?? (Array.isArray(a.reagentSequence) ? a.reagentSequence.length : 0),
        "Nilai pH Campuran": Number(ph.toFixed(2)),
        "Sifat Larutan": ph < 6.5 ? "Asam" : ph > 7.5 ? "Basa" : "Netral",
        "Status Gigi": ph < 5.5 ? "Perlu Hati-hati (Erosi)" : "Aman",
        "Status Lambung": ph < 3.5 ? "Bisa Perih (Iritasi)" : "Aman",
        "Status Ginjal": ph < 3.0 ? "Kerja Ekstra" : "Aman",
        "Waktu Praktikum": a.createdAt ? new Date(a.createdAt).toLocaleString("id-ID") : "-",
      };
    });

    // ===== SHEET 5: LKPD & REFLEKSI =====
    const lkpdRows = lkpds.map((l: any, idx: number) => {
      const st = studentMap.get(String(l.nis));
      const reflText = Array.isArray(l.reflectionAnswers)
        ? l.reflectionAnswers.map((r: any) => r.answer || r.jawaban || String(r)).join(" | ")
        : "-";
      return {
        No: idx + 1,
        NIS: safeCell(l.nis),
        "Nama Siswa": safeCell(st?.nama || "-"),
        Kelas: safeCell(st?.kelas || "-"),
        "Jawaban Refleksi": safeCell(reflText),
        "Nilai LKPD Guru": typeof l.teacherScore === "number" ? l.teacherScore : "-",
        "Feedback Guru": safeCell(l.teacherFeedback),
        "Status Penilaian": safeCell(l.submissionStatus || "-"),
        "Waktu Kirim": l.submittedAt ? new Date(l.submittedAt).toLocaleString("id-ID") : "-",
      };
    });

    // ===== SHEET 6: AKURASI 5 GESTUR (TABEL 4.3, 4.5, 4.6) =====
    const gestureRows = GESTURE_DEFS.map((gDef) => {
      const matchedTests = gestureTests.filter((row: any) => {
        const name = String(row.gestureName || row.expectedGesture || "").toLowerCase();
        return gDef.aliases.some((a) => name.includes(a));
      });
      const matchedSeqs = gestureSequences.filter((seq: any) => {
        const lbl = String(seq.label || "").toLowerCase();
        return gDef.aliases.some((a) => lbl.includes(a));
      });
      const useTests = matchedTests.length > 0;
      const total = useTests ? matchedTests.length : matchedSeqs.length;
      const correct = useTests
        ? matchedTests.filter((r: any) => String(r.detectionStatus || "").toUpperCase() === "CORRECT").length
        : matchedSeqs.length;
      const wrong = useTests
        ? matchedTests.filter((r: any) => String(r.detectionStatus || "").toUpperCase() === "INCORRECT").length
        : 0;
      const undetected = useTests
        ? matchedTests.filter((r: any) => String(r.detectionStatus || "").toUpperCase() === "NOT_DETECTED").length
        : 0;
      const accuracy = total > 0 ? Number(((correct / total) * 100).toFixed(1)) : 0;
      const fpsList = useTests
        ? matchedTests.map((r: any) => Number(r.fps ?? 16)).filter((v: number) => v > 0)
        : matchedSeqs.map((s: any) => Number(s.fps ?? 16)).filter((v: number) => v > 0);
      const avgFps = avgOf(fpsList);
      const avgLat = avgFps > 0 ? Number((1000 / avgFps).toFixed(1)) : 0;

      return {
        "Gerakan Tangan": gDef.label,
        "Total Uji": total,
        Benar: correct,
        Salah: wrong,
        "Tidak Terdeteksi": undetected,
        "Akurasi (%)": accuracy,
        "Rata-rata FPS": avgFps,
        "Latency (ms)": avgLat,
      };
    });

    // ===== SHEET 7: ANGKET SUS Q1-Q10 =====
    const susRows = surveys.map((s: any, idx: number) => {
      const st = studentMap.get(String(s.nis));
      const ans = Array.isArray(s.answers) ? s.answers : [];
      return {
        No: idx + 1,
        NIS: safeCell(s.nis),
        "Nama Siswa": safeCell(st?.nama || "-"),
        Kelas: safeCell(st?.kelas || "-"),
        Q1: ans[0] ?? "-",
        Q2: ans[1] ?? "-",
        Q3: ans[2] ?? "-",
        Q4: ans[3] ?? "-",
        Q5: ans[4] ?? "-",
        Q6: ans[5] ?? "-",
        Q7: ans[6] ?? "-",
        Q8: ans[7] ?? "-",
        Q9: ans[8] ?? "-",
        Q10: ans[9] ?? "-",
        "Skor SUS": s.susScore ?? "-",
        "Waktu Isi": s.createdAt ? new Date(s.createdAt).toLocaleString("id-ID") : "-",
      };
    });

    // Bangun Workbook Excel Multi-Sheet (.xlsx)
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, autoWidthSheet(infoRows), "1_Info_Ringkasan");
    XLSX.utils.book_append_sheet(wb, autoWidthSheet(rekapRows), "2_Rekap_Siswa_NGain");
    XLSX.utils.book_append_sheet(
      wb,
      autoWidthSheet(testRows.length ? testRows : [{ Info: "Belum ada data Pre/Post-Test" }]),
      "3_Pre_dan_Post_Test"
    );
    XLSX.utils.book_append_sheet(
      wb,
      autoWidthSheet(labRows.length ? labRows : [{ Info: "Belum ada data Aktivitas Lab" }]),
      "4_Aktivitas_Lab_Organ"
    );
    XLSX.utils.book_append_sheet(
      wb,
      autoWidthSheet(lkpdRows.length ? lkpdRows : [{ Info: "Belum ada data LKPD" }]),
      "5_LKPD_Refleksi"
    );
    XLSX.utils.book_append_sheet(wb, autoWidthSheet(gestureRows), "6_Akurasi_5_Gestur");
    XLSX.utils.book_append_sheet(
      wb,
      autoWidthSheet(susRows.length ? susRows : [{ Info: "Belum ada data Angket SUS" }]),
      "7_Angket_SUS_Q1_Q10"
    );

    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
    const safeKelasSlug = labelKelas.replace(/[^a-zA-Z0-9_-]/g, "_");
    const filename = `VIREXA_Hasil_Penelitian_${safeKelasSlug}_${dateSlug}.xlsx`;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    console.error("Export Excel error:", error);
    return NextResponse.json(
      { error: error?.message || "Gagal membuat file Excel penelitian." },
      { status: 500 }
    );
  }
}
