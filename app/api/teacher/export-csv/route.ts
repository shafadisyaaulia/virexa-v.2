import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

export const dynamic = "force-dynamic";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import StudentProgress from "@/models/StudentProgress";
import TestResult from "@/models/TestResult";
import LabActivity from "@/models/LabActivity";
import LKPD from "@/models/LKPD";

/**
 * Sanitasi nilai string untuk mencegah CSV Injection (Formula Injection)
 * Serta memastikan RFC 4180 format yang aman untuk Microsoft Excel
 */
function sanitizeCSV(val: any): string {
  if (val === null || val === undefined) return "";
  let str = String(val).trim();

  // Escape formula injection jika diawali karakter executable Excel
  if (/^[=+\-@\t\r]/.test(str)) {
    str = "'" + str;
  }

  // Jika mengandung koma, kutip ganda, atau newline, bungkus dengan kutip ganda
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    str = `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

function toCSVString(headers: string[], rows: any[][]): string {
  // UTF-8 BOM agar Microsoft Excel Windows mengenali encoding tanpa error karakter
  const BOM = "\uFEFF";
  const headerLine = headers.map(sanitizeCSV).join(",");
  const rowLines = rows.map((r) => r.map(sanitizeCSV).join(",")).join("\r\n");
  return BOM + headerLine + "\r\n" + rowLines;
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const isProd = process.env.NODE_ENV === "production";
    
    // Izin download CSV untuk role teacher/admin atau saat pengujian lokal
    if (isProd && (!session?.user || !["teacher", "admin"].includes(session.user.role))) {
      return NextResponse.json({ error: "Akses ditolak. Silakan login sebagai guru." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const exportType = searchParams.get("type") || "rekap_seluruh_siswa";
    const kelasFilter = searchParams.get("kelas") || "";

    await connectDB();

    const dateStr = new Date().toISOString().split("T")[0];
    let filename = `VIREXA_${exportType}_${dateStr}.csv`;
    let headers: string[] = [];
    let rows: any[][] = [];

    const queryFilter: Record<string, any> = {};
    if (kelasFilter && kelasFilter !== "Semua") {
      queryFilter.kelas = kelasFilter;
    }

    if (exportType === "rekap_seluruh_siswa") {
      filename = `VIREXA_Rekap_Siswa_${dateStr}.csv`;
      headers = [
        "No",
        "NIS",
        "Nama Siswa",
        "Kelas",
        "Sekolah",
        "Tahap Belajar",
        "Nilai Pre-Test",
        "Nilai Post-Test",
        "Selisih Nilai",
        "N-Gain",
        "Kategori N-Gain",
        "Nilai LKPD",
        "Status Pembelajaran",
        "Terakhir Diperbarui",
      ];

      const students = await StudentProgress.find(queryFilter).sort({ nis: 1 }).lean();
      rows = students.map((s: any, idx: number) => {
        const pre = s.preTestScore ?? "";
        const post = s.postTestScore ?? "";
        const diff = typeof pre === "number" && typeof post === "number" ? post - pre : "";
        const gain = typeof s.learningGain === "number" ? s.learningGain : typeof s.nGain === "number" ? s.nGain : "";
        let kategoriGain = "-";
        if (typeof gain === "number") {
          if (gain >= 0.7) kategoriGain = "Tinggi";
          else if (gain >= 0.3) kategoriGain = "Sedang";
          else kategoriGain = "Rendah";
        }

        return [
          idx + 1,
          s.nis,
          s.nama,
          s.kelas || "-",
          s.sekolah || "-",
          s.stage,
          pre,
          post,
          diff,
          typeof gain === "number" ? gain.toFixed(2) : "-",
          kategoriGain,
          s.lkpdScore ?? "Belum Diisi",
          s.status === "completed" ? "Selesai Lengkap" : s.status === "awaiting-lkpd" ? "Menunggu Nilai LKPD" : "Sedang Berjalan",
          s.updatedAt ? new Date(s.updatedAt).toLocaleString("id-ID") : "-",
        ];
      });
    } else if (exportType === "hasil_pre_test") {
      filename = `VIREXA_Hasil_PreTest_${dateStr}.csv`;
      headers = [
        "No",
        "NIS",
        "Nama Siswa",
        "Kelas",
        "Skor Pre-Test",
        "Jumlah Benar",
        "Total Soal",
        "Persentase",
        "Waktu Pengiriman",
      ];

      const results = await TestResult.find({ testType: "pre-test" }).sort({ nis: 1 }).lean();
      const progressMap = new Map();
      const allProg = await StudentProgress.find(queryFilter).lean();
      allProg.forEach((p: any) => progressMap.set(p.nis, p));

      let counter = 1;
      for (const r of results) {
        const prog = progressMap.get(r.nis);
        if (queryFilter.kelas && prog?.kelas !== queryFilter.kelas) continue;

        rows.push([
          counter++,
          r.nis,
          prog?.nama || r.nis,
          prog?.kelas || "-",
          r.score,
          r.correctAnswers,
          r.totalQuestions,
          `${Math.round((r.score / 100) * 100)}%`,
          r.submittedAt ? new Date(r.submittedAt).toLocaleString("id-ID") : "-",
        ]);
      }
    } else if (exportType === "hasil_post_test") {
      filename = `VIREXA_Hasil_PostTest_${dateStr}.csv`;
      headers = [
        "No",
        "NIS",
        "Nama Siswa",
        "Kelas",
        "Skor Post-Test",
        "Jumlah Benar",
        "Total Soal",
        "Persentase",
        "Waktu Pengiriman",
      ];

      const results = await TestResult.find({ testType: "post-test" }).sort({ nis: 1 }).lean();
      const progressMap = new Map();
      const allProg = await StudentProgress.find(queryFilter).lean();
      allProg.forEach((p: any) => progressMap.set(p.nis, p));

      let counter = 1;
      for (const r of results) {
        const prog = progressMap.get(r.nis);
        if (queryFilter.kelas && prog?.kelas !== queryFilter.kelas) continue;

        rows.push([
          counter++,
          r.nis,
          prog?.nama || r.nis,
          prog?.kelas || "-",
          r.score,
          r.correctAnswers,
          r.totalQuestions,
          `${Math.round((r.score / 100) * 100)}%`,
          r.submittedAt ? new Date(r.submittedAt).toLocaleString("id-ID") : "-",
        ]);
      }
    } else if (exportType === "analisis_n_gain") {
      filename = `VIREXA_Analisis_NGain_${dateStr}.csv`;
      headers = [
        "No",
        "NIS",
        "Nama Siswa",
        "Kelas",
        "Skor Pre-Test",
        "Skor Post-Test",
        "Peningkatan Skor",
        "Nilai N-Gain",
        "Kategori Efektivitas Hake",
        "Status Belajar",
      ];

      const students = await StudentProgress.find(queryFilter).sort({ nis: 1 }).lean();
      rows = students.map((s: any, idx: number) => {
        const pre = s.preTestScore ?? 0;
        const post = s.postTestScore ?? 0;
        const diff = post - pre;
        const gain = typeof s.learningGain === "number" ? s.learningGain : typeof s.nGain === "number" ? s.nGain : 0;
        let kat = "Rendah (g < 0.30)";
        if (gain >= 0.7) kat = "Tinggi (g >= 0.70)";
        else if (gain >= 0.3) kat = "Sedang (0.30 <= g < 0.70)";

        return [
          idx + 1,
          s.nis,
          s.nama,
          s.kelas || "-",
          pre,
          post,
          diff,
          gain.toFixed(2),
          kat,
          s.status,
        ];
      });
    } else if (exportType === "hasil_lkpd") {
      filename = `VIREXA_Hasil_LKPD_${dateStr}.csv`;
      headers = [
        "No",
        "NIS",
        "Nama Kelompok / Siswa",
        "Kelas",
        "Session ID",
        "Status Pengumpulan",
        "Nilai Guru",
        "Catatan & Evaluasi Guru",
        "Waktu Pengumpulan",
      ];

      const lkpdList = await LKPD.find({}).sort({ submittedAt: -1 }).lean();
      const progressMap = new Map();
      const allProg = await StudentProgress.find(queryFilter).lean();
      allProg.forEach((p: any) => progressMap.set(p.nis, p));

      let counter = 1;
      for (const l of lkpdList) {
        const prog = progressMap.get(l.nis);
        if (queryFilter.kelas && l.kelas !== queryFilter.kelas && prog?.kelas !== queryFilter.kelas) continue;

        rows.push([
          counter++,
          l.nis,
          l.namaKelompok || prog?.nama || l.nis,
          l.kelas || prog?.kelas || "-",
          l.sessionId,
          l.submissionStatus,
          l.teacherScore ?? "Belum Dinilai",
          l.teacherFeedback || "-",
          l.submittedAt ? new Date(l.submittedAt).toLocaleString("id-ID") : "-",
        ]);
      }
    } else if (exportType === "aktivitas_virtual_lab") {
      filename = `VIREXA_Aktivitas_Lab_${dateStr}.csv`;
      headers = [
        "No",
        "Session ID",
        "Participant ID / NIS",
        "Mode Interaksi",
        "Total Reagen",
        "Reagen Terpilih",
        "Urutan Tuang",
        "pH Campuran",
        "Hasil Lakmus Merah",
        "Hasil Lakmus Biru",
        "Email Gigi (%)",
        "Dinding Lambung (%)",
        "Glomerulus Ginjal (%)",
        "Durasi (detik)",
        "Status Praktikum",
        "Waktu Selesai",
      ];

      const labs = await LabActivity.find({}).sort({ startTime: -1 }).lean();
      rows = labs.map((l: any, idx: number) => {
        const reagenList = (l.selectedReagents || []).map((r: any) => `${r.nama} (pH ${r.pH})`).join("; ");
        const seqList = (l.reagentSequence || []).map((s: any) => `${s.urutan}. ${s.reagen}`).join("; ");

        return [
          idx + 1,
          l.sessionId,
          l.nis || l.participantId,
          l.interactionMode,
          l.totalReagen,
          reagenList,
          seqList,
          l.simulatedPH ?? "-",
          l.litmusTest?.warnaMerahAkhir ?? "-",
          l.litmusTest?.warnaBiruAkhir ?? "-",
          l.organResponses?.gigiHealth ?? 100,
          l.organResponses?.lambungHealth ?? 100,
          l.organResponses?.ginjalHealth ?? 100,
          l.durationSeconds ?? 0,
          l.status,
          l.endTime ? new Date(l.endTime).toLocaleString("id-ID") : "-",
        ];
      });
    } else {
      // data_lengkap_penelitian (Master Dataset Lengkap)
      filename = `VIREXA_Data_Lengkap_Penelitian_${dateStr}.csv`;
      headers = [
        "No",
        "NIS",
        "Nama Siswa",
        "Kelas",
        "Sekolah",
        "PreTest_Skor",
        "PostTest_Skor",
        "Selisih_Skor",
        "N_Gain",
        "Kategori_Gain",
        "LKPD_Skor",
        "LKPD_Status",
        "Lab_TotalReagen",
        "Lab_pHCampuran",
        "Lab_GigiHealth",
        "Lab_LambungHealth",
        "Lab_GinjalHealth",
        "Status_Selesai",
        "Tanggal_Praktikum",
      ];

      const students = await StudentProgress.find(queryFilter).sort({ nis: 1 }).lean();
      const labMap = new Map();
      const lkpdMap = new Map();

      const allLabs = await LabActivity.find({}).sort({ startTime: -1 }).lean();
      allLabs.forEach((l: any) => {
        const key = l.nis || l.participantId;
        if (!labMap.has(key)) labMap.set(key, l);
      });

      const allLkpd = await LKPD.find({}).sort({ submittedAt: -1 }).lean();
      allLkpd.forEach((l: any) => {
        if (!lkpdMap.has(l.nis)) lkpdMap.set(l.nis, l);
      });

      rows = students.map((s: any, idx: number) => {
        const pre = s.preTestScore ?? "";
        const post = s.postTestScore ?? "";
        const diff = typeof pre === "number" && typeof post === "number" ? post - pre : "";
        const gain = typeof s.learningGain === "number" ? s.learningGain : typeof s.nGain === "number" ? s.nGain : "";
        let kat = "-";
        if (typeof gain === "number") {
          if (gain >= 0.7) kat = "Tinggi";
          else if (gain >= 0.3) kat = "Sedang";
          else kat = "Rendah";
        }

        const lab = labMap.get(s.nis);
        const lk = lkpdMap.get(s.nis);

        return [
          idx + 1,
          s.nis,
          s.nama,
          s.kelas || "-",
          s.sekolah || "-",
          pre,
          post,
          diff,
          typeof gain === "number" ? gain.toFixed(2) : "-",
          kat,
          s.lkpdScore ?? lk?.teacherScore ?? "Belum Diisi",
          lk?.submissionStatus ?? "Belum Ada",
          lab?.totalReagen ?? "-",
          lab?.simulatedPH ?? "-",
          lab?.organResponses?.gigiHealth ?? "-",
          lab?.organResponses?.lambungHealth ?? "-",
          lab?.organResponses?.ginjalHealth ?? "-",
          s.status,
          s.updatedAt ? new Date(s.updatedAt).toLocaleDateString("id-ID") : "-",
        ];
      });
    }

    const csvContent = toCSVString(headers, rows);

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    console.error("Error exporting CSV:", error);
    return NextResponse.json(
      { error: "Data belum dapat diekspor. Silakan coba kembali." },
      { status: 500 }
    );
  }
}

