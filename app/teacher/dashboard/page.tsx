"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  LayoutGrid,
  GraduationCap,
  ClipboardCheck,
  FileSpreadsheet,
  FlaskConical,
  Plus,
  Download,
  Copy,
  Check,
  Search,
  Archive,
  RefreshCcw,
  ArrowLeft,
  ArrowRight,
  LogOut,
  Upload,
  Eye,
  X,
  CheckCircle2,
  AlertCircle,
  User,
} from "lucide-react";

type TeacherTab = "progres" | "kelas" | "lkpd" | "roster" | "profil";

type StudentRecord = {
  _id: string;
  nis: string;
  nama: string;
  kelas?: string;
  sekolah?: string;
  classCode?: string;
  academicYear?: string;
  stage: "identity" | "pre-test" | "materials" | "virtual-lab" | "post-test";
  status: "in-progress" | "awaiting-lkpd" | "completed";
  preTestScore?: number;
  postTestScore?: number;
  learningGain?: number;
  lkpdScore?: number;
  updatedAt?: string;
};

type ClassroomRecord = {
  _id: string;
  classCode: string;
  name: string;
  school: string;
  academicYear: string;
  isActive: boolean;
  studentCount?: number;
};

type StudentDetailData = {
  student: StudentRecord;
  preTest: any;
  postTest: any;
  labActivities: any[];
  lkpd: any;
  sessions: any[];
};

