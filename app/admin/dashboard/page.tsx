"use client";

import React, { useEffect, useMemo, useState } from "react";
import { signOut } from "next-auth/react";
import {
  BarChart3,
  Users,
  ClipboardList,
  Hand,
  Heart,
  FileCheck2,
  UserCog,
  Activity,
  Download,
  Search,
  RefreshCcw,
  LogOut,
  CheckCircle2,
  XCircle,
  Upload,
  Eye,
  X,
  Database,
} from "lucide-react";

type AdminTab =
  | "ringkasan"
  | "siswa"
  | "roster"
  | "gerakan"
  | "organ"
  | "sus"
  | "guru"
  | "kesehatan";

const BLACKBOX_ROWS = [
  "Masuk menggunakan Kode Kelas & NIS siswa",
  "Pemutaran audio-visual pengantar praktikum",
  "Pengisian dan simpan skor Pre-Test (1× terkunci)",
  "Aktivasi kamera & deteksi tangan otomatis MediaPipe",
  "Pilih bahan asam/basa dengan jari telunjuk (dwell 800 ms)",
  "Tuang bahan ke tabung reaksi dengan acung jempol",
  "Batal pilihan bahan dengan telapak terbuka",
  "Uji lakmus merah-biru & hitung pH logaritmik otomatis",
  "Simulasi dampak pH pada 3 organ tubuh (Gigi, Lambung, Ginjal)",
  "Kirim refleksi LKPD, Post-Test & Angket SUS",
  "Ekspor rekap data penelitian (format CSV UTF-8)",
];

const STATE_TRANSITION_ROWS = [
  { from: "Login (Kode Kelas + NIS)", trigger: "Kode kelas & NIS valid", to: "Pre-Test", status: "Lulus" },
  { from: "Pre-Test", trigger: "Kirim jawaban (1×)", to: "Virtual Lab 3D", status: "Lulus" },
  { from: "Virtual Lab 3D", trigger: "Selesai uji 3 organ", to: "LKPD, Post-Test & SUS", status: "Lulus" },
];

