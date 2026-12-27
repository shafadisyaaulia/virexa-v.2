"use client";

import React, { useEffect, useMemo, useState } from "react";
import { 
  BarChart3, 
  Users, 
  Activity,
  ClipboardSignature, 
  Search, 
  SlidersHorizontal, 
  ArrowUpRight,
  UserCheck,
  RefreshCcw,
  GraduationCap,
  FlaskConical,
  Award,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Eye,
  ChevronLeft,
  ChevronRight,
  FileText,
  Clock,
  Sparkles,
  X,
  Database,
  Plus,
  Copy,
  Archive,
  KeyRound,
  FolderOpen
} from "lucide-react";

type ClassroomRecord = {
  _id: string;
  classCode: string;
  name: string;
  school: string;
  academicYear: string;
  isActive: boolean;
  studentCount?: number;
};

type StudentRecord = {
  _id: string;
  nis: string;
  nama: string;
  kelas?: string;
  sekolah?: string;
  stage: "identity" | "pre-test" | "materials" | "virtual-lab" | "post-test";
  status: "in-progress" | "awaiting-lkpd" | "completed";
  preTestScore?: number;
  postTestScore?: number;
  learningGain?: number;
  lkpdScore?: number;
  updatedAt?: string;
};

type StudentDetailData = {
  student: StudentRecord;
  preTest: any;
  postTest: any;
  labActivities: any[];
  lkpd: any;
  sessions: any[];
};

const stageLabel: Record<StudentRecord["stage"], string> = {
  identity: "Identitas",
  "pre-test": "Pre-Test",
  materials: "Materi",
  "virtual-lab": "Virtual Lab",
  "post-test": "Post-Test",
};

const stageOrder: StudentRecord["stage"][] = [
  "identity",
  "pre-test",
  "materials",
  "virtual-lab",
  "post-test",
];