export default function TeacherDashboardPage() {
  const router = useRouter();
  const { data: session } = useSession();

  const [activeTab, setActiveTab] = useState<TeacherTab>("progres");
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [classes, setClasses] = useState<ClassroomRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClassCode, setSelectedClassCode] = useState<string>("ALL");

  // Quick LKPD Grading
  const [activeLkpdStudent, setActiveLkpdStudent] = useState<StudentRecord | null>(null);
  const [activeLkpdDetail, setActiveLkpdDetail] = useState<StudentDetailData | null>(null);
  const [loadingLkpdDetail, setLoadingLkpdDetail] = useState(false);
  const [lkpdInputScore, setLkpdInputScore] = useState("");
  const [lkpdInputFeedback, setLkpdInputFeedback] = useState("");
  const [savingLkpd, setSavingLkpd] = useState(false);

  // Create Class Form
  const [newClassName, setNewClassName] = useState("");
  const [newAcademicYear, setNewAcademicYear] = useState("2026/2027");
  const [newClassSchool, setNewClassSchool] = useState("SMP Negeri 8 Banda Aceh");
  const [newCustomCode, setNewCustomCode] = useState("");
  const [creatingClass, setCreatingClass] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // CSV Export Dropdown
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [exportingType, setExportingType] = useState<string | null>(null);

  // Detail Modal
  const [detailModalData, setDetailModalData] = useState<StudentDetailData | null>(null);
  const [loadingDetailModal, setLoadingDetailModal] = useState(false);

  // Roster CSV Import
  const [rosterCsvText, setRosterCsvText] = useState("");
  const [importingRoster, setImportingRoster] = useState(false);
  const [importTargetClassCode, setImportTargetClassCode] = useState("");

  // Profil Guru
  const [profileName, setProfileName] = useState("");
  const [profileSchool, setProfileSchool] = useState("SMP Negeri 8 Banda Aceh");
  const [profileEmail, setProfileEmail] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const showToast = (type: "success" | "error", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4500);
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [stRes, clsRes, profRes] = await Promise.all([
        fetch("/api/teacher/students", { cache: "no-store" }),
        fetch("/api/teacher/classes?includeArchived=true", { cache: "no-store" }),
        fetch("/api/teacher/profile", { cache: "no-store" }),
      ]);
      if (stRes.ok) {
        const stData = await stRes.json();
        const list: StudentRecord[] = Array.isArray(stData.students) ? stData.students : [];
        setStudents(list);
        if (!activeLkpdStudent && list.length > 0) {
          const awaiting = list.find((s) => s.status === "awaiting-lkpd") || list[0];
          loadStudentForLkpd(awaiting);
        }
      }
      if (clsRes.ok) {
        const clsData = await clsRes.json();
        const clsList: ClassroomRecord[] = Array.isArray(clsData.classes) ? clsData.classes : [];
        setClasses(clsList);
        if (!importTargetClassCode && clsList.length > 0) {
          const firstActive = clsList.find((c) => c.isActive) || clsList[0];
          setImportTargetClassCode(firstActive.classCode);
        }
      }
      if (profRes.ok) {
        const profData = await profRes.json();
        if (profData?.profile) {
          setProfileName(profData.profile.name || "");
          setProfileSchool(profData.profile.school || "SMP Negeri 8 Banda Aceh");
          setProfileEmail(profData.profile.email || "");
        }
      }
    } catch {
      showToast("error", "Gagal memuat data dari server database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadStudentForLkpd = async (st: StudentRecord) => {
    setActiveLkpdStudent(st);
    setLkpdInputScore(typeof st.lkpdScore === "number" ? String(st.lkpdScore) : "");
    setLkpdInputFeedback("");
    setLoadingLkpdDetail(true);
    try {
      const res = await fetch(`/api/teacher/students/${st.nis}/detail`, { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setActiveLkpdDetail(d);
        if (d?.lkpd?.teacherFeedback) setLkpdInputFeedback(d.lkpd.teacherFeedback);
      } else {
        setActiveLkpdDetail(null);
      }
    } catch {
      setActiveLkpdDetail(null);
    } finally {
      setLoadingLkpdDetail(false);
    }
  };

  const openDetailModal = async (nis: string) => {
    setLoadingDetailModal(true);
    try {
      const res = await fetch(`/api/teacher/students/${nis}/detail`, { cache: "no-store" });
      if (res.ok) {
        setDetailModalData(await res.json());
      }
    } finally {
      setLoadingDetailModal(false);
    }
  };

  const filteredStudents = useMemo(() => {
    const selectedCls = classes.find((c) => c.classCode === selectedClassCode);
    return students.filter((s) => {
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        s.nama.toLowerCase().includes(q) ||
        s.nis.toLowerCase().includes(q);
      const matchClass =
        selectedClassCode === "ALL" ||
        (s.classCode && s.classCode.toUpperCase() === selectedClassCode.toUpperCase()) ||
        (selectedCls && s.kelas?.toLowerCase() === selectedCls.name.toLowerCase());
      return matchSearch && matchClass;
    });
  }, [students, searchQuery, selectedClassCode, classes]);

  const kpi = useMemo(() => {
    const total = filteredStudents.length;
    const selesaiLab = filteredStudents.filter(
      (s) => s.status === "completed" || s.status === "awaiting-lkpd" || s.stage === "post-test"
    ).length;
    const menungguLkpd = filteredStudents.filter((s) => typeof s.lkpdScore !== "number").length;
    const preScores = filteredStudents
      .map((s) => s.preTestScore)
      .filter((v): v is number => typeof v === "number");
    const postScores = filteredStudents
      .map((s) => s.postTestScore)
      .filter((v): v is number => typeof v === "number");
    const avgPre = preScores.length
      ? preScores.reduce((a, b) => a + b, 0) / preScores.length
      : 0;
    const avgPost = postScores.length
      ? postScores.reduce((a, b) => a + b, 0) / postScores.length
      : 0;
    return {
      total,
      selesaiLab,
      labPct: total ? ((selesaiLab / total) * 100).toFixed(1) : "0.0",
      menungguLkpd,
      avgPost: avgPost.toFixed(1),
      delta: (avgPost - avgPre).toFixed(1),
    };
  }, [filteredStudents]);

  const handleSaveLkpd = async (goNext = false) => {
    if (!activeLkpdStudent || !lkpdInputScore || savingLkpd) return;
    setSavingLkpd(true);
    try {
      const res = await fetch(`/api/teacher/students/${activeLkpdStudent.nis}/lkpd`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lkpdScore: Number(lkpdInputScore),
          teacherFeedback: lkpdInputFeedback,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showToast("error", err.error || "Gagal menyimpan nilai LKPD.");
        return;
      }
      showToast("success", `Nilai LKPD ${activeLkpdStudent.nama} (${lkpdInputScore}) berhasil disimpan!`);
      await fetchAll();

      if (goNext) {
        const idx = filteredStudents.findIndex((s) => s.nis === activeLkpdStudent.nis);
        const nextSt = filteredStudents[idx + 1] || filteredStudents[0];
        if (nextSt && nextSt.nis !== activeLkpdStudent.nis) {
          loadStudentForLkpd(nextSt);
        }
      }
    } catch {
      showToast("error", "Gangguan koneksi saat menyimpan nilai LKPD.");
    } finally {
      setSavingLkpd(false);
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
          academicYear: newAcademicYear.trim(),
          school: newClassSchool.trim(),
          classCode: newCustomCode.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Gagal membuat kelas baru.");
        return;
      }
      setNewClassName("");
      setNewCustomCode("");
      await fetchAll();
      showToast("success", data.message || "Kelas baru berhasil dibuat!");
    } catch {
      showToast("error", "Gagal menghubungi server.");
    } finally {
      setCreatingClass(false);
    }
  };

  const handleToggleClassArchive = async (cls: ClassroomRecord) => {
    const res = await fetch("/api/teacher/classes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: cls._id, isActive: !cls.isActive }),
    });
    if (res.ok) {
      await fetchAll();
      showToast(
        "success",
        cls.isActive ? `Kelas ${cls.name} diarsipkan.` : `Kelas ${cls.name} diaktifkan kembali.`
      );
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleExportExcel = async () => {
    setShowExportMenu(false);
    setExportingType("excel");
    try {
      const selectedCls = classes.find((c) => c.classCode === selectedClassCode);
      const q = new URLSearchParams();
      if (selectedCls?.name) q.set("kelas", selectedCls.name);
      if (selectedCls?.academicYear) q.set("tahun", selectedCls.academicYear);
      const res = await fetch(`/api/teacher/export-excel?${q.toString()}`);
      if (!res.ok) throw new Error("Gagal membuat file Excel.");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      const kelasSlug = selectedCls?.name ? selectedCls.name.replace(/\s+/g, "_") : "Semua_Kelas";
      const dateSlug = new Date().toISOString().split("T")[0];
      a.href = url;
      a.download = `VIREXA_Hasil_Penelitian_${kelasSlug}_${dateSlug}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast("success", `Excel 7-Sheet (${kelasSlug}, ${dateSlug}) berhasil diunduh!`);
    } catch (err: any) {
      showToast("error", err?.message || "Gagal mengunduh Excel.");
    } finally {
      setExportingType(null);
    }
  };

  const handleExportCSV = async (type: string, label: string) => {
    setShowExportMenu(false);
    setExportingType(type);
    try {
      const selectedCls = classes.find((c) => c.classCode === selectedClassCode);
      const q = new URLSearchParams({
        type,
        kelas: selectedCls?.name || "",
      });
      const res = await fetch(`/api/teacher/export-csv?${q.toString()}`);
      if (!res.ok) throw new Error("Gagal mengunduh CSV.");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `VIREXA_${type}_${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast("success", `CSV "${label}" berhasil diunduh!`);
    } catch (err: any) {
      showToast("error", err?.message || "Gagal ekspor CSV.");
    } finally {
      setExportingType(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim() || savingProfile) return;
    setSavingProfile(true);
    try {
      const res = await fetch("/api/teacher/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profileName.trim(), school: profileSchool.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Gagal memperbarui profil.");
        return;
      }
      showToast("success", data.message || "Profil guru berhasil diperbarui.");
      await fetchAll();
    } catch {
      showToast("error", "Gangguan koneksi saat menyimpan profil.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleImportRoster = async () => {
    if (!rosterCsvText.trim() || importingRoster) return;
    if (!importTargetClassCode) {
      showToast("error", "Pilih Kelas Tujuan terlebih dahulu sebelum mengimpor daftar siswa.");
      return;
    }
    setImportingRoster(true);
    try {
      const lines = rosterCsvText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const rows = lines
        .filter((l, i) => !(i === 0 && l.toLowerCase().includes("nis")))
        .map((line) => {
          const parts = line.split(/[,;\t]+/).map((p) => p.trim());
          return {
            nis: parts[0] || "",
            nama: parts[1] || "",
            kelas: parts[2] || "",
            sekolah: parts[3] || profileSchool || "SMP Negeri 8 Banda Aceh",
          };
        })
        .filter((r) => r.nis && r.nama);

      const res = await fetch("/api/teacher/roster/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classCode: importTargetClassCode, rows }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Gagal mengimpor daftar siswa.");
        return;
      }
      setRosterCsvText("");
      showToast("success", data.message || `Berhasil mengimpor ${rows.length} siswa!`);
      await fetchAll();
    } catch {
      showToast("error", "Gagal mengimpor data daftar siswa.");
    } finally {
      setImportingRoster(false);
    }
  };

  const activeClassCount = classes.filter((c) => c.isActive).length;
  const activeClassObj = classes.find((c) => c.classCode === selectedClassCode);
  const teacherDisplayName = profileName || session?.user?.name || "Guru IPA";
  const teacherInitial = teacherDisplayName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#f6f5fc] text-[#1e1b4b] flex font-sans antialiased">
      {/* ===== SIDEBAR KIRI VIREXA ===== */}
      <aside className="w-64 bg-[#2a1a4a] text-white hidden md:flex flex-col justify-between p-5 shrink-0 sticky top-0 h-screen shadow-xl">
        <div className="space-y-7">
          <div className="flex items-center justify-between px-1">
            <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1.5 shadow-sm">
              <img src="/images/virexa-logo.png" alt="VIREXA" className="h-7 w-auto object-contain" />
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffd23f]">Guru</span>
          </div>

          <nav className="space-y-1.5">
            {(
              [
                { id: "progres", label: "Progres Siswa", icon: LayoutGrid },
                { id: "kelas", label: "Kelola Kelas", icon: GraduationCap },
                { id: "lkpd", label: "Penilaian LKPD", icon: ClipboardCheck },
                { id: "roster", label: "Impor Daftar Siswa", icon: FileSpreadsheet },
                { id: "profil", label: "Profil Saya", icon: User },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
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

            <button
              type="button"
              onClick={() => router.push("/student/virtual-lab")}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-white/75 hover:bg-white/10 hover:text-white transition-all"
            >
              <FlaskConical className="w-4 h-4 shrink-0 text-white/60" />
              <span>Pratinjau Lab 3D</span>
            </button>
          </nav>
        </div>

        {/* Profil Guru Bawah */}
        <div className="space-y-2.5 pt-4 border-t border-white/10">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/10 border border-white/10">
            <div className="w-10 h-10 rounded-full bg-[#ffd23f] text-[#2a1a4a] flex items-center justify-center font-extrabold text-sm shrink-0">
              {teacherInitial}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white truncate">{teacherDisplayName}</div>
              <div className="text-xs text-white/70">Guru IPA • {activeClassCount} Kelas Aktif</div>
            </div>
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

      {/* ===== KONTEN UTAMA ===== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Notifikasi Toast */}
        {notice && (
          <div
            className={`px-6 py-3 text-xs font-bold flex items-center justify-between border-b ${
              notice.type === "success"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-rose-50 text-rose-800 border-rose-200"
            }`}
          >
            <span className="flex items-center gap-2">
              {notice.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600" />
              )}
              {notice.text}
            </span>
            <button onClick={() => setNotice(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Mobile Tab Switcher */}
        <div className="md:hidden flex items-center gap-1.5 p-3 bg-white border-b border-slate-200 overflow-x-auto">
          {(
            [
              { id: "progres", label: "Progres" },
              { id: "kelas", label: "Kelola Kelas" },
              { id: "lkpd", label: "LKPD" },
              { id: "roster", label: "Roster" },
            ] as const
          ).map((t) => (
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

        {/* ===== TAB 1: PROGRES SISWA (MONITORING & PENILAIAN CEPAT LKPD) ===== */}
        {activeTab === "progres" && (
          <main className="p-5 sm:p-8 max-w-6xl w-full space-y-6 animate-claude-reveal">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#2a1a4a]">
                  Dashboard Guru — Monitoring &amp; LKPD
                </h1>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <select
                    value={selectedClassCode}
                    onChange={(e) => setSelectedClassCode(e.target.value)}
                    className="px-3 py-1 rounded-full bg-white border border-slate-300 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#5b3fe0]"
                  >
                    <option value="ALL">Semua Kelas ({students.length} Siswa)</option>
                    {classes.map((c) => (
                      <option key={c._id} value={c.classCode}>
                        Kelas {c.name} • TA {c.academicYear} ({c.studentCount ?? 0} Siswa)
                      </option>
                    ))}
                  </select>
                  {activeClassObj && (
                    <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-bold text-[#5b3fe0]">
                      Kode Kelas: <span className="font-mono">{activeClassObj.classCode}</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setActiveTab("kelas")}
                  className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Kelola Kelas</span>
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowExportMenu((v) => !v)}
                    disabled={Boolean(exportingType)}
                    className="px-4 py-2 bg-[#5b3fe0] hover:bg-[#492fd1] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{exportingType ? "Menyiapkan..." : "Ekspor CSV"}</span>
                  </button>
                  {showExportMenu && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50">
                      <button
                        onClick={handleExportExcel}
                        className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-extrabold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 mb-1 transition-colors"
                      >
                        ★ Unduh Excel Lengkap (7 Sheet .xlsx)
                      </button>
                      {[
                        ["rekap_seluruh_siswa", "Rekap Nilai Seluruh Siswa"],
                        ["hasil_pre_test", "Hasil Pre-Test"],
                        ["hasil_post_test", "Hasil Post-Test"],
                        ["analisis_n_gain", "Analisis N-Gain Hake"],
                        ["hasil_lkpd", "Hasil LKPD & Refleksi"],
                        ["aktivitas_virtual_lab", "Aktivitas Virtual Lab 3D"],
                        ["data_lengkap_penelitian", "Master Data Penelitian"],
                      ].map(([key, label]) => (
                        <button
                          key={key}
                          onClick={() => handleExportCSV(key, label)}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-blue-50 hover:text-[#5b3fe0] transition-colors"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={fetchAll}
                  className="p-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-slate-600"
                  title="Segarkan Data"
                >
                  <RefreshCcw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                </button>
              </div>
            </div>

            {/* 4 Kartu KPI */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Total Siswa Terdaftar</div>
                <div className="text-3xl font-black text-[#2a1a4a] mt-1.5">{kpi.total}</div>
                <div className="text-[11px] font-bold text-teal-600 mt-1">
                  {activeClassObj ? `Kelas ${activeClassObj.name} • Aktif` : `${activeClassCount} Kelas Aktif`}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Selesai Virtual Lab</div>
                <div className="text-3xl font-black text-[#5b3fe0] mt-1.5">
                  {kpi.selesaiLab}/{kpi.total}
                </div>
                <div className="text-[11px] font-medium text-slate-500 mt-1">
                  {kpi.labPct}% partisipasi
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">LKPD Menunggu Nilai</div>
                <div className="text-3xl font-black text-orange-600 mt-1.5">{kpi.menungguLkpd}</div>
                <div className="text-[11px] font-medium text-slate-500 mt-1">Perlu tinjauan guru</div>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Rata-rata Post-Test</div>
                <div className="text-3xl font-black text-emerald-700 mt-1.5">{kpi.avgPost}</div>
                <div className="text-[11px] font-bold text-emerald-600 mt-1">
                  +{kpi.delta} dari Pre-Test
                </div>
              </div>
            </div>

            {/* Split 2 Kolom: Tabel Progres Siswa + Panel Penilaian Cepat LKPD */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Kiri: Tabel Progres */}
              <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-sm font-extrabold text-[#2a1a4a]">Progres &amp; Detail Siswa</h2>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari NIS atau nama siswa..."
                      className="pl-8 pr-3 py-1.5 rounded-full border border-slate-300 text-xs focus:outline-none focus:border-[#5b3fe0] w-full sm:w-56"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 bg-slate-50/70">
                        <th className="py-3 px-4 font-bold">NIS</th>
                        <th className="py-3 px-4 font-bold">Nama Siswa</th>
                        <th className="py-3 px-4 font-bold text-center">Pre / Post</th>
                        <th className="py-3 px-4 font-bold">Status LKPD</th>
                        <th className="py-3 px-4 font-bold text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredStudents.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-400">
                            Belum ada data siswa pada kelas ini.
                          </td>
                        </tr>
                      ) : (
                        filteredStudents.map((st) => {
                          const hasScore = typeof st.lkpdScore === "number";
                          const isSelected = activeLkpdStudent?.nis === st.nis;
                          return (
                            <tr
                              key={st._id}
                              onClick={() => loadStudentForLkpd(st)}
                              className={`cursor-pointer transition-colors ${
                                isSelected ? "bg-blue-50/70" : "hover:bg-slate-50"
                              }`}
                            >
                              <td className="py-3 px-4 font-mono font-bold text-slate-700">{st.nis}</td>
                              <td className="py-3 px-4 font-semibold text-[#2a1a4a]">
                                {st.nama}
                                <span className="block text-[10px] text-slate-400">{st.kelas || "-"}</span>
                              </td>
                              <td className="py-3 px-4 text-center font-mono font-bold text-slate-700">
                                {st.preTestScore ?? "-"} / {st.postTestScore ?? "-"}
                              </td>
                              <td className="py-3 px-4">
                                {hasScore ? (
                                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                                    Dinilai ({st.lkpdScore})
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 font-bold text-[10px]">
                                    Perlu Dinilai
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-right space-x-2">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    loadStudentForLkpd(st);
                                  }}
                                  className="text-[#5b3fe0] hover:underline font-bold"
                                >
                                  {hasScore ? "Edit Nilai" : "Nilai LKPD"}
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openDetailModal(st.nis);
                                  }}
                                  className="text-slate-500 hover:text-slate-800 font-semibold"
                                >
                                  Detail
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Kanan: Panel Penilaian Cepat LKPD */}
              <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#2a1a4a]">Penilaian Cepat LKPD</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {activeLkpdStudent
                        ? `${activeLkpdStudent.nama} • ${activeLkpdStudent.kelas || "-"}`
                        : "Pilih siswa dari tabel"}
                    </p>
                  </div>
                  {activeLkpdStudent && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        typeof activeLkpdStudent.lkpdScore === "number"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {typeof activeLkpdStudent.lkpdScore === "number" ? "Selesai" : "Menunggu"}
                    </span>
                  )}
                </div>

                {activeLkpdStudent ? (
                  <>
                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs text-slate-700 space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-500">Refleksi Eksperimen Siswa:</div>
                      {loadingLkpdDetail ? (
                        <div className="text-slate-400 italic">Memuat jawaban LKPD...</div>
                      ) : activeLkpdDetail?.lkpd?.reflectionAnswers?.length ? (
                        <p className="leading-relaxed">
                          &ldquo;
                          {activeLkpdDetail.lkpd.reflectionAnswers
                            .map((r: any) => r.answer || r.jawaban || String(r))
                            .join(" — ")}
                          &rdquo;
                        </p>
                      ) : (
                        <p className="text-slate-400 italic">
                          Siswa belum mengirim catatan refleksi LKPD.
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Skor LKPD (0–100)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={lkpdInputScore}
                        onChange={(e) => setLkpdInputScore(e.target.value)}
                        placeholder="Contoh: 90"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-bold focus:outline-none focus:border-[#5b3fe0]"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={savingLkpd || !lkpdInputScore}
                      onClick={() => handleSaveLkpd(false)}
                      className="w-full py-2.5 bg-[#5b3fe0] hover:bg-[#492fd1] text-white rounded-xl text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
                    >
                      {savingLkpd ? "Menyimpan..." : "Simpan Nilai LKPD"}
                    </button>
                  </>
                ) : (
                  <div className="text-xs text-slate-400 py-6 text-center">
                    Klik salah satu baris siswa di tabel untuk menilai LKPD secara cepat.
                  </div>
                )}
              </div>
            </div>
          </main>
        )}

        {/* ===== TAB 2: KELOLA KELAS & KODE MASUK SISWA (PERSIS MOCKUP) ===== */}
        {activeTab === "kelas" && (
          <main className="p-5 sm:p-8 max-w-6xl w-full space-y-6 animate-claude-reveal">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#2a1a4a]">
                  Kelola Kelas &amp; Kode Masuk Siswa
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Setiap kelas memiliki kode unik per tahun ajaran agar data siswa tetap rapi bertahun-tahun.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("progres")}
                className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Progres</span>
              </button>
            </div>

            {/* Form Tambah Kelas Baru */}
            <form
              onSubmit={handleCreateClass}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-6 space-y-3"
            >
              <div>
                <h2 className="text-sm font-extrabold text-[#2a1a4a]">
                  Tambah Kelas Baru (Multi-Tahun Ajaran)
                </h2>
                <p className="text-xs text-slate-500">
                  Buat kelas baru setiap semester atau tahun ajaran baru, lalu bagikan kodenya ke siswa.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <input
                  type="text"
                  required
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Nama kelas (mis. 9A / VIII-A)"
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs w-48 focus:outline-none focus:border-[#5b3fe0]"
                />
                <input
                  type="text"
                  required
                  value={newAcademicYear}
                  onChange={(e) => setNewAcademicYear(e.target.value)}
                  placeholder="TA 2026/2027"
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs w-36 focus:outline-none focus:border-[#5b3fe0]"
                />
                <input
                  type="text"
                  value={newClassSchool}
                  onChange={(e) => setNewClassSchool(e.target.value)}
                  placeholder="Nama Sekolah"
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs w-52 focus:outline-none focus:border-[#5b3fe0]"
                />
                <input
                  type="text"
                  value={newCustomCode}
                  onChange={(e) => setNewCustomCode(e.target.value.toUpperCase())}
                  placeholder="Kode opsional (otomatis)"
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono uppercase w-44 focus:outline-none focus:border-[#5b3fe0]"
                />
                <button
                  type="submit"
                  disabled={creatingClass}
                  className="px-5 py-2 bg-[#5b3fe0] hover:bg-[#492fd1] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>{creatingClass ? "Membuat..." : "Buat Kelas Baru"}</span>
                </button>
              </div>
            </form>

            {/* Grid Kartu Kelas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {classes.length === 0 ? (
                <div className="col-span-full bg-white rounded-3xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
                  Belum ada kelas yang dibuat. Isi form di atas untuk membuat kelas pertamamu!
                </div>
              ) : (
                classes.map((cls) => (
                  <div
                    key={cls._id}
                    className={`bg-white rounded-3xl border p-5 shadow-sm flex flex-col justify-between gap-4 ${
                      cls.isActive ? "border-slate-200/90" : "border-slate-200 opacity-75"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-bold text-[#5b3fe0]">
                          TA {cls.academicYear}
                        </div>
                        <h3 className="text-lg font-black text-[#2a1a4a] mt-0.5">
                          Kelas {cls.name}
                        </h3>
                        <p className="text-[11px] text-slate-400">{cls.school}</p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          cls.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {cls.isActive ? "Aktif" : "Diarsipkan"}
                      </span>
                    </div>

                    <div className="rounded-2xl bg-blue-50/70 border border-blue-100 p-3.5 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-semibold text-slate-500">
                          {cls.isActive ? "Kode Kelas Siswa" : "Kode Kelas Lama"}
                        </div>
                        <div className="font-mono text-base font-black text-[#5b3fe0] tracking-wide">
                          {cls.classCode}
                        </div>
                      </div>
                      {cls.isActive ? (
                        <button
                          type="button"
                          onClick={() => handleCopyCode(cls.classCode)}
                          className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-bold text-slate-700 flex items-center gap-1 shadow-sm"
                        >
                          {copiedCode === cls.classCode ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Salin Kode</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="text-[11px] font-bold text-slate-400">Terkunci</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-500 font-semibold">
                        {cls.studentCount ?? 0} Siswa Terdaftar
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleToggleClassArchive(cls)}
                          className="text-slate-400 hover:text-slate-700 text-[11px] font-bold flex items-center gap-1"
                        >
                          <Archive className="w-3 h-3" />
                          <span>{cls.isActive ? "Arsip" : "Aktifkan"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedClassCode(cls.classCode);
                            setActiveTab("progres");
                          }}
                          className="text-[#5b3fe0] hover:underline font-bold flex items-center gap-0.5"
                        >
                          <span>Lihat Progres</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </main>
        )}

        {/* ===== TAB 3: PENILAIAN LKPD REFLEKSI SISWA (PERSIS MOCKUP) ===== */}
        {activeTab === "lkpd" && (
          <main className="p-5 sm:p-8 max-w-6xl w-full space-y-6 animate-claude-reveal">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#2a1a4a]">
                  Penilaian LKPD Refleksi Siswa
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Periksa jawaban refleksi praktikum siswa dan berikan skor 0–100 secara berurutan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("progres")}
                className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Progres</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Antrean LKPD Masuk */}
              <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-[#2a1a4a]">Antrean LKPD Masuk</h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold">
                    {kpi.menungguLkpd} Belum Dinilai
                  </span>
                </div>

                <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
                  {filteredStudents.map((st) => {
                    const isSelected = activeLkpdStudent?.nis === st.nis;
                    const hasScore = typeof st.lkpdScore === "number";
                    return (
                      <button
                        key={st._id}
                        type="button"
                        onClick={() => loadStudentForLkpd(st)}
                        className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between gap-2 ${
                          isSelected
                            ? "border-[#5b3fe0] bg-blue-50/40"
                            : "border-slate-200 hover:border-slate-300 bg-white"
                        }`}
                      >
                        <div>
                          <div className="text-xs font-extrabold text-[#2a1a4a]">{st.nama}</div>
                          <div className="text-xs text-slate-600 mt-0.5">
                            NIS {st.nis} • {st.kelas || "-"}
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                            hasScore
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {hasScore ? `Skor ${st.lkpdScore}` : "Menunggu"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Lembar Jawaban Detail */}
              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 space-y-5">
                {activeLkpdStudent ? (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-base font-extrabold text-[#2a1a4a]">
                          Lembar Jawaban: {activeLkpdStudent.nama}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          NIS {activeLkpdStudent.nis} • Kelas {activeLkpdStudent.kelas || "-"}
                        </p>
                      </div>
                      {activeLkpdDetail?.labActivities?.[0]?.simulatedPH !== undefined && (
                        <span className="px-3 py-1 rounded-full bg-blue-50 text-[#5b3fe0] font-mono text-xs font-black">
                          pH {Number(activeLkpdDetail.labActivities[0].simulatedPH).toFixed(1)}
                        </span>
                      )}
                    </div>

                    <div className="space-y-3">
                      {loadingLkpdDetail ? (
                        <div className="p-4 rounded-2xl bg-slate-50 text-xs text-slate-400">
                          Memuat jawaban refleksi siswa...
                        </div>
                      ) : activeLkpdDetail?.lkpd?.reflectionAnswers?.length ? (
                        activeLkpdDetail.lkpd.reflectionAnswers.map((ans: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1"
                          >
                            <div className="text-[11px] font-bold text-[#5b3fe0]">
                              Jawaban {idx + 1} {ans.question ? `— ${ans.question}` : ""}:
                            </div>
                            <p className="text-xs text-slate-800 leading-relaxed">
                              &ldquo;{ans.answer || ans.jawaban || String(ans)}&rdquo;
                            </p>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-xs text-slate-500">
                          Belum ada jawaban refleksi tertulis dari siswa ini.
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Nilai Akhir LKPD (0–100)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={lkpdInputScore}
                          onChange={(e) => setLkpdInputScore(e.target.value)}
                          placeholder="0 - 100"
                          className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm font-black focus:outline-none focus:border-[#5b3fe0]"
                        />
                      </div>
                      <div className="flex items-end">
                        <button
                          type="button"
                          disabled={savingLkpd || !lkpdInputScore}
                          onClick={() => handleSaveLkpd(true)}
                          className="w-full py-3 bg-[#5b3fe0] hover:bg-[#492fd1] text-white rounded-xl text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
                        >
                          {savingLkpd ? "Menyimpan..." : "Simpan & Lanjut Siswa Berikutnya"}
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="py-12 text-center text-xs text-slate-400">
                    Pilih siswa di daftar kiri untuk menilai LKPD.
                  </div>
                )}
              </div>
            </div>
          </main>
        )}

        {/* ===== TAB 4: IMPOR DAFTAR SISWA ===== */}
        {activeTab === "roster" && (
          <main className="p-5 sm:p-8 max-w-4xl w-full space-y-6 animate-claude-reveal">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#2a1a4a]">
                Impor Daftar Siswa (CSV / Excel)
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Pilih <strong>Kelas Tujuan</strong> terlebih dahulu agar daftar siswa tidak tercampur antar kelas, lalu tempel daftar dari Excel (format: <code>NIS, Nama, Kelas, Sekolah</code>).
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#2a1a4a] mb-1.5">
                  Kelas Tujuan *
                </label>
                {classes.length === 0 ? (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
                    Anda belum memiliki kelas. Buat kelas terlebih dahulu di menu <strong>Kelola Kelas</strong>.
                  </p>
                ) : (
                  <select
                    value={importTargetClassCode}
                    onChange={(e) => setImportTargetClassCode(e.target.value)}
                    className="w-full sm:w-96 px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50/40 text-xs font-bold text-[#2a1a4a] focus:outline-none focus:border-[#5b3fe0]"
                  >
                    <option value="">-- Pilih Kelas Tujuan --</option>
                    {classes.map((c) => (
                      <option key={c._id} value={c.classCode}>
                        Kelas {c.name} ({c.classCode}) — TA {c.academicYear}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <textarea
                rows={8}
                value={rosterCsvText}
                onChange={(e) => setRosterCsvText(e.target.value)}
                placeholder={"10581, ABDUL MUARIF, VIII-3, SMP Negeri 8 Banda Aceh\n10582, AFIFA AQILA, VIII-3, SMP Negeri 8 Banda Aceh"}
                className="w-full p-4 rounded-2xl border border-slate-300 font-mono text-xs focus:outline-none focus:border-[#5b3fe0]"
              />
              <button
                type="button"
                disabled={importingRoster || !rosterCsvText.trim() || !importTargetClassCode}
                onClick={handleImportRoster}
                className="px-5 py-2.5 bg-[#5b3fe0] hover:bg-[#492fd1] text-white rounded-xl text-xs font-bold flex items-center gap-2 disabled:opacity-50"
              >
                <Upload className="w-4 h-4" />
                <span>{importingRoster ? "Mengimpor..." : "Simpan Daftar Siswa"}</span>
              </button>
            </div>
          </main>
        )}

        {/* ===== TAB 5: PROFIL GURU ===== */}
        {activeTab === "profil" && (
          <main className="p-5 sm:p-8 max-w-2xl w-full space-y-6 animate-claude-reveal">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#2a1a4a]">
                Profil Guru
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Perubahan nama dan sekolah akan otomatis diperbarui di seluruh kelas milik Anda, halaman masuk siswa, Dashboard Super Admin, dan paraf Laporan Praktikum PDF.
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#2a1a4a] mb-1.5">Email Akun</label>
                <input
                  type="email"
                  disabled
                  value={profileEmail || session?.user?.email || ""}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-xs font-medium text-slate-500 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2a1a4a] mb-1.5">Nama Lengkap &amp; Gelar *</label>
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Contoh: Ririn Yuningsih, S.Pd., Gr."
                  className="w-full px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50/40 text-sm font-semibold text-[#2a1a4a] focus:outline-none focus:border-[#5b3fe0] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2a1a4a] mb-1.5">Asal Sekolah *</label>
                <input
                  type="text"
                  required
                  value={profileSchool}
                  onChange={(e) => setProfileSchool(e.target.value)}
                  placeholder="SMP Negeri 8 Banda Aceh"
                  className="w-full px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50/40 text-sm font-semibold text-[#2a1a4a] focus:outline-none focus:border-[#5b3fe0] focus:bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile || !profileName.trim()}
                className="px-6 py-2.5 bg-[#5b3fe0] hover:bg-[#492fd1] text-white rounded-xl text-xs font-extrabold shadow-sm disabled:opacity-50"
              >
                {savingProfile ? "Menyimpan..." : "Simpan Profil & Sinkronkan"}
              </button>
            </form>
          </main>
        )}
      </div>

      {/* MODAL DETAIL EVALUASI SISWA */}
      {(detailModalData || loadingDetailModal) && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-[#2a1a4a] flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#5b3fe0]" />
                <span>Detail Evaluasi Siswa</span>
              </h3>
              <button onClick={() => setDetailModalData(null)}>
                <X className="w-5 h-5 text-slate-400 hover:text-slate-700" />
              </button>
            </div>
            {loadingDetailModal ? (
              <div className="py-10 text-center text-xs text-slate-400">Memuat data siswa...</div>
            ) : detailModalData ? (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div><strong>Nama:</strong> {detailModalData.student.nama}</div>
                  <div><strong>NIS:</strong> {detailModalData.student.nis}</div>
                  <div><strong>Kelas:</strong> {detailModalData.student.kelas || "-"}</div>
                  <div><strong>Status:</strong> {detailModalData.student.status}</div>
                  <div><strong>Pre-Test:</strong> {detailModalData.student.preTestScore ?? "-"}</div>
                  <div><strong>Post-Test:</strong> {detailModalData.student.postTestScore ?? "-"}</div>
                  <div><strong>N-Gain:</strong> {detailModalData.student.learningGain ?? "-"}</div>
                  <div><strong>Nilai LKPD:</strong> {detailModalData.student.lkpdScore ?? "-"}</div>
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 mb-1.5">
                    Riwayat Aktivitas Virtual Lab ({detailModalData.labActivities?.length || 0})
                  </h4>
                  {detailModalData.labActivities?.length ? (
                    <div className="space-y-2">
                      {detailModalData.labActivities.map((a: any, i: number) => (
                        <div key={i} className="p-3 rounded-xl border border-slate-200 bg-white">
                          <strong>pH {Number(a.simulatedPH ?? 7).toFixed(1)}</strong> —{" "}
                          {Array.isArray(a.reagentSequence)
                            ? a.reagentSequence.map((r: any) => r.reagen || r).join(" + ")
                            : "Eksperimen Asam-Basa"}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-slate-400 italic">Belum ada aktivitas praktikum.</div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
