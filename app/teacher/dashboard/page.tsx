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
  Award
} from "lucide-react";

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
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [inputNilai, setInputNilai] = useState("");
  const [saving, setSaving] = useState(false);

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
      setError("Terjadi kesalahan saat mengambil data siswa");
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const ringkasan = useMemo(() => {
    const selesai = students.filter((s) => s.status === "completed").length;
    const butuhLkpd = students.filter((s) => s.status === "awaiting-lkpd").length;
    const postTest = students.filter((s) => typeof s.postTestScore === "number").map((s) => s.postTestScore as number);
    const rataPost = postTest.length ? (postTest.reduce((a, b) => a + b, 0) / postTest.length).toFixed(1) : "0.0";

    return {
      total: students.length,
      selesai,
      butuhLkpd,
      rataPost,
    };
  }, [students]);

  const kelasOptions = useMemo(() => {
    const allKelas = students.map((s) => s.kelas || "-");
    return ["Semua", ...Array.from(new Set(allKelas)).sort()];
  }, [students]);

  const filteredStudents = useMemo(
    () =>
      students.filter((s) => {
        const matchNama = s.nama.toLowerCase().includes(searchQuery.toLowerCase());
        const matchKelas = kelasFilter === "Semua" || (s.kelas || "-") === kelasFilter;
        return matchNama && matchKelas;
      }),
    [students, searchQuery, kelasFilter]
  );

  const handleSaveNilaiLkpd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !inputNilai || saving) return;

    setSaving(true);

    try {
      const res = await fetch(`/api/teacher/students/${selectedStudent.nis}/lkpd`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lkpdScore: Number(inputNilai) }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal menyimpan nilai LKPD");
        return;
      }

      await fetchStudents();
      setSelectedStudent(null);
      setInputNilai("");
    } catch (saveError) {
      console.error(saveError);
      setError("Terjadi kesalahan saat simpan nilai LKPD");
    } finally {
      setSaving(false);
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
      
      {/* 1. TOP NAVBAR (Pakai Logo Baru) */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Logo VIREXA Kebanggaan Kita */}
          <img 
            src="/images/virexa-logo.png" 
            alt="VIREXA Logo" 
            className="h-11 w-auto object-contain" 
          />
          <span className="ml-2 px-2.5 py-0.5 text-xs font-semibold bg-indigo-50 text-indigo-600 rounded-full border border-indigo-100">
            Portal Guru
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-medium text-slate-400">Selamat Datang,</p>
            <p className="text-sm font-semibold text-slate-700">Profil Guru VIREXA</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-100">
            G
          </div>
        </div>
      </header>

      {/* 2. MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        
        {/* BANNER JUDUL */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Ringkasan Analisis Kelas</h1>
          <p className="text-slate-500 text-sm md:text-base mt-1">Pantau perkembangan eksperimen asam basa siswa secara real-time.</p>
        </div>

        {/* 3. KARTU STATISTIK UTAMA (Rangkuman Cepat) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Users className="w-6 h-6" /></div>
            <div>
              <p className="text-sm text-slate-400 font-medium">Total Siswa</p>
              <h3 className="text-2xl font-bold">{ringkasan.total} Anak</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><UserCheck className="w-6 h-6" /></div>
            <div>
              <p className="text-sm text-slate-400 font-medium">Selesai Lab</p>
              <h3 className="text-2xl font-bold">{ringkasan.selesai} Anak</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-violet-50 text-violet-600 rounded-xl"><BarChart3 className="w-6 h-6" /></div>
            <div>
              <p className="text-sm text-slate-400 font-medium">Rata-rata Post-Test</p>
              <h3 className="text-2xl font-bold">{ringkasan.rataPost} %</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl"><ClipboardSignature className="w-6 h-6" /></div>
            <div>
              <p className="text-sm text-slate-400 font-medium">Butuh Input LKPD</p>
              <h3 className="text-2xl font-bold text-amber-600">{ringkasan.butuhLkpd} Anak</h3>
            </div>
          </div>
        </div>

        {/* 4. TABEL DATA SISWA & FITUR SEARCH */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          
          {/* Header Tabel + Kolom Cari */}
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama siswa..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative">
                <SlidersHorizontal className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <select
                  value={kelasFilter}
                  onChange={(e) => setKelasFilter(e.target.value)}
                  className="pl-9 pr-8 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none"
                >
                  {kelasOptions.map((kelas) => (
                    <option key={kelas} value={kelas}>
                      {kelas === "Semua" ? "Semua Kelas" : `Kelas ${kelas}`}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={fetchStudents}
                className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-3 py-2 rounded-xl hover:bg-slate-50"
              >
                <RefreshCcw className="w-3.5 h-3.5" /> Muat Ulang
              </button>
            </div>
          </div>

          {error && (
            <div className="px-5 py-3 text-sm text-red-600 bg-red-50 border-y border-red-100">{error}</div>
          )}

          {loading && (
            <div className="px-5 py-8 text-sm text-slate-500 flex items-center gap-2">
              <Activity className="h-4 w-4 animate-pulse" /> Memuat data progres siswa...
            </div>
          )}

          {/* Area Tabel Data */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-semibold uppercase text-[11px] tracking-wider border-b border-slate-100">
                  <th className="px-6 py-4">Siswa</th>
                  <th className="px-6 py-4">Kelas</th>
                  <th className="px-6 py-4">Tahap Belajar</th>
                  <th className="px-6 py-4 text-center">Pre-Test</th>
                  <th className="px-6 py-4 text-center">Post-Test</th>
                  <th className="px-6 py-4 text-center">N-Gain</th>
                  <th className="px-6 py-4 text-center">Nilai LKPD (Fisik)</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((student) => (
                  <tr key={student.nis} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-slate-900">{student.nama}</p>
                        <p className="text-xs text-slate-400">NIS: {student.nis}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-600">{student.kelas || "-"}</td>
                    <td className="px-6 py-4 min-w-[190px]">
                      <p className="text-xs font-semibold text-slate-600 mb-2">{stageLabel[student.stage]}</p>
                      <div className="flex items-center gap-1.5">
                        {stageProgress(student.stage).map((item) => (
                          <span
                            key={`${student.nis}-${item.key}`}
                            className={`h-2.5 w-2.5 rounded-full ${item.done ? "bg-indigo-500" : "bg-slate-200"}`}
                            title={stageLabel[item.key]}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center font-medium text-blue-600 bg-blue-50/20">{student.preTestScore ?? "-"}</td>
                    <td className="px-6 py-4 text-center font-medium text-emerald-600 bg-emerald-50/20">{student.postTestScore ?? "-"}</td>
                    <td className="px-6 py-4 text-center font-medium text-violet-600 bg-violet-50/20">
                      {typeof student.learningGain === "number" ? student.learningGain.toFixed(2) : "-"}
                    </td>
                    <td className="px-6 py-4 text-center font-medium">
                      {typeof student.lkpdScore === "number" ? (
                        <span className="text-slate-800 font-semibold">{student.lkpdScore}</span>
                      ) : (
                        <span className="text-slate-300 italic text-xs">Belum Diisi</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        student.status === "completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : student.status === "awaiting-lkpd"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                      }`}>
                        {student.status === "completed"
                          ? "Selesai"
                          : student.status === "awaiting-lkpd"
                            ? "Butuh LKPD"
                            : "Proses"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setSelectedStudent(student)}
                        disabled={student.stage !== "post-test"}
                        className="inline-flex items-center gap-1 text-xs font-semibold bg-indigo-50 text-indigo-600 hover:bg-indigo-100 px-3 py-2 rounded-xl transition-colors"
                      >
                        Input LKPD <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}

                {!loading && filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-6 py-10 text-center text-slate-400">
                      Belum ada data siswa yang cocok dengan pencarian/filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600"><GraduationCap className="w-5 h-5" /></div>
            <p className="text-sm text-slate-600">Guru bisa memonitor tahapan siswa dari Identitas sampai Post-Test.</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600"><FlaskConical className="w-5 h-5" /></div>
            <p className="text-sm text-slate-600">Siswa yang selesai virtual-lab dan post-test akan masuk antrean penilaian LKPD.</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600"><Award className="w-5 h-5" /></div>
            <p className="text-sm text-slate-600">Nilai LKPD membantu guru menutup siklus asesmen akhir praktikum.</p>
          </div>
        </div>

      </main>

      {/* 5. MODAL POPUP BUAT INPUT NILAI MANUAL (Muncul pas tombol diklik) */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Input Nilai LKPD Fisika</h3>
              <p className="text-slate-400 text-xs">Masukkan nilai lembar kerja manual untuk: <strong className="text-slate-700">{selectedStudent.nama}</strong></p>
            </div>
            
            <form onSubmit={handleSaveNilaiLkpd} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Skor Nilai (0-100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  placeholder="Contoh: 85"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-colors text-sm"
                  value={inputNilai}
                  onChange={(e) => setInputNilai(e.target.value)}
                />
              </div>
              
              <div className="flex gap-2 justify-end pt-2">
                <button 
                  type="button" 
                  onClick={() => setSelectedStudent(null)}
                  className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  disabled={saving}
                  className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md shadow-indigo-100 transition-colors"
                >
                  {saving ? "Menyimpan..." : "Simpan Nilai"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}