export default function TeacherDashboard() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [kelasFilter, setKelasFilter] = useState("Semua");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [sortBy, setSortBy] = useState<"nama" | "pre" | "post" | "gain" | "lkpd">("nama");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal State
  const [selectedStudentForLkpd, setSelectedStudentForLkpd] = useState<StudentRecord | null>(null);
  const [inputNilai, setInputNilai] = useState("");
  const [inputFeedback, setInputFeedback] = useState("");
  const [saving, setSaving] = useState(false);

  // Detail Modal State
  const [detailStudentNis, setDetailStudentNis] = useState<string | null>(null);
  const [detailData, setDetailData] = useState<StudentDetailData | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // CSV Export State
  const [exportingType, setExportingType] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Kelola Kelas & Kode Akses State (Multi-Kelas & Multi-Tahun)
  const [classes, setClasses] = useState<ClassroomRecord[]>([]);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [showCreateClassForm, setShowCreateClassForm] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [newClassSchool, setNewClassSchool] = useState("SMP Negeri 8 Banda Aceh");
  const [newAcademicYear, setNewAcademicYear] = useState("2026/2027");
  const [newCustomCode, setNewCustomCode] = useState("");
  const [creatingClass, setCreatingClass] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const fetchClasses = async () => {
    setLoadingClasses(true);
    try {
      const res = await fetch("/api/teacher/classes?includeArchived=true", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setClasses(Array.isArray(data.classes) ? data.classes : []);
      }
    } catch {
      // silent
    } finally {
      setLoadingClasses(false);
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim() || creatingClass) return;
    setCreatingClass(true);
    try {
      const res = await fetch("/api/teacher/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newClassName.trim(),
          school: newClassSchool.trim(),
          academicYear: newAcademicYear.trim(),
          classCode: newCustomCode.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setExportNotice({ type: "error", text: data.error || "Gagal membuat kelas baru." });
        return;
      }
      setNewClassName("");
      setNewCustomCode("");
      setShowCreateClassForm(false);
      await fetchClasses();
      setExportNotice({ type: "success", text: data.message || "Kelas baru berhasil dibuat!" });
      setTimeout(() => setExportNotice(null), 5000);
    } catch {
      setExportNotice({ type: "error", text: "Gangguan koneksi saat membuat kelas." });
    } finally {
      setCreatingClass(false);
    }
  };

  const handleToggleClassActive = async (cls: ClassroomRecord) => {
    try {
      const res = await fetch("/api/teacher/classes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: cls._id, isActive: !cls.isActive }),
      });
      if (res.ok) {
        await fetchClasses();
        setExportNotice({
          type: "success",
          text: cls.isActive
            ? `Kelas ${cls.name} (${cls.academicYear}) diarsipkan. Kode tidak dapat dipakai siswa baru.`
            : `Kelas ${cls.name} (${cls.academicYear}) diaktifkan kembali.`,
        });
        setTimeout(() => setExportNotice(null), 4000);
      }
    } catch {
      // silent
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const fetchStudents = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/teacher/students", { cache: "no-store" });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal memuat data siswa");
        setStudents([]);
        return;
      }

      setStudents(Array.isArray(data.students) ? data.students : []);
    } catch (fetchError) {
      console.error(fetchError);
      setError("Terjadi kesalahan saat mengambil data siswa dari server database.");
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, []);

  // Buka detail siswa
  const openStudentDetail = async (nis: string) => {
    setDetailStudentNis(nis);
    setLoadingDetail(true);
    setDetailData(null);
    try {
      const res = await fetch(`/api/teacher/students/${nis}/detail`, { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setDetailData(data);
      } else {
        alert(data.error || "Gagal memuat detail siswa");
        setDetailStudentNis(null);
      }
    } catch (err) {
      alert("Terjadi gangguan koneksi saat mengambil detail siswa.");
      setDetailStudentNis(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Ringkasan Statistik Berdasarkan Data Database Aktual
  const ringkasan = useMemo(() => {
    const total = students.length;
    const selesai = students.filter((s) => s.status === "completed").length;
    const butuhLkpd = students.filter((s) => s.status === "awaiting-lkpd").length;
    const belumSelesai = total - selesai;

    const preScores = students
      .filter((s) => typeof s.preTestScore === "number")
      .map((s) => s.preTestScore as number);
    const avgPre = preScores.length
      ? (preScores.reduce((a, b) => a + b, 0) / preScores.length).toFixed(1)
      : "0.0";

    const postScores = students
      .filter((s) => typeof s.postTestScore === "number")
      .map((s) => s.postTestScore as number);
    const avgPost = postScores.length
      ? (postScores.reduce((a, b) => a + b, 0) / postScores.length).toFixed(1)
      : "0.0";

    const gains = students
      .filter((s) => typeof s.learningGain === "number")
      .map((s) => s.learningGain as number);
    const avgGain = gains.length
      ? (gains.reduce((a, b) => a + b, 0) / gains.length).toFixed(2)
      : "0.00";

    const lkpdScores = students
      .filter((s) => typeof s.lkpdScore === "number")
      .map((s) => s.lkpdScore as number);
    const avgLkpd = lkpdScores.length
      ? (lkpdScores.reduce((a, b) => a + b, 0) / lkpdScores.length).toFixed(1)
      : "0.0";

    return {
      total,
      selesai,
      belumSelesai,
      butuhLkpd,
      avgPre,
      avgPost,
      avgGain,
      avgLkpd,
    };
  }, [students]);

  const kelasOptions = useMemo(() => {
    const allKelas = students.map((s) => s.kelas || "-");
    return ["Semua", ...Array.from(new Set(allKelas)).filter(Boolean).sort()];
  }, [students]);

  const filteredAndSortedStudents = useMemo(() => {
    let result = students.filter((s) => {
      const matchQuery =
        s.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.nis.toLowerCase().includes(searchQuery.toLowerCase());
      const matchKelas = kelasFilter === "Semua" || (s.kelas || "-") === kelasFilter;
      const matchStatus =
        statusFilter === "Semua" ||
        (statusFilter === "completed" && s.status === "completed") ||
        (statusFilter === "awaiting-lkpd" && s.status === "awaiting-lkpd") ||
        (statusFilter === "in-progress" && s.status === "in-progress");

      return matchQuery && matchKelas && matchStatus;
    });

    result.sort((a, b) => {
      let valA: any = a.nama;
      let valB: any = b.nama;

      if (sortBy === "pre") {
        valA = a.preTestScore ?? -1;
        valB = b.preTestScore ?? -1;
      } else if (sortBy === "post") {
        valA = a.postTestScore ?? -1;
        valB = b.postTestScore ?? -1;
      } else if (sortBy === "gain") {
        valA = a.learningGain ?? -1;
        valB = b.learningGain ?? -1;
      } else if (sortBy === "lkpd") {
        valA = a.lkpdScore ?? -1;
        valB = b.lkpdScore ?? -1;
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [students, searchQuery, kelasFilter, statusFilter, sortBy, sortOrder]);

  const totalPages = Math.ceil(filteredAndSortedStudents.length / itemsPerPage) || 1;
  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedStudents.slice(start, start + itemsPerPage);
  }, [filteredAndSortedStudents, currentPage]);

  const handleSaveNilaiLkpd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForLkpd || !inputNilai || saving) return;

    setSaving(true);

    try {
      const res = await fetch(`/api/teacher/students/${selectedStudentForLkpd.nis}/lkpd`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          lkpdScore: Number(inputNilai),
          teacherFeedback: inputFeedback 
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal menyimpan nilai LKPD");
        return;
      }

      await fetchStudents();
      setSelectedStudentForLkpd(null);
      setInputNilai("");
      setInputFeedback("");
      setExportNotice({ type: "success", text: "Nilai LKPD berhasil disimpan dan status siswa diperbarui ke Selesai!" });
      setTimeout(() => setExportNotice(null), 4000);
    } catch (saveError) {
      console.error(saveError);
      setError("Terjadi kesalahan saat simpan nilai LKPD");
    } finally {
      setSaving(false);
    }
  };

  // Ekspor CSV
  const handleExportCSV = async (type: string, label: string) => {
    setShowExportMenu(false);
    setExportingType(type);
    setExportNotice(null);

    try {
      const queryParams = new URLSearchParams({
        type,
        kelas: kelasFilter !== "Semua" ? kelasFilter : "",
      });

      const res = await fetch(`/api/teacher/export-csv?${queryParams.toString()}`);
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || "Gagal menghasilkan file CSV");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `VIREXA_${type}_${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setExportNotice({
        type: "success",
        text: `File CSV "${label}" berhasil diunduh dan siap dibuka di Microsoft Excel!`,
      });
    } catch (err: any) {
      console.error(err);
      setExportNotice({
        type: "error",
        text: err.message || "Data belum dapat diekspor. Silakan coba kembali.",
      });
    } finally {
      setExportingType(null);
      setTimeout(() => setExportNotice(null), 6000);
    }
  };

  const stageProgress = (stage: StudentRecord["stage"]) => {
    const activeIndex = stageOrder.indexOf(stage);
    return stageOrder.map((item, idx) => ({
      key: item,
      done: idx <= activeIndex,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      
      {/* 1. TOP NAVBAR */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 backdrop-blur px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img 
            src="/images/virexa-logo.png" 
            alt="VIREXA Logo" 
            className="h-10 w-auto object-contain" 
          />
          <span className="ml-2 px-2.5 py-0.5 text-xs font-bold bg-indigo-50 text-indigo-700 rounded-full border border-indigo-200">
            Portal Guru & Peneliti S1
          </span>
        </div>

        {/* Menu Ekspor CSV & Profil */}
        <div className="flex items-center gap-2.5">
          {/* Tombol Unduh Diagram ERD */}
          <a
            href="/erd.html"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs px-3.5 py-2 rounded-xl border border-indigo-200 transition-all shadow-sm"
            title="Buka dan Unduh Gambar Diagram ERD (PNG / SVG)"
          >
            <Database className="w-4 h-4 text-indigo-600" />
            <span className="hidden sm:inline">Unduh Diagram ERD</span>
          </a>

          {/* Tombol Ekspor CSV Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              disabled={Boolean(exportingType)}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{exportingType ? "Menyiapkan CSV..." : "Ekspor CSV Penelitian"}</span>
            </button>

            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2 border-b border-slate-100">
                  <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                    Pilih Format Data CSV
                  </span>
                  <p className="text-[10px] text-slate-500">Format UTF-8 BOM ramah Microsoft Excel</p>
                </div>
                
                <div className="py-1 space-y-0.5">
                  <button
                    onClick={() => handleExportCSV("rekap_seluruh_siswa", "Rekap Seluruh Siswa")}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-indigo-50 hover:text-indigo-700 flex items-center justify-between transition-colors"
                  >
                    <span>1. Rekap Nilai Seluruh Siswa</span>
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  <button
                    onClick={() => handleExportCSV("hasil_pre_test", "Hasil Pre-Test")}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-blue-50 hover:text-blue-700 flex items-center justify-between transition-colors"
                  >
                    <span>2. Hasil Pre-Test Siswa</span>
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  <button
                    onClick={() => handleExportCSV("hasil_post_test", "Hasil Post-Test")}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-emerald-50 hover:text-emerald-700 flex items-center justify-between transition-colors"
                  >
                    <span>3. Hasil Post-Test Siswa</span>
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  <button
                    onClick={() => handleExportCSV("analisis_n_gain", "Analisis N-Gain")}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-purple-50 hover:text-purple-700 flex items-center justify-between transition-colors"
                  >
                    <span>4. Analisis N-Gain Hake</span>
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  <button
                    onClick={() => handleExportCSV("hasil_lkpd", "Hasil LKPD")}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-amber-50 hover:text-amber-700 flex items-center justify-between transition-colors"
                  >
                    <span>5. Hasil Lembar LKPD</span>
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  <button
                    onClick={() => handleExportCSV("aktivitas_virtual_lab", "Aktivitas Virtual Lab")}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-cyan-50 hover:text-cyan-700 flex items-center justify-between transition-colors"
                  >
                    <span>6. Aktivitas Virtual Lab 3D</span>
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  <button
                    onClick={() => handleExportCSV("data_lengkap_penelitian", "Master Data Penelitian")}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-indigo-900 bg-indigo-50/70 hover:bg-indigo-100 flex items-center justify-between transition-colors"
                  >
                    <span>7. Master Lengkap Penelitian S1</span>
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  </button>
                  <a
                    href="/student/dataset-recording"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-teal-50 hover:text-teal-800 flex items-center justify-between transition-colors border-t border-slate-100"
                  >
                    <span>8. Unduh Dataset Foto Gestur (.ZIP)</span>
                    <Download className="w-3.5 h-3.5 text-teal-600" />
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-100">
            G
          </div>
        </div>
      </header>

      {/* 2. NOTIFIKASI EKSPOR / SISTEM */}
      {exportNotice && (
        <div className={`px-6 py-3 text-xs font-semibold flex items-center justify-between border-b ${
          exportNotice.type === "success" 
            ? "bg-emerald-50 text-emerald-800 border-emerald-200" 
            : "bg-rose-50 text-rose-800 border-rose-200"
        }`}>
          <div className="flex items-center gap-2">
            {exportNotice.type === "success" ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
            <span>{exportNotice.text}</span>
          </div>
          <button onClick={() => setExportNotice(null)} className="text-slate-500 hover:text-slate-800">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3. MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        
        {/* BANNER JUDUL */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
              Evaluasi Pembelajaran & Penelitian VIREXA
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Kelola beberapa kelas per tahun ajaran, bagikan kode akses kelas, dan pantau hasil belajar secara real-time.
            </p>
          </div>
          <button
            onClick={() => { fetchStudents(); fetchClasses(); }}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            <span>Segarkan Data</span>
          </button>
        </div>

        {/* PANEL KELOLA KELAS & KODE AKSES SISWA (MULTI-KELAS & MULTI-TAHUN) */}
        <section className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 md:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                <FolderOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Kelola Kelas & Kode Akses Praktikum
                </h2>
                <p className="text-xs text-slate-500">
                  Buat kode unik untuk setiap kelas dan tahun ajaran. Siswa cukup memasukkan kode kelas dari guru untuk bergabung.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateClassForm((v) => !v)}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>{showCreateClassForm ? "Tutup Form" : "Buat Kelas Baru"}</span>
            </button>
          </div>

          {showCreateClassForm && (
            <form
              onSubmit={handleCreateClass}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4"
            >
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Nama Kelas *</label>
                <input
                  type="text"
                  required
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Contoh: VIII-A"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Tahun Ajaran *</label>
                <input
                  type="text"
                  required
                  value={newAcademicYear}
                  onChange={(e) => setNewAcademicYear(e.target.value)}
                  placeholder="2026/2027"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Sekolah</label>
                <input
                  type="text"
                  value={newClassSchool}
                  onChange={(e) => setNewClassSchool(e.target.value)}
                  placeholder="SMP Negeri 8 Banda Aceh"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Kode Kelas (Opsional)</label>
                <input
                  type="text"
                  value={newCustomCode}
                  onChange={(e) => setNewCustomCode(e.target.value.toUpperCase())}
                  placeholder="Otomatis jika kosong"
                  className="w-full px-3 py-2 text-xs font-mono uppercase rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={creatingClass}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition-all disabled:opacity-50"
                >
                  {creatingClass ? "Menyimpan..." : "Simpan Kelas"}
                </button>
              </div>
            </form>
          )}

          {loadingClasses ? (
            <div className="text-xs text-slate-400 py-4 text-center">Memuat daftar kelas...</div>
          ) : classes.length === 0 ? (
            <div className="text-xs text-slate-500 bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-4 text-center">
              Belum ada kelas khusus dibuat. Klik <strong>&ldquo;Buat Kelas Baru&rdquo;</strong> untuk membuat kode akses kelas (misalnya <code>VIII-A</code>, <code>VIII-B</code>) yang bisa dipakai siswa di kelas masing-masing.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {classes.map((cls) => (
                <div
                  key={cls._id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                    cls.isActive
                      ? "bg-white border-slate-200 hover:border-indigo-300 shadow-sm"
                      : "bg-slate-50 border-slate-200 opacity-70"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-black text-slate-900">Kelas {cls.name}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          cls.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
                        }`}>
                          {cls.isActive ? "Aktif" : "Arsip"}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {cls.school} • TA {cls.academicYear}
                      </p>
                    </div>
                    <span className="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[10px] font-extrabold">
                      {cls.studentCount ?? 0} Siswa
                    </span>
                  </div>

                  {/* Kode Akses Kelas */}
                  <div className="flex items-center justify-between bg-slate-900 text-white px-3 py-2 rounded-xl">
                    <div className="flex items-center gap-2">
                      <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                      <span className="font-mono text-xs font-black tracking-wider">{cls.classCode}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(cls.classCode)}
                      className="text-[10px] font-bold px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 flex items-center gap-1 transition-colors"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedCode === cls.classCode ? "Tersalin!" : "Salin"}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setKelasFilter(cls.name);
                        setCurrentPage(1);
                      }}
                      className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800"
                    >
                      Filter Siswa Kelas Ini →
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleClassActive(cls)}
                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
                    >
                      <Archive className="w-3 h-3" />
                      <span>{cls.isActive ? "Arsipkan" : "Aktifkan"}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* PEMBERITAHUAN GURU: PUSAT DATA TERSIMPAN DAN DAPAT DIUNDUH KAPAN SAJA */}
        <div className="bg-gradient-to-r from-indigo-900 to-[#3B368A] text-white p-5 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <Database className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black">Pusat Data Penelitian &amp; Evaluasi Siswa VIREXA</h2>
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[9.5px] font-black px-2 py-0.5 rounded-full">
                  MongoDB Single Source of Truth
                </span>
              </div>
              <p className="text-xs text-indigo-200 mt-1 max-w-3xl leading-relaxed">
                Seluruh aktivitas praktikum dari ~20 siswa (Identitas, Pre-Test, Reagen Lab, Uji Lakmus, Organ Tubuh, LKPD, Post-Test, &amp; N-Gain) <strong>otomatis tersimpan secara terpusat di server database MongoDB</strong>. Guru tidak perlu mengambil data dari laptop siswa satu per satu; data dapat dipantau, dinilai, dan diekspor ke file CSV kapan saja (selama atau setelah praktikum selesai).
              </p>
            </div>
          </div>
        </div>

        {/* 4. KARTU STATISTIK LENGKAP PENELITIAN */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-bold uppercase">Total Siswa</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-black text-slate-900">{ringkasan.total}</span>
              <span className="text-xs text-slate-400">anak</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-bold uppercase">Selesai Lengkap</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-black text-emerald-600">{ringkasan.selesai}</span>
              <span className="text-xs text-slate-400">siswa</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-bold uppercase">Rata Pre-Test</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-black text-blue-600">{ringkasan.avgPre}</span>
              <span className="text-xs text-slate-400">/ 100</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-bold uppercase">Rata Post-Test</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-black text-emerald-600">{ringkasan.avgPost}</span>
              <span className="text-xs text-slate-400">/ 100</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-bold uppercase">Rata N-Gain</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-black text-violet-600">{ringkasan.avgGain}</span>
              <span className="text-xs text-slate-400">Hake</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-bold uppercase">Rata Nilai LKPD</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-black text-amber-600">{ringkasan.avgLkpd}</span>
              <span className="text-xs text-slate-400">/ 100</span>
            </div>
          </div>
        </div>

        {/* 5. TABEL DATA SISWA, FILTER, SEARCH, SORT */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          
          {/* Baris Kontrol Filter & Search */}
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
            {/* Input Pencarian */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Cari Nama atau NIS..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            {/* Filter Kelas, Status, dan Pengurutan */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={kelasFilter}
                onChange={(e) => {
                  setKelasFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none"
              >
                {kelasOptions.map((k) => (
                  <option key={k} value={k}>
                    {k === "Semua" ? "Semua Kelas" : `Kelas ${k}`}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none"
              >
                <option value="Semua">Semua Status</option>
                <option value="completed">Selesai Lengkap</option>
                <option value="awaiting-lkpd">Menunggu Nilai LKPD</option>
                <option value="in-progress">Sedang Belajar</option>
              </select>

              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [b, o] = e.target.value.split("-") as [any, any];
                  setSortBy(b);
                  setSortOrder(o);
                }}
                className="px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none"
              >
                <option value="nama-asc">Nama (A-Z)</option>
                <option value="nama-desc">Nama (Z-A)</option>
                <option value="post-desc">Nilai Post-Test Tertinggi</option>
                <option value="gain-desc">N-Gain Tertinggi</option>
                <option value="pre-asc">Pre-Test Terendah</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="px-5 py-3 text-xs text-red-600 bg-red-50 border-y border-red-100">{error}</div>
          )}

          {loading && (
            <div className="px-5 py-8 text-xs text-slate-500 flex items-center justify-center gap-2">
              <Activity className="h-4 w-4 animate-pulse text-indigo-600" /> Memuat data penelitian siswa dari MongoDB...
            </div>
          )}

          {/* Tabel Rekap */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-extrabold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th className="px-4 py-3.5">No</th>
                  <th className="px-4 py-3.5">Siswa</th>
                  <th className="px-4 py-3.5">Kelas</th>
                  <th className="px-4 py-3.5">Tahap Belajar</th>
                  <th className="px-4 py-3.5 text-center">Pre-Test</th>
                  <th className="px-4 py-3.5 text-center">Post-Test</th>
                  <th className="px-4 py-3.5 text-center">N-Gain</th>
                  <th className="px-4 py-3.5 text-center">Nilai LKPD</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {paginatedStudents.map((student, idx) => (
                  <tr key={student.nis} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5 text-slate-400 font-bold">
                      {(currentPage - 1) * itemsPerPage + idx + 1}
                    </td>
                    <td className="px-4 py-3.5">
                      <div>
                        <p className="font-bold text-slate-900">{student.nama}</p>
                        <p className="text-[10px] text-slate-400 font-mono">NIS: {student.nis}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{student.kelas || "-"}</td>
                    <td className="px-4 py-3.5 min-w-[170px]">
                      <p className="text-[11px] font-bold text-slate-700 mb-1.5">{stageLabel[student.stage]}</p>
                      <div className="flex items-center gap-1">
                        {stageProgress(student.stage).map((item) => (
                          <span
                            key={`${student.nis}-${item.key}`}
                            className={`h-2 w-2 rounded-full ${item.done ? "bg-indigo-500" : "bg-slate-200"}`}
                            title={stageLabel[item.key]}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold text-blue-600 bg-blue-50/20">
                      {student.preTestScore ?? "-"}
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold text-emerald-600 bg-emerald-50/20">
                      {student.postTestScore ?? "-"}
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold text-violet-600 bg-violet-50/20">
                      {typeof student.learningGain === "number" ? student.learningGain.toFixed(2) : "-"}
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold">
                      {typeof student.lkpdScore === "number" ? (
                        <span className="text-slate-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          {student.lkpdScore}
                        </span>
                      ) : (
                        <span className="text-slate-300 italic text-[11px]">Belum Diisi</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        student.status === "completed"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : student.status === "awaiting-lkpd"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}>
                        {student.status === "completed"
                          ? "✓ Selesai"
                          : student.status === "awaiting-lkpd"
                            ? "⏳ Butuh LKPD"
                            : "Proses"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-1">
                      <button
                        onClick={() => openStudentDetail(student.nis)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1.5 rounded-lg transition-colors"
                        title="Lihat detail lengkap observasi, tes, dan LKPD"
                      >
                        <Eye className="w-3 h-3 text-indigo-600" />
                        <span>Detail</span>
                      </button>

                      <button 
                        onClick={() => {
                          setSelectedStudentForLkpd(student);
                          setInputNilai(student.lkpdScore?.toString() || "");
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-2.5 py-1.5 rounded-lg transition-colors border border-indigo-200"
                        title="Beri nilai lembar kerja LKPD"
                      >
                        <span>Nilai LKPD</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}

                {!loading && filteredAndSortedStudents.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-6 py-12 text-center text-slate-400">
                      Tidak ada data siswa yang cocok dengan filter atau pencarian saat ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Baris Pagination */}
          <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/40 text-xs">
            <span className="text-slate-500 font-medium">
              Menampilkan {paginatedStudents.length} dari {filteredAndSortedStudents.length} siswa
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-slate-700 font-bold">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

      </main>

      {/* 6. MODAL DETAIL EVALUASI SISWA */}
      {detailStudentNis && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Detail Evaluasi Siswa: {detailData?.student.nama || detailStudentNis}
                </h3>
                <p className="text-xs text-slate-500">
                  NIS: {detailStudentNis} • Kelas: {detailData?.student.kelas || "-"} • Sekolah: {detailData?.student.sekolah || "-"}
                </p>
              </div>
              <button
                onClick={() => setDetailStudentNis(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingDetail ? (
              <div className="py-12 flex flex-col items-center justify-center text-xs text-slate-500 gap-2">
                <Activity className="w-6 h-6 animate-pulse text-indigo-600" />
                <span>Mengambil riwayat lengkap siswa dari MongoDB...</span>
              </div>
            ) : detailData ? (
              <div className="space-y-4 text-xs">
                {/* Rangkuman Nilai Akademik */}
                <div className="grid grid-cols-4 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <div className="text-center">
                    <span className="text-[10px] text-slate-400 block font-bold">Pre-Test</span>
                    <span className="text-base font-black text-blue-600">{detailData.student.preTestScore ?? "-"}</span>
                  </div>
                  <div className="text-center">
                    <span className="text-[10px] text-slate-400 block font-bold">Post-Test</span>
                    <span className="text-base font-black text-emerald-600">{detailData.student.postTestScore ?? "-"}</span>
                  </div>
                  <div className="text-center">
                    <span className="text-[10px] text-slate-400 block font-bold">N-Gain</span>
                    <span className="text-base font-black text-violet-600">
                      {typeof detailData.student.learningGain === "number" ? detailData.student.learningGain.toFixed(2) : "-"}
                    </span>
                  </div>
                  <div className="text-center">
                    <span className="text-[10px] text-slate-400 block font-bold">LKPD</span>
                    <span className="text-base font-black text-amber-600">{detailData.student.lkpdScore ?? "-"}</span>
                  </div>
                </div>

                {/* Riwayat Eksperimen Virtual Lab */}
                <div className="border border-slate-200 rounded-2xl p-3.5 space-y-2">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <FlaskConical className="w-4 h-4 text-indigo-600" />
                    <span>Aktivitas Praktikum Kimia Virtual</span>
                  </h4>
                  {detailData.labActivities.length > 0 ? (
                    detailData.labActivities.map((lab: any, i: number) => (
                      <div key={i} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-1">
                        <div className="flex justify-between font-bold">
                          <span>Sesi: {lab.sessionId}</span>
                          <span className="text-emerald-600">pH Terukur: {lab.simulatedPH}</span>
                        </div>
                        <p className="text-[11px] text-slate-600">
                          Reagen: {(lab.selectedReagents || []).map((r: any) => r.nama).join(", ")}
                        </p>
                        <div className="flex gap-3 text-[10px] text-slate-500 pt-1">
                          <span>Email Gigi: {lab.organResponses?.gigiHealth}%</span>
                          <span>Dinding Lambung: {lab.organResponses?.lambungHealth}%</span>
                          <span>Ginjal: {lab.organResponses?.ginjalHealth}%</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400 italic">Belum ada catatan aktivitas lab tercatat.</p>
                  )}
                </div>

                {/* Catatan Lembar LKPD */}
                <div className="border border-slate-200 rounded-2xl p-3.5 space-y-2">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-amber-600" />
                    <span>Catatan LKPD & Refleksi</span>
                  </h4>
                  {detailData.lkpd ? (
                    <div className="space-y-1.5">
                      <p className="text-slate-700">
                        Status Pengumpulan: <strong className="text-slate-900">{detailData.lkpd.submissionStatus}</strong>
                      </p>
                      {detailData.lkpd.teacherFeedback && (
                        <p className="p-2 bg-amber-50 rounded-xl text-amber-900 text-[11px] border border-amber-200">
                          Feedback Guru: {detailData.lkpd.teacherFeedback}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-slate-400 italic">Siswa belum mengumpulkan lembar LKPD.</p>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* 7. MODAL INPUT NILAI LKPD */}
      {selectedStudentForLkpd && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Input Nilai LKPD Siswa</h3>
              <p className="text-slate-500 text-xs mt-0.5">
                Masukkan nilai evaluasi LKPD untuk: <strong className="text-slate-800">{selectedStudentForLkpd.nama}</strong> ({selectedStudentForLkpd.nis})
              </p>
            </div>
            
            <form onSubmit={handleSaveNilaiLkpd} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  Skor Nilai LKPD (0 - 100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  placeholder="Contoh: 85"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 text-sm font-bold"
                  value={inputNilai}
                  onChange={(e) => setInputNilai(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  Catatan / Masukan Guru (Opsional)
                </label>
                <textarea
                  placeholder="Contoh: Pengamatan kertas lakmus dan interpretasi asam basa sangat cermat."
                  rows={3}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 text-xs"
                  value={inputFeedback}
                  onChange={(e) => setInputFeedback(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedStudentForLkpd(null);
                    setInputNilai("");
                    setInputFeedback("");
                  }}
                  className="flex-1 py-2.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-colors disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan Nilai & Selesaikan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