export default function SuperAdminResearchHubPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("ringkasan");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState("ALL");
  const [selectedClass, setSelectedClass] = useState("ALL");

  // Teacher status action
  const [updatingTeacherId, setUpdatingTeacherId] = useState<string | null>(null);

  // Roster CSV import
  const [csvText, setCsvText] = useState("");
  const [importingCsv, setImportingCsv] = useState(false);

  // Drill-down detail states (untuk semua tab Super Admin)
  const [studentDetailModal, setStudentDetailModal] = useState<any>(null);
  const [loadingStudentDetail, setLoadingStudentDetail] = useState(false);
  const [selectedClassCodeDetail, setSelectedClassCodeDetail] = useState<string | null>(null);
  const [selectedGestureFilter, setSelectedGestureFilter] = useState<string>("ALL");

  const openStudentDetail = async (nis: string) => {
    setLoadingStudentDetail(true);
    try {
      const res = await fetch(`/api/teacher/students/${encodeURIComponent(nis)}/detail`, { cache: "no-store" });
      if (res.ok) {
        setStudentDetailModal(await res.json());
      } else {
        setError("Detail data siswa tidak ditemukan.");
      }
    } catch {
      setError("Gagal mengambil detail siswa.");
    } finally {
      setLoadingStudentDetail(false);
    }
  };

  const fetchAnalytics = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/research-analytics", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Gagal memuat data Research Hub.");
        return;
      }
      setData(json);
    } catch {
      setError("Gangguan koneksi ke server MongoDB.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleExportMasterExcel = async () => {
    try {
      const q = new URLSearchParams();
      if (selectedClass !== "ALL") q.set("kelas", selectedClass);
      if (selectedYear !== "ALL") q.set("tahun", selectedYear);
      const res = await fetch(`/api/teacher/export-excel?${q.toString()}`);
      if (!res.ok) throw new Error("Gagal membuat Excel");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      const kelasSlug = selectedClass !== "ALL" ? selectedClass.replace(/\s+/g, "_") : "Semua_Kelas";
      const dateSlug = new Date().toISOString().split("T")[0];
      a.href = url;
      a.download = `VIREXA_Hasil_Penelitian_${kelasSlug}_${dateSlug}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setNotice(`File Excel 7-Sheet (${kelasSlug}, ${dateSlug}) berhasil diunduh!`);
      setTimeout(() => setNotice(""), 4500);
    } catch {
      setError("Gagal mengunduh file Excel penelitian.");
    }
  };

  const handleTeacherStatus = async (teacherId: string, status: "active" | "suspended") => {
    setUpdatingTeacherId(teacherId);
    try {
      const res = await fetch(`/api/admin/teachers/${teacherId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setNotice(status === "active" ? "Akun guru disetujui & diaktifkan." : "Akun guru ditangguhkan.");
        setTimeout(() => setNotice(""), 3500);
        await fetchAnalytics();
      }
    } finally {
      setUpdatingTeacherId(null);
    }
  };

  const handleImportRoster = async () => {
    if (!csvText.trim() || importingCsv) return;
    setImportingCsv(true);
    try {
      const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const rows = lines
        .filter((l, i) => !(i === 0 && l.toLowerCase().includes("nis")))
        .map((line) => {
          const parts = line.split(/[,;\t]+/).map((p) => p.trim());
          return {
            nis: parts[0] || "",
            nama: parts[1] || "",
            kelas: parts[2] || "VIII-A",
            sekolah: parts[3] || "SMP Negeri 8 Banda Aceh",
          };
        })
        .filter((r) => r.nis && r.nama);

      const res = await fetch("/api/teacher/roster/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const json = await res.json();
      if (res.ok) {
        setCsvText("");
        setNotice(json.message || `Berhasil impor ${rows.length} siswa.`);
        setTimeout(() => setNotice(""), 4000);
        await fetchAnalytics();
      } else {
        setError(json.error || "Gagal impor roster.");
      }
    } finally {
      setImportingCsv(false);
    }
  };

  const students: any[] = data?.students || [];
  const classes: any[] = data?.classes || [];
  const teachers: any[] = data?.teachers || [];

  const yearOptions = useMemo(() => {
    const years = new Set<string>(["2026/2027"]);
    classes.forEach((c) => c.academicYear && years.add(c.academicYear));
    students.forEach((s) => s.academicYear && years.add(s.academicYear));
    return Array.from(years);
  }, [classes, students]);

  const classNameOptions = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => s.kelas && s.kelas !== "-" && set.add(s.kelas));
    classes.forEach((c) => c.name && set.add(c.name));
    return Array.from(set).sort();
  }, [classes, students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const matchQ = !q || s.nama.toLowerCase().includes(q) || String(s.nis).toLowerCase().includes(q);
      const matchY = selectedYear === "ALL" || s.academicYear === selectedYear;
      const matchC = selectedClass === "ALL" || s.kelas === selectedClass;
      return matchQ && matchY && matchC;
    });
  }, [students, searchQuery, selectedYear, selectedClass]);

  const ov = data?.overview || {};
  const t49 = data?.tabel49 || { pre: { n: 0, min: 0, max: 0, avg: 0 }, post: { n: 0, min: 0, max: 0, avg: 0 }, nGain: { n: 0, min: 0, max: 0, avg: 0 }, category: "-" };
  const gest = data?.gestures || { items: [], totalTrials: 0, totalCorrect: 0, totalWrong: 0, totalUndetected: 0, overallAccuracy: 0, overallAvgFps: 16.0, overallAvgLatencyMs: 0 };
  const org = data?.organs || { totalLabRuns: 0, gigi: { total: 0, affectedCount: 0, affectedPct: 0 }, lambung: { total: 0, affectedCount: 0, affectedPct: 0 }, ginjal: { total: 0, safeCount: 0, safePct: 0 }, rules: [] };
  const sus = data?.sus || { avgScore: 0, grade: "-", label: "Belum Ada Data", totalContribution: 0, respondentCount: 0, totalStudents: 0, participationPct: 0, gestureComfortAvg: 0, items: [] };
  const details = data?.details || { recentGestureLogs: [], recentLabLogs: [], surveyResponses: [], collectionCounts: [] };
  const health = data?.health || { dbStatus: "Memeriksa...", dbPingMs: 0, uptimePct: "99.9%", avgFps: 16.0, avgLatencyMs: 0 };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "ringkasan", label: "Ringkasan", icon: BarChart3 },
    { id: "siswa", label: "Siswa", icon: Users },
    { id: "roster", label: "Roster", icon: ClipboardList },
    { id: "gerakan", label: "Gerakan Tangan", icon: Hand },
    { id: "organ", label: "Organ 3D", icon: Heart },
    { id: "sus", label: "Angket SUS", icon: FileCheck2 },
    { id: "guru", label: "Akun Guru", icon: UserCog },
    { id: "kesehatan", label: "Kesehatan", icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-[#f6f5fc] text-[#1e1b4b] flex font-sans antialiased">
      {/* ===== SIDEBAR KIRI SUPER ADMIN VIREXA ===== */}
      <aside className="w-64 bg-[#2a1a4a] text-white hidden md:flex flex-col justify-between p-5 shrink-0 sticky top-0 h-screen shadow-xl">
        <div className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1.5 shadow-sm">
              <img src="/images/virexa-logo.png" alt="VIREXA" className="h-7 w-auto object-contain" />
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffd23f]">Admin</span>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-[#5b3fe0] text-white shadow-md shadow-black/20"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-[#ffd23f]" : "text-white/60"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-white/10">
          <div className="p-3 rounded-2xl bg-white/10 border border-white/10">
            <div className="text-xs font-extrabold text-[#ffd23f]">Super Admin Peneliti</div>
            <div className="text-white/75 text-xs mt-0.5">Dataset S2: {ov.s2SequencesCount ?? 0} sekuens</div>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold text-white/75 hover:bg-rose-500/20 hover:text-rose-200 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile nav */}
        <div className="md:hidden flex items-center gap-1.5 p-3 bg-white border-b border-slate-200 overflow-x-auto">
          {navItems.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${
                activeTab === t.id ? "bg-[#5b3fe0] text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {notice && (
          <div className="px-6 py-2.5 bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-xs font-bold">
            ✓ {notice}
          </div>
        )}
        {error && (
          <div className="px-6 py-2.5 bg-rose-50 border-b border-rose-200 text-rose-700 text-xs font-bold">
            {error}
          </div>
        )}

        {/* ===== TAB 1: RINGKASAN (RESEARCH HUB + TABEL 4.9 & 4.11) ===== */}
        {activeTab === "ringkasan" && (
          <main className="p-5 sm:p-8 max-w-6xl w-full space-y-6 animate-claude-reveal">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#2a1a4a]">
                  Dashboard Super Admin — Research Hub
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Statistik Pre/Post-Test, Peningkatan N-Gain, Gerakan Tangan &amp; Angket SUS dihitung otomatis dari MongoDB.
                </p>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Sistem Sehat • {health.uptimePct}
                </span>
                <button
                  type="button"
                  onClick={handleExportMasterExcel}
                  className="px-4 py-2 bg-[#5b3fe0] hover:bg-[#492fd1] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Excel (7 Sheet)</span>
                </button>
                <button
                  type="button"
                  onClick={fetchAnalytics}
                  className="p-2 bg-white border border-slate-300 rounded-xl text-slate-600 hover:bg-slate-50"
                >
                  <RefreshCcw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                </button>
              </div>
            </div>

            {/* 3 KPI Besar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Rata-rata Pre-Test</div>
                <div className="text-3xl font-black text-[#2a1a4a] mt-1.5">{ov.avgPreTest ?? 0}</div>
                <div className="text-xs text-slate-600 mt-1">
                  Sampel: {t49.pre.n} Siswa (Total terdaftar: {ov.totalStudents ?? 0})
                </div>
              </div>
              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Rata-rata Post-Test</div>
                <div className="text-3xl font-black text-[#5b3fe0] mt-1.5">{ov.avgPostTest ?? 0}</div>
                <div className="text-[11px] font-bold text-teal-600 mt-1">
                  +{ov.scoreDelta ?? 0} poin peningkatan
                </div>
              </div>
              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Skor N-Gain (Hake)</div>
                <div className="text-3xl font-black text-emerald-700 mt-1.5">{ov.avgNGain ?? 0}</div>
                <div className="text-[11px] font-bold text-emerald-700 mt-1">
                  Kategori Efektivitas: {ov.nGainCategory || "-"}
                </div>
              </div>
            </div>

            {/* 2 Kolom Tengah: Akurasi 5 Gerakan + Distribusi Organ & SUS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-[#2a1a4a]">Akurasi 5 Gerakan Tangan</h2>
                  <span className="font-mono text-xs font-bold text-teal-700">
                    {gest.overallAvgFps} FPS • {gest.overallAvgLatencyMs} ms
                  </span>
                </div>
                <div className="space-y-3">
                  {gest.items.map((g: any, idx: number) => (
                    <div key={g.key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">
                          {idx + 1}. {g.label} ({g.action})
                        </span>
                        <span className="font-mono font-bold text-[#2a1a4a]">{g.accuracy}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            g.accuracy >= 85
                              ? "bg-emerald-600"
                              : g.accuracy >= 70
                              ? "bg-amber-500"
                              : "bg-rose-500"
                          }`}
                          style={{ width: `${Math.min(100, g.accuracy)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> ≥ 85% Sangat Baik
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> 70–84% Cukup
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> &lt; 70% Perlu Evaluasi
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-[#2a1a4a]">
                    Distribusi Respons Organ &amp; Skor SUS
                  </h2>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-mono text-[11px] font-bold">
                    SUS {sus.avgScore} ({sus.grade})
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3 text-center">
                    <img src="/images/organs/zoom-gigi.jpg" alt="Enamel Gigi" className="w-10 h-10 rounded-xl object-cover mx-auto mb-1.5" />
                    <div className="text-[11px] font-bold text-slate-700">Enamel Gigi</div>
                    <div className="text-sm font-black text-[#5b3fe0]">{org.gigi.total} Uji</div>
                  </div>
                  <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3 text-center">
                    <img src="/images/organs/zoom-lambung.jpg" alt="Lambung" className="w-10 h-10 rounded-xl object-cover mx-auto mb-1.5" />
                    <div className="text-[11px] font-bold text-slate-700">Lambung</div>
                    <div className="text-sm font-black text-[#5b3fe0]">{org.lambung.total} Uji</div>
                  </div>
                  <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3 text-center">
                    <img src="/images/organs/zoom-ginjal.jpg" alt="Ginjal" className="w-10 h-10 rounded-xl object-cover mx-auto mb-1.5" />
                    <div className="text-[11px] font-bold text-slate-700">Ginjal</div>
                    <div className="text-sm font-black text-[#5b3fe0]">{org.ginjal.total} Uji</div>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-extrabold text-[#2a1a4a]">System Usability Scale (SUS)</div>
                    <div className="text-xs text-slate-600">
                      {sus.respondentCount} dari {sus.totalStudents} siswa mengisi angket kegunaan
                    </div>
                  </div>
                  <div className="text-2xl font-black text-emerald-700">{sus.avgScore}</div>
                </div>
              </div>
            </div>

            {/* Tabel Penelitian Siswa */}
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-extrabold text-[#2a1a4a]">Tabel Penelitian Siswa</h2>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari siswa / NIS..."
                      className="pl-8 pr-3 py-1.5 rounded-full border border-slate-300 text-xs focus:outline-none focus:border-[#5b3fe0]"
                    />
                  </div>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="px-3 py-1.5 rounded-full border border-slate-300 text-xs font-semibold bg-white"
                  >
                    <option value="ALL">Semua TA</option>
                    {yearOptions.map((y) => (
                      <option key={y} value={y}>TA {y}</option>
                    ))}
                  </select>
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="px-3 py-1.5 rounded-full border border-slate-300 text-xs font-semibold bg-white"
                  >
                    <option value="ALL">Semua Kelas</option>
                    {classNameOptions.map((c) => (
                      <option key={c} value={c}>Kelas {c}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                      <th className="py-3 px-4 font-bold">NIS</th>
                      <th className="py-3 px-4 font-bold">Nama</th>
                      <th className="py-3 px-4 font-bold">Kelas</th>
                      <th className="py-3 px-4 font-bold text-center">Pre-Test</th>
                      <th className="py-3 px-4 font-bold text-center">Post-Test</th>
                      <th className="py-3 px-4 font-bold text-center text-[#5b3fe0]">N-Gain</th>
                      <th className="py-3 px-4 font-bold text-center">Skor SUS</th>
                      <th className="py-3 px-4 font-bold text-right">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.slice(0, 15).map((st) => (
                      <tr key={st._id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono font-bold text-slate-700">{st.nis}</td>
                        <td className="py-3 px-4 font-semibold text-[#2a1a4a]">{st.nama}</td>
                        <td className="py-3 px-4 text-slate-600">{st.kelas}</td>
                        <td className="py-3 px-4 text-center font-mono font-bold">{st.preTestScore ?? "-"}</td>
                        <td className="py-3 px-4 text-center font-mono font-bold">{st.postTestScore ?? "-"}</td>
                        <td className="py-3 px-4 text-center font-mono font-bold text-emerald-700">
                          {st.nGain !== null ? st.nGain.toFixed(2) : "-"}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold">
                          {st.susScore !== null ? st.susScore.toFixed(1) : "-"}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => openStudentDetail(st.nis)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-[#5b3fe0] text-[#5b3fe0] hover:text-white text-xs font-bold transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Detail</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tabel 4.9 & Tabel 4.2 / 4.11 (Otomatis Siap Salin ke Bab IV!) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-extrabold text-[#2a1a4a]">
                    Tabel 4.9 — Rekap Hasil Belajar &amp; N-Gain
                  </h2>
                  <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#5b3fe0] font-mono text-[10px] font-bold">
                    g = (Post - Pre) / (100 - Pre)
                  </span>
                </div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 bg-slate-50">
                      <th className="py-2.5 px-3 font-bold">Statistik</th>
                      <th className="py-2.5 px-3 font-bold">Pre-Test</th>
                      <th className="py-2.5 px-3 font-bold">Post-Test</th>
                      <th className="py-2.5 px-3 font-bold text-[#5b3fe0]">N-Gain (g)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    <tr>
                      <td className="py-2.5 px-3 font-sans font-semibold text-slate-700">Jumlah Siswa (n)</td>
                      <td className="py-2.5 px-3 font-bold">{t49.pre.n}</td>
                      <td className="py-2.5 px-3 font-bold">{t49.post.n}</td>
                      <td className="py-2.5 px-3 font-bold">{t49.nGain.n}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-sans font-semibold text-slate-700">Nilai Minimum</td>
                      <td className="py-2.5 px-3">{t49.pre.min}</td>
                      <td className="py-2.5 px-3">{t49.post.min}</td>
                      <td className="py-2.5 px-3">{t49.nGain.min}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-sans font-semibold text-slate-700">Nilai Maksimum</td>
                      <td className="py-2.5 px-3">{t49.pre.max}</td>
                      <td className="py-2.5 px-3">{t49.post.max}</td>
                      <td className="py-2.5 px-3">{t49.nGain.max}</td>
                    </tr>
                    <tr className="bg-emerald-50/70 font-black">
                      <td className="py-2.5 px-3 font-sans text-[#2a1a4a]">Rata-rata</td>
                      <td className="py-2.5 px-3">{t49.pre.avg}</td>
                      <td className="py-2.5 px-3">{t49.post.avg}</td>
                      <td className="py-2.5 px-3 text-emerald-700">
                        {t49.nGain.avg} ({t49.category})
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-[#2a1a4a]">
                    Tabel 4.2 &amp; 4.11 — State &amp; Iterasi
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                    Transisi: 100%
                  </span>
                </div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 bg-slate-50">
                      <th className="py-2 px-2.5 font-bold">Aspek Uji</th>
                      <th className="py-2 px-2.5 font-bold">Iterasi 2</th>
                      <th className="py-2 px-2.5 font-bold text-[#5b3fe0]">Iterasi 3 (Kini)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2.5 px-2.5 font-semibold">Akurasi Gestur</td>
                      <td className="py-2.5 px-2.5 text-slate-500">Kartu Fisik</td>
                      <td className="py-2.5 px-2.5 font-bold text-emerald-700">{gest.overallAccuracy}%</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-2.5 font-semibold">Usability Siswa</td>
                      <td className="py-2.5 px-2.5 text-slate-500">83%–84.75%</td>
                      <td className="py-2.5 px-2.5 font-bold text-emerald-700">{sus.avgScore} (SUS)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-2.5 font-semibold">Black Box</td>
                      <td className="py-2.5 px-2.5 text-slate-500">Prototipe 2</td>
                      <td className="py-2.5 px-2.5 font-bold text-[#5b3fe0]">11/11 Lulus</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </main>
        )}

        {/* ===== TAB 2: DIREKTORI SISWA ===== */}
        {activeTab === "siswa" && (
          <main className="p-5 sm:p-8 max-w-6xl w-full space-y-6 animate-claude-reveal">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#2a1a4a]">
                Super Admin — Direktori Siswa
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Rekap status Pre-Test, Virtual Lab 3D, LKPD, dan Post-Test lintas kelas &amp; tahun ajaran.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {classes.slice(0, 3).map((c) => (
                <div key={c._id} className="bg-white rounded-3xl p-4 border border-slate-200/90 shadow-sm">
                  <div className="text-[11px] font-semibold text-slate-500">
                    Kelas {c.name} ({c.classCode})
                  </div>
                  <div className="text-2xl font-black text-[#5b3fe0] mt-1">{c.studentCount} Siswa</div>
                </div>
              ))}
              <div className="bg-white rounded-3xl p-4 border border-slate-200/90 shadow-sm">
                <div className="text-[11px] font-semibold text-slate-500">Total Aktif</div>
                <div className="text-2xl font-black text-emerald-700 mt-1">{students.length} Siswa</div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                    <th className="py-3 px-4 font-bold">NIS</th>
                    <th className="py-3 px-4 font-bold">Nama Siswa</th>
                    <th className="py-3 px-4 font-bold">Kode Kelas</th>
                    <th className="py-3 px-4 font-bold">Guru</th>
                    <th className="py-3 px-4 font-bold">Status Lab</th>
                    <th className="py-3 px-4 font-bold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((s) => (
                    <tr key={s._id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono font-bold">{s.nis}</td>
                      <td className="py-3 px-4 font-semibold text-[#2a1a4a]">{s.nama}</td>
                      <td className="py-3 px-4 font-mono font-bold text-[#5b3fe0]">{s.classCode}</td>
                      <td className="py-3 px-4 text-slate-600">{s.teacherName}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            s.status === "completed"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-blue-50 text-[#5b3fe0]"
                          }`}
                        >
                          {s.status === "completed" ? "Selesai" : "Praktikum"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openStudentDetail(s.nis)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-[#5b3fe0] text-[#5b3fe0] hover:text-white text-xs font-bold transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Lihat Detail</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </main>
        )}

        {/* ===== TAB 3: ROSTER & KODE KELAS ===== */}
        {activeTab === "roster" && (
          <main className="p-5 sm:p-8 max-w-6xl w-full space-y-6 animate-claude-reveal">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#2a1a4a]">
                Super Admin — Manajemen Roster &amp; Kode Kelas
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Daftar seluruh kelas aktif dan arsip tahun ajaran beserta kode masuk siswa.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {classes.map((c) => {
                const isSelected = selectedClassCodeDetail === c.classCode;
                return (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => setSelectedClassCodeDetail(isSelected ? null : c.classCode)}
                    className={`text-left bg-white rounded-3xl border p-5 shadow-sm flex items-start justify-between transition-all ${
                      isSelected ? "border-[#5b3fe0] ring-2 ring-[#5b3fe0]/20" : "border-slate-200/90 hover:border-indigo-300"
                    }`}
                  >
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500">TA {c.academicYear}</div>
                      <h3 className="text-sm font-black text-[#2a1a4a] mt-0.5">
                        Kelas {c.name} • {c.teacherName}
                      </h3>
                      <div className="font-mono text-xs font-bold text-[#5b3fe0] mt-1">{c.classCode} • {c.studentCount} Siswa</div>
                      <div className="text-[11px] text-slate-500 mt-1">Klik untuk lihat daftar siswa di kelas ini</div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        c.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {c.isActive ? "Aktif" : "Arsip"}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedClassCodeDetail && (
              <div className="bg-white rounded-3xl border border-indigo-200 p-5 shadow-sm space-y-3 overflow-x-auto">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-[#2a1a4a]">
                    Detail Siswa pada Kode Kelas <span className="font-mono text-[#5b3fe0]">{selectedClassCodeDetail}</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSelectedClassCodeDetail(null)}
                    className="text-xs font-bold text-slate-500 hover:text-[#2a1a4a]"
                  >
                    Tutup Detail
                  </button>
                </div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                      <th className="py-2 px-3 font-bold">NIS</th>
                      <th className="py-2 px-3 font-bold">Nama</th>
                      <th className="py-2 px-3 font-bold text-center">Pre</th>
                      <th className="py-2 px-3 font-bold text-center">Post</th>
                      <th className="py-2 px-3 font-bold text-center">N-Gain</th>
                      <th className="py-2 px-3 font-bold text-right">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students
                      .filter((s) => String(s.classCode).toUpperCase() === String(selectedClassCodeDetail).toUpperCase())
                      .map((s) => (
                        <tr key={s._id}>
                          <td className="py-2 px-3 font-mono font-bold">{s.nis}</td>
                          <td className="py-2 px-3 font-semibold text-[#2a1a4a]">{s.nama}</td>
                          <td className="py-2 px-3 text-center font-mono">{s.preTestScore ?? "-"}</td>
                          <td className="py-2 px-3 text-center font-mono">{s.postTestScore ?? "-"}</td>
                          <td className="py-2 px-3 text-center font-mono font-bold text-emerald-700">{s.nGain ?? "-"}</td>
                          <td className="py-2 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => openStudentDetail(s.nis)}
                              className="px-2.5 py-1 rounded-lg bg-indigo-50 text-[#5b3fe0] font-bold hover:bg-[#5b3fe0] hover:text-white transition-colors"
                            >
                              Lihat Detail
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-extrabold text-[#2a1a4a]">Smart Impor Roster CSV/Excel</h2>
              <textarea
                rows={4}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder="NIS, Nama, Kelas, Sekolah (satu siswa per baris)"
                className="w-full p-3 rounded-2xl border border-slate-300 font-mono text-xs"
              />
              <button
                type="button"
                disabled={importingCsv || !csvText.trim()}
                onClick={handleImportRoster}
                className="px-4 py-2 bg-[#5b3fe0] hover:bg-[#492fd1] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{importingCsv ? "Mengimpor..." : "Impor Roster Siswa"}</span>
              </button>
            </div>
          </main>
        )}

        {/* ===== TAB 4: AKURASI 5 GERAKAN TANGAN (TABEL 4.3, 4.4, 4.5, 4.6) ===== */}
        {activeTab === "gerakan" && (
          <main className="p-5 sm:p-8 max-w-6xl w-full space-y-6 animate-claude-reveal">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#2a1a4a]">
                Super Admin — Akurasi 5 Gerakan Tangan
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Rata-rata deteksi kamera {gest.overallAvgFps} FPS dengan waktu respon {gest.overallAvgLatencyMs} ms (dihitung otomatis dari koleksi GestureTestResult).
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {gest.items.map((g: any, idx: number) => {
                const isPicked = selectedGestureFilter === g.key;
                return (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => setSelectedGestureFilter(isPicked ? "ALL" : g.key)}
                    className={`text-left bg-white rounded-3xl p-4 border shadow-sm transition-all ${
                      isPicked ? "border-[#5b3fe0] ring-2 ring-[#5b3fe0]/20" : "border-slate-200/90 hover:border-indigo-300"
                    }`}
                  >
                    <div className="text-[10px] font-bold text-[#5b3fe0]">Gerakan {idx + 1}</div>
                    <div className="text-sm font-black text-[#2a1a4a] mt-0.5">{g.label}</div>
                    <div className="text-xs text-slate-600">{g.action}</div>
                    <div className="text-2xl font-black text-emerald-700 mt-2">{g.accuracy}%</div>
                    <div className="text-[10px] text-slate-500 mt-1">{g.total} rekaman • klik filter</div>
                  </button>
                );
              })}
            </div>

            {/* Tabel 4.3, 4.5 & 4.6 */}
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-3 overflow-x-auto">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-[#2a1a4a]">
                  Tabel 4.3, 4.5 &amp; 4.6 — Uji Akurasi 100×, FPS &amp; Latency per Gerakan
                </h2>
                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#5b3fe0] font-mono text-[10px] font-bold">
                  Akurasi = (Benar / Total Uji) × 100%
                </span>
              </div>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 px-3 font-bold">Gerakan Tangan</th>
                    <th className="py-2.5 px-3 font-bold">Uji</th>
                    <th className="py-2.5 px-3 font-bold">Benar</th>
                    <th className="py-2.5 px-3 font-bold">Salah</th>
                    <th className="py-2.5 px-3 font-bold">Tdk Terdeteksi</th>
                    <th className="py-2.5 px-3 font-bold text-[#5b3fe0]">Akurasi (%)</th>
                    <th className="py-2.5 px-3 font-bold">Rata-rata FPS</th>
                    <th className="py-2.5 px-3 font-bold">Latency (ms)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {gest.items.map((g: any) => (
                    <tr key={g.key}>
                      <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">{g.label}</td>
                      <td className="py-2.5 px-3 font-bold">{g.total}</td>
                      <td className="py-2.5 px-3">{g.correct}</td>
                      <td className="py-2.5 px-3">{g.wrong}</td>
                      <td className="py-2.5 px-3">{g.undetected}</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700">{g.accuracy}%</td>
                      <td className="py-2.5 px-3">{g.avgFps}</td>
                      <td className="py-2.5 px-3">{g.avgLatencyMs} ms</td>
                    </tr>
                  ))}
                  <tr className="bg-emerald-50/70 font-black">
                    <td className="py-2.5 px-3 font-sans">Total / Rata-rata</td>
                    <td className="py-2.5 px-3">{gest.totalTrials}</td>
                    <td className="py-2.5 px-3">{gest.totalCorrect}</td>
                    <td className="py-2.5 px-3">{gest.totalWrong}</td>
                    <td className="py-2.5 px-3">{gest.totalUndetected}</td>
                    <td className="py-2.5 px-3 text-[#5b3fe0]">{gest.overallAccuracy}%</td>
                    <td className="py-2.5 px-3">{gest.overallAvgFps}</td>
                    <td className="py-2.5 px-3">{gest.overallAvgLatencyMs} ms</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Dasar Detail Log Deteksi Aktual */}
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-3 overflow-x-auto">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-extrabold text-[#2a1a4a]">
                    Dasar Detail Log Deteksi Gerakan (Data Mentah MongoDB)
                  </h2>
                  <p className="text-xs text-slate-600">
                    Menampilkan 50 rekaman terbaru. Klik kartu gerakan di atas untuk memfilter jenis gerakan tertentu.
                  </p>
                </div>
                {selectedGestureFilter !== "ALL" && (
                  <button
                    type="button"
                    onClick={() => setSelectedGestureFilter("ALL")}
                    className="px-3 py-1 rounded-full bg-indigo-50 text-[#5b3fe0] text-xs font-bold"
                  >
                    Filter: {selectedGestureFilter} (Reset)
                  </button>
                )}
              </div>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                    <th className="py-2 px-3 font-bold">Sumber Koleksi</th>
                    <th className="py-2 px-3 font-bold">NIS</th>
                    <th className="py-2 px-3 font-bold">Gerakan</th>
                    <th className="py-2 px-3 font-bold">Status</th>
                    <th className="py-2 px-3 font-bold">FPS</th>
                    <th className="py-2 px-3 font-bold">Latency</th>
                    <th className="py-2 px-3 font-bold">Frame 21×3</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {(details.recentGestureLogs || [])
                    .filter((log: any) =>
                      selectedGestureFilter === "ALL"
                        ? true
                        : String(log.gestureName).toUpperCase().includes(selectedGestureFilter)
                    )
                    .slice(0, 25)
                    .map((log: any) => (
                      <tr key={log.id}>
                        <td className="py-2 px-3 font-sans text-slate-600">{log.source}</td>
                        <td className="py-2 px-3 font-bold">{log.nis}</td>
                        <td className="py-2 px-3 font-bold text-[#2a1a4a]">{log.gestureName}</td>
                        <td className="py-2 px-3 text-emerald-700 font-bold">{log.status}</td>
                        <td className="py-2 px-3">{log.fps}</td>
                        <td className="py-2 px-3">{log.latencyMs} ms</td>
                        <td className="py-2 px-3">{log.frameCount || "-"}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </main>
        )}

        {/* ===== TAB 5: STATISTIK ORGAN 3D (TABEL 4.7 & 4.8) ===== */}
        {activeTab === "organ" && (
          <main className="p-5 sm:p-8 max-w-6xl w-full space-y-6 animate-claude-reveal">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#2a1a4a]">
                Super Admin — Statistik Simulasi 3 Organ 3D
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Distribusi uji dampak asam &amp; basa pada lapisan gigi, lambung, dan ginjal dari MongoDB.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm text-center">
                <img src="/images/organs/zoom-gigi.jpg" alt="Enamel Gigi" className="w-16 h-16 rounded-2xl object-cover mx-auto mb-2.5 border border-slate-200" />
                <div className="text-sm font-black text-[#2a1a4a]">Enamel Gigi</div>
                <div className="text-2xl font-black text-[#5b3fe0] mt-1">{org.gigi.total} Uji</div>
                <p className="text-xs text-slate-600 mt-1">Erosi paling sering terjadi pada pH &lt; 5.5</p>
              </div>
              <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm text-center">
                <img src="/images/organs/zoom-lambung.jpg" alt="Dinding Lambung" className="w-16 h-16 rounded-2xl object-cover mx-auto mb-2.5 border border-slate-200" />
                <div className="text-sm font-black text-[#2a1a4a]">Dinding Lambung</div>
                <div className="text-2xl font-black text-[#5b3fe0] mt-1">{org.lambung.total} Uji</div>
                <p className="text-xs text-slate-600 mt-1">Respons iritasi muncul pada asam kuat (pH &lt; 3.5)</p>
              </div>
              <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm text-center">
                <img src="/images/organs/zoom-ginjal.jpg" alt="Ginjal" className="w-16 h-16 rounded-2xl object-cover mx-auto mb-2.5 border border-slate-200" />
                <div className="text-sm font-black text-[#2a1a4a]">Ginjal</div>
                <div className="text-2xl font-black text-[#5b3fe0] mt-1">{org.ginjal.total} Uji</div>
                <p className="text-xs text-slate-600 mt-1">Beban filtrasi meningkat pada pH ekstrem (&lt; 3.0)</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm space-y-3">
                <h2 className="text-sm font-extrabold text-[#2a1a4a]">Tabel 4.7 — Validasi Aturan IF-THEN</h2>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                      <th className="py-2 px-3 font-bold">Aturan</th>
                      <th className="py-2 px-3 font-bold">IF (Rentang pH)</th>
                      <th className="py-2 px-3 font-bold">Jumlah Uji</th>
                      <th className="py-2 px-3 font-bold">Hasil</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {org.rules.map((r: any) => (
                      <tr key={r.id}>
                        <td className="py-2.5 px-3 font-bold">{r.id}</td>
                        <td className="py-2.5 px-3 font-mono font-bold">{r.range}</td>
                        <td className="py-2.5 px-3 font-mono">{r.count}</td>
                        <td className="py-2.5 px-3 font-bold text-emerald-700">{r.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm space-y-3">
                <h2 className="text-sm font-extrabold text-[#2a1a4a]">Tabel 4.8 — Distribusi Respons Tiga Organ</h2>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                      <th className="py-2 px-3 font-bold">Organ</th>
                      <th className="py-2 px-3 font-bold">Status Terpantau</th>
                      <th className="py-2 px-3 font-bold">Frekuensi</th>
                      <th className="py-2 px-3 font-bold">Persentase</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2.5 px-3 font-semibold">Email Gigi</td>
                      <td className="py-2.5 px-3">Erosi Asam (pH &lt; 5.5)</td>
                      <td className="py-2.5 px-3 font-mono font-bold">{org.gigi.affectedCount} / {org.gigi.total}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-[#5b3fe0]">{org.gigi.affectedPct}%</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold">Dinding Lambung</td>
                      <td className="py-2.5 px-3">Iritasi (pH &lt; 3.5)</td>
                      <td className="py-2.5 px-3 font-mono font-bold">{org.lambung.affectedCount} / {org.lambung.total}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">{org.lambung.affectedPct}%</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold">Ginjal</td>
                      <td className="py-2.5 px-3">Optimal / Normal</td>
                      <td className="py-2.5 px-3 font-mono font-bold">{org.ginjal.safeCount} / {org.ginjal.total}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-orange-600">{org.ginjal.safePct}%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Dasar Detail Log Simulasi Organ Aktual */}
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-3 overflow-x-auto">
              <div>
                <h2 className="text-sm font-extrabold text-[#2a1a4a]">
                  Dasar Detail Log Praktikum &amp; Evaluasi Organ (Koleksi LabActivity)
                </h2>
                <p className="text-xs text-slate-600">
                  Menunjukkan campuran bahan aktual siswa, hasil pH, warna lakmus, dan aturan IF-THEN yang terpicu.
                </p>
              </div>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                    <th className="py-2 px-3 font-bold">NIS</th>
                    <th className="py-2 px-3 font-bold">Campuran Bahan</th>
                    <th className="py-2 px-3 font-bold">pH</th>
                    <th className="py-2 px-3 font-bold">Aturan</th>
                    <th className="py-2 px-3 font-bold">Email Gigi</th>
                    <th className="py-2 px-3 font-bold">Lambung</th>
                    <th className="py-2 px-3 font-bold">Ginjal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(details.recentLabLogs || []).slice(0, 20).map((log: any) => (
                    <tr key={log.id}>
                      <td className="py-2 px-3 font-mono font-bold">{log.nis}</td>
                      <td className="py-2 px-3 text-slate-700">{log.reagents?.length ? log.reagents.join(" + ") : "-"}</td>
                      <td className="py-2 px-3 font-mono font-bold text-[#5b3fe0]">{log.ph}</td>
                      <td className="py-2 px-3 font-mono text-slate-600">{log.ruleId}</td>
                      <td className="py-2 px-3 font-semibold">{log.gigi}</td>
                      <td className="py-2 px-3">{log.lambung}</td>
                      <td className="py-2 px-3">{log.ginjal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </main>
        )}

        {/* ===== TAB 6: REKAP ANGKET SUS (TABEL 4.10 Q1-Q10 OTOMATIS!) ===== */}
        {activeTab === "sus" && (
          <main className="p-5 sm:p-8 max-w-6xl w-full space-y-6 animate-claude-reveal">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#2a1a4a]">
                Super Admin — Rekap Angket Kegunaan (SUS)
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Perhitungan otomatis rumus Brooke (1996) dari seluruh jawaban siswa di MongoDB.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Skor Rata-rata SUS</div>
                <div className="text-3xl font-black text-emerald-700 mt-1.5">{sus.avgScore}</div>
                <div className="text-[11px] font-bold text-emerald-700 mt-1">
                  {sus.grade} • {sus.label}
                </div>
              </div>
              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Partisipasi Angket</div>
                <div className="text-3xl font-black text-[#5b3fe0] mt-1.5">
                  {sus.respondentCount} / {sus.totalStudents}
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  {sus.participationPct}% siswa mengisi angket
                </div>
              </div>
              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Kenyamanan Gerakan Tangan (Q9)</div>
                <div className="text-3xl font-black text-orange-600 mt-1.5">
                  {sus.gestureComfortAvg} / 5.0
                </div>
                <div className="text-xs text-slate-600 mt-1">Percaya diri memakai gestur tanpa mouse</div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-3 overflow-x-auto">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-[#2a1a4a]">
                  Tabel 4.10 — Rekap Butir Angket SUS Siswa (Q1–Q10)
                </h2>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 font-mono text-[11px] font-bold">
                  Skor SUS = Σ Kontribusi ({sus.totalContribution}) × 2.5 = {sus.avgScore}
                </span>
              </div>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 px-3 font-bold">Butir</th>
                    <th className="py-2.5 px-3 font-bold">Pernyataan Singkat</th>
                    <th className="py-2.5 px-3 font-bold">Aturan</th>
                    <th className="py-2.5 px-3 font-bold">Rata-rata (1–5)</th>
                    <th className="py-2.5 px-3 font-bold text-[#5b3fe0]">Kontribusi (0–4)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sus.items.map((item: any) => (
                    <tr key={item.q}>
                      <td className="py-2.5 px-3 font-mono font-bold">{item.q}</td>
                      <td className="py-2.5 px-3 text-slate-700">{item.text}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-600">{item.rule}</td>
                      <td className="py-2.5 px-3 font-mono font-bold">{item.avgRaw}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">{item.contribution}</td>
                    </tr>
                  ))}
                  <tr className="bg-emerald-50/70 font-black">
                    <td colSpan={3} className="py-2.5 px-3">
                      Total Kontribusi ({sus.totalContribution}) × 2.5
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">Acuan ≥ 68</td>
                    <td className="py-2.5 px-3 font-mono text-[#5b3fe0]">
                      {sus.avgScore} ({sus.grade})
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Dasar Detail Jawaban SUS per Responden */}
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-3 overflow-x-auto">
              <div>
                <h2 className="text-sm font-extrabold text-[#2a1a4a]">
                  Dasar Detail Jawaban Angket SUS per Responden (Q1–Q10)
                </h2>
                <p className="text-xs text-slate-600">
                  Skor mentah setiap siswa sebelum dikonversi menjadi skor SUS individu (Skala Likert 1–5).
                </p>
              </div>
              <table className="w-full text-left text-xs border-collapse font-mono">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-sans">
                    <th className="py-2 px-2.5 font-bold">NIS</th>
                    {["Q1","Q2","Q3","Q4","Q5","Q6","Q7","Q8","Q9","Q10"].map((q) => (
                      <th key={q} className="py-2 px-2 font-bold text-center">{q}</th>
                    ))}
                    <th className="py-2 px-2.5 font-bold text-right text-[#5b3fe0]">Skor SUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(details.surveyResponses || []).map((r: any) => (
                    <tr key={r.id}>
                      <td className="py-2 px-2.5 font-bold">{r.nis}</td>
                      {[0,1,2,3,4,5,6,7,8,9].map((i) => (
                        <td key={i} className="py-2 px-2 text-center">{r.answers?.[i] ?? "-"}</td>
                      ))}
                      <td className="py-2 px-2.5 text-right font-bold text-emerald-700">
                        {r.susScore} ({r.grade})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </main>
        )}

        {/* ===== TAB 7: MANAJEMEN AKUN GURU IPA ===== */}
        {activeTab === "guru" && (
          <main className="p-5 sm:p-8 max-w-6xl w-full space-y-6 animate-claude-reveal">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#2a1a4a]">
                Super Admin — Manajemen Akun Guru IPA
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Setujui pendaftaran akun guru baru atau pantau kelas yang dikelola tiap guru.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {teachers.length === 0 ? (
                <div className="col-span-full bg-white rounded-3xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
                  Belum ada akun guru yang mendaftar.
                </div>
              ) : (
                teachers.map((t) => (
                  <div
                    key={t._id}
                    className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-black text-[#2a1a4a]">{t.name}</h3>
                        <p className="text-xs text-slate-600">{t.email} • {t.school}</p>
                        <p className="text-xs text-slate-600 mt-2">
                          {t.managedClasses?.length
                            ? `Mengajar ${t.managedClasses.length} Kelas: ${t.managedClasses
                                .map((c: any) => `${c.name} (${c.classCode})`)
                                .join(", ")}`
                            : "Belum membuat kelas aktif"}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          t.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : t.status === "pending"
                            ? "bg-amber-50 text-amber-800"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {t.status === "active" ? "Aktif" : t.status === "pending" ? "Pending" : "Ditangguhkan"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      {t.status !== "active" && (
                        <button
                          type="button"
                          disabled={updatingTeacherId === t._id}
                          onClick={() => handleTeacherStatus(t._id, "active")}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Setujui &amp; Aktifkan</span>
                        </button>
                      )}
                      {t.status === "active" && (
                        <button
                          type="button"
                          disabled={updatingTeacherId === t._id}
                          onClick={() => handleTeacherStatus(t._id, "suspended")}
                          className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Tangguhkan</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </main>
        )}

        {/* ===== TAB 8: KESEHATAN SISTEM & SERVER (TABEL 4.1 & 4.2) ===== */}
        {activeTab === "kesehatan" && (
          <main className="p-5 sm:p-8 max-w-6xl w-full space-y-6 animate-claude-reveal">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#2a1a4a]">
                Super Admin — Kesehatan Sistem &amp; Server
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Pemantauan performa server MongoDB, sinkronisasi nilai, dan hasil pengujian fungsional.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-3xl p-5 bg-emerald-50 border border-emerald-200 shadow-sm">
                <div className="text-xs font-semibold text-emerald-800">Uptime Server</div>
                <div className="text-3xl font-black text-emerald-800 mt-1">{health.uptimePct}</div>
                <div className="text-[11px] text-emerald-700 mt-1">Ping DB: {health.dbPingMs} ms</div>
              </div>
              <div className="rounded-3xl p-5 bg-blue-50 border border-blue-200 shadow-sm">
                <div className="text-xs font-semibold text-blue-800">Sinkronisasi Nilai</div>
                <div className="text-3xl font-black text-[#2a1a4a] mt-1">Normal</div>
                <div className="text-[11px] text-slate-600 mt-1">{health.dbStatus}</div>
              </div>
              <div className="rounded-3xl p-5 bg-white border border-slate-200 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Pelacakan Tangan</div>
                <div className="text-3xl font-black text-[#5b3fe0] mt-1">{health.avgFps} FPS</div>
                <div className="text-xs text-slate-600 mt-1">
                  Rata-rata respon kamera {health.avgLatencyMs} ms
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-[#2a1a4a]">
                    Tabel 4.1 — Hasil Black Box Testing
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                    11 / 11 Lulus (100%)
                  </span>
                </div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                      <th className="py-2 px-3 font-bold w-10">No</th>
                      <th className="py-2 px-3 font-bold">Skenario Uji Fungsional</th>
                      <th className="py-2 px-3 font-bold text-right">Hasil</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {BLACKBOX_ROWS.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3 font-mono font-bold text-slate-500">{idx + 1}</td>
                        <td className="py-2 px-3 text-slate-800">{row}</td>
                        <td className="py-2 px-3 text-right font-bold text-emerald-700">Valid</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="lg:col-span-5 bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-[#2a1a4a]">
                    Tabel 4.2 — Hasil State Transition Testing
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#5b3fe0] text-[10px] font-bold">
                    Transisi 100% Sesuai
                  </span>
                </div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                      <th className="py-2 px-2.5 font-bold">State Awal</th>
                      <th className="py-2 px-2.5 font-bold">Aksi / Pemicu</th>
                      <th className="py-2 px-2.5 font-bold">State Akhir</th>
                      <th className="py-2 px-2.5 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {STATE_TRANSITION_ROWS.map((r, i) => (
                      <tr key={i}>
                        <td className="py-2.5 px-2.5 font-semibold">{r.from}</td>
                        <td className="py-2.5 px-2.5 text-slate-600">{r.trigger}</td>
                        <td className="py-2.5 px-2.5 font-semibold">{r.to}</td>
                        <td className="py-2.5 px-2.5 font-bold text-emerald-700">{r.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Dasar Detail Jumlah Dokumen per Koleksi MongoDB Atlas */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm space-y-3 overflow-x-auto">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#5b3fe0]" />
                <h2 className="text-sm font-extrabold text-[#2a1a4a]">
                  Dasar Detail Koleksi MongoDB Atlas (Real-Time)
                </h2>
              </div>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                    <th className="py-2 px-3 font-bold">Koleksi MongoDB</th>
                    <th className="py-2 px-3 font-bold">Jumlah Dokumen</th>
                    <th className="py-2 px-3 font-bold">Fungsi &amp; Dasar Data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(details.collectionCounts || []).map((c: any) => (
                    <tr key={c.name}>
                      <td className="py-2.5 px-3 font-mono font-bold text-[#5b3fe0]">{c.name}</td>
                      <td className="py-2.5 px-3 font-mono font-extrabold text-[#2a1a4a]">{c.count}</td>
                      <td className="py-2.5 px-3 text-slate-600">{c.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </main>
        )}
      </div>

      {/* ===== MODAL DETAIL LENGKAP SISWA (SUPER ADMIN) ===== */}
      {(studentDetailModal || loadingStudentDetail) && (
        <div className="fixed inset-0 z-50 bg-[#1b0f4a]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-indigo-200 shadow-2xl w-full max-w-3xl max-h-[88vh] overflow-y-auto p-6 space-y-5">
            {loadingStudentDetail ? (
              <div className="py-16 text-center text-sm font-bold text-[#5b3fe0]">Memuat detail lengkap siswa dari MongoDB...</div>
            ) : (
              studentDetailModal && (
                <>
                  <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-xs font-bold uppercase text-[#5b3fe0]">Detail Lengkap Data Penelitian Siswa</span>
                      <h3 className="text-xl font-extrabold text-[#2a1a4a] mt-0.5">
                        {studentDetailModal.student?.nama || "-"} ({studentDetailModal.student?.nis})
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Kelas {studentDetailModal.student?.kelas || "-"} • {studentDetailModal.student?.sekolah || "SMP Negeri 8 Banda Aceh"} • Kode Kelas: {studentDetailModal.student?.classCode || "-"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStudentDetailModal(null)}
                      className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-2xl bg-indigo-50/70 border border-indigo-100">
                      <div className="text-[11px] font-bold text-slate-500">Pre-Test</div>
                      <div className="text-xl font-black text-[#2a1a4a]">{studentDetailModal.student?.preTestScore ?? "-"}</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-indigo-50/70 border border-indigo-100">
                      <div className="text-[11px] font-bold text-slate-500">Post-Test</div>
                      <div className="text-xl font-black text-[#5b3fe0]">{studentDetailModal.student?.postTestScore ?? "-"}</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                      <div className="text-[11px] font-bold text-emerald-700">N-Gain</div>
                      <div className="text-xl font-black text-emerald-700">
                        {studentDetailModal.student?.nGain ?? studentDetailModal.student?.learningGain ?? "-"}
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
                      <div className="text-[11px] font-bold text-amber-800">Nilai LKPD</div>
                      <div className="text-xl font-black text-amber-800">{studentDetailModal.student?.lkpdScore ?? "-"}</div>
                    </div>
                  </div>

                  {/* Riwayat Praktikum 3D */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#5b3fe0]">
                      Riwayat Praktikum Virtual Lab ({studentDetailModal.labActivities?.length || 0} Percobaan)
                    </h4>
                    {studentDetailModal.labActivities?.length ? (
                      <div className="space-y-2">
                        {studentDetailModal.labActivities.slice(0, 5).map((act: any, i: number) => {
                          const rawList =
                            Array.isArray(act.reagentSequence) && act.reagentSequence.length > 0
                              ? act.reagentSequence
                              : Array.isArray(act.selectedReagents) && act.selectedReagents.length > 0
                              ? act.selectedReagents
                              : Array.isArray(act.reagentsUsed)
                              ? act.reagentsUsed
                              : [];
                          const names = rawList
                            .map((r: any) => (typeof r === "string" ? r : r?.reagen || r?.nama || ""))
                            .filter(Boolean);
                          return (
                            <div key={i} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap justify-between gap-2">
                              <span className="font-bold text-[#2a1a4a]">
                                {names.length ? names.join(" + ") : "Campuran Lab"}
                              </span>
                              <span className="font-mono font-bold text-[#5b3fe0]">
                                pH {Number(act.simulatedPH ?? act.phResult ?? 7).toFixed(2)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">Belum ada riwayat praktikum tersimpan.</p>
                    )}
                  </div>

                  {/* Refleksi & LKPD */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#5b3fe0]">
                      Jawaban Refleksi &amp; Penilaian Guru
                    </h4>
                    {studentDetailModal.lkpd?.reflectionAnswers?.length ? (
                      <div className="space-y-1.5">
                        {studentDetailModal.lkpd.reflectionAnswers.map((r: any, idx: number) => (
                          <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                            <div className="font-bold text-[#2a1a4a]">{r.pertanyaan}</div>
                            <div className="text-[#5b3fe0] font-semibold mt-0.5">{r.jawaban}</div>
                          </div>
                        ))}
                        {studentDetailModal.lkpd.teacherFeedback && (
                          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                            <strong>Catatan Guru:</strong> {studentDetailModal.lkpd.teacherFeedback}
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">Belum ada refleksi tersimpan.</p>
                    )}
                  </div>
                </>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
