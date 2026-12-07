"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ShieldCheck,
  Users,
  GraduationCap,
  UserCheck,
  Clock3,
  Ban,
  CheckCircle2,
  RefreshCcw,
  FlaskConical,
  Database,
  Search,
} from "lucide-react";

type UserRole = "student" | "teacher" | "admin";
type UserStatus = "active" | "pending" | "suspended";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  school?: string;
  grade?: string;
  createdAt: string;
};

type LearningRecord = {
  nis: string;
  nama: string;
  kelas?: string;
  status: "in-progress" | "awaiting-lkpd" | "completed";
  postTestScore?: number;
  lkpdScore?: number;
};

type ApiPayload = {
  users: AdminUser[];
  progresses: LearningRecord[];
  stats: {
    totalUsers: number;
    totalStudents: number;
    totalTeachers: number;
    pendingTeachers: number;
    activeTeachers: number;
    learningRecords: number;
  };
};

export default function AdminDashboard() {
  const [payload, setPayload] = useState<ApiPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [systemHealth, setSystemHealth] = useState<any>(null);

  const fetchHealth = async () => {
    try {
      const res = await fetch("/api/admin/health", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setSystemHealth(data);
      }
    } catch { }
  };

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      fetchHealth();
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal memuat dashboard admin");
        setPayload(null);
        return;
      }

      setPayload(data);
    } catch (fetchError) {
      console.error(fetchError);
      setError("Terjadi kesalahan saat mengambil data admin");
      setPayload(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateTeacherStatus = async (id: string, status: "active" | "suspended") => {
    setUpdatingId(id);
    setError("");

    try {
      const res = await fetch(`/api/admin/teachers/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal memperbarui status guru");
        return;
      }

      await fetchData();
    } catch (updateError) {
      console.error(updateError);
      setError("Terjadi kesalahan saat memperbarui status guru");
    } finally {
      setUpdatingId("");
    }
  };

  const pendingTeachers = useMemo(
    () =>
      (payload?.users || []).filter(
        (u) => u.role === "teacher" && u.status === "pending"
      ),
    [payload]
  );

  const filteredUsers = useMemo(() => {
    const users = payload?.users || [];
    if (!search.trim()) return users;

    const keyword = search.toLowerCase();
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(keyword) ||
        u.email.toLowerCase().includes(keyword) ||
        (u.school || "").toLowerCase().includes(keyword)
    );
  }, [payload, search]);

  const progressSummary = useMemo(() => {
    const rows = payload?.progresses || [];
    return {
      completed: rows.filter((r) => r.status === "completed").length,
      awaitingLkpd: rows.filter((r) => r.status === "awaiting-lkpd").length,
      inProgress: rows.filter((r) => r.status === "in-progress").length,
    };
  }, [payload]);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/images/virexa-logo.png" alt="VIREXA Logo" className="h-11 w-auto object-contain" />
          <span className="ml-2 px-2.5 py-0.5 text-xs font-semibold bg-sky-50 text-sky-700 rounded-full border border-sky-100">
            Portal Admin
          </span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/erd.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-2 rounded-xl hover:bg-indigo-100 transition-colors shadow-sm"
            title="Buka dan Unduh Gambar Diagram ERD Sistem (PNG / SVG)"
          >
            <Database className="w-3.5 h-3.5 text-indigo-600" /> Unduh Diagram ERD
          </a>
          <button
            onClick={fetchData}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-3 py-2 rounded-xl hover:bg-slate-50"
          >
            <RefreshCcw className="w-3.5 h-3.5" /> Segarkan Data
          </button>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Kontrol Sistem VIREXA</h1>
          <p className="text-slate-500 text-sm md:text-base mt-1">
            Kelola akun guru, pantau progres siswa, dan validasi kesiapan operasional kelas virtual.
          </p>
        </div>

        {error && <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={<Users className="w-5 h-5" />} color="blue" title="Total Pengguna" value={payload?.stats.totalUsers ?? 0} />
          <StatCard icon={<GraduationCap className="w-5 h-5" />} color="indigo" title="Total Siswa" value={payload?.stats.totalStudents ?? 0} />
          <StatCard icon={<UserCheck className="w-5 h-5" />} color="emerald" title="Guru Aktif" value={payload?.stats.activeTeachers ?? 0} />
          <StatCard icon={<Clock3 className="w-5 h-5" />} color="amber" title="Guru Menunggu Approval" value={payload?.stats.pendingTeachers ?? 0} />
        </div>

        {/* PEMANTAUAN KESEHATAN SISTEM & MONGODB */}
        {systemHealth && (
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-5 border border-indigo-900/60 shadow-lg flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`w-3.5 h-3.5 rounded-full ${systemHealth.status === "HEALTHY" ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">Database Single Source of Truth</h3>
                <p className="text-sm font-bold text-white flex items-center gap-2">
                  <span>MongoDB Atlas:</span>
                  <span className="text-emerald-400">{systemHealth.database.status} (Ping: {systemHealth.responseTimeMs}ms)</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-300">
              <div className="bg-white/10 px-3 py-1.5 rounded-xl border border-white/10">
                <span>Collections: </span>
                <strong className="text-white">{systemHealth.database.collections.students} Siswa • {systemHealth.database.collections.labActivities} Lab</strong>
              </div>
              <div className="bg-white/10 px-3 py-1.5 rounded-xl border border-white/10">
                <span>Server Uptime: </span>
                <strong className="text-white">{Math.floor(systemHealth.server.uptimeSeconds / 60)} menit</strong>
              </div>
              <div className="bg-white/10 px-3 py-1.5 rounded-xl border border-white/10">
                <span>RAM Node.js: </span>
                <strong className="text-white">{systemHealth.server.memoryUsage.heapUsedMB} MB</strong>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-indigo-600" /> Status Praktikum Siswa
            </h2>
            <div className="space-y-3 text-sm">
              <ProgressRow label="Selesai + LKPD" value={progressSummary.completed} color="bg-emerald-500" />
              <ProgressRow label="Menunggu Input LKPD" value={progressSummary.awaitingLkpd} color="bg-amber-500" />
              <ProgressRow label="Masih Proses" value={progressSummary.inProgress} color="bg-slate-500" />
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-sky-700" /> Approval Akun Guru
              </h2>
            </div>

            {loading ? (
              <p className="px-5 py-8 text-sm text-slate-500">Memuat antrean approval...</p>
            ) : pendingTeachers.length === 0 ? (
              <p className="px-5 py-8 text-sm text-slate-400">Tidak ada guru yang menunggu persetujuan saat ini.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingTeachers.map((teacher) => (
                  <div key={teacher.id} className="px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{teacher.name}</p>
                      <p className="text-xs text-slate-500">{teacher.email}</p>
                      <p className="text-xs text-slate-400 mt-1">Sekolah: {teacher.school || "-"}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateTeacherStatus(teacher.id, "active")}
                        disabled={updatingId === teacher.id}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 text-emerald-700 px-3 py-2 text-xs font-semibold hover:bg-emerald-100"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Setujui
                      </button>
                      <button
                        onClick={() => updateTeacherStatus(teacher.id, "suspended")}
                        disabled={updatingId === teacher.id}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 text-rose-700 px-3 py-2 text-xs font-semibold hover:bg-rose-100"
                      >
                        <Ban className="w-3.5 h-3.5" /> Tolak
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-700">Manajemen Pengguna Sistem</h2>
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none"
                placeholder="Cari nama, email, sekolah..."
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-semibold uppercase text-[11px] tracking-wider border-b border-slate-100">
                  <th className="px-6 py-4">Nama</th>
                  <th className="px-6 py-4">Peran</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Sekolah/Kelas</th>
                  <th className="px-6 py-4">Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-800">{user.name}</td>
                    <td className="px-6 py-4 capitalize">{user.role}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.status === "active"
                          ? "bg-emerald-50 text-emerald-700"
                          : user.status === "pending"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700"
                          }`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{user.school || "-"}{user.grade ? ` / ${user.grade}` : ""}</td>
                    <td className="px-6 py-4 text-slate-600">{user.email}</td>
                  </tr>
                ))}

                {!loading && filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-slate-400">
                      Tidak ada pengguna yang cocok dengan kata kunci.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}

function StatCard({
  icon,
  color,
  title,
  value,
}: {
  icon: React.ReactNode;
  color: "blue" | "indigo" | "emerald" | "amber";
  title: string;
  value: number;
}) {
  const map = {
    blue: "bg-blue-50 text-blue-700",
    indigo: "bg-indigo-50 text-indigo-700",
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
      <div className={`p-3 rounded-xl ${map[color]}`}>{icon}</div>
      <div>
        <p className="text-sm text-slate-400 font-medium">{title}</p>
        <h3 className="text-2xl font-bold">{value}</h3>
      </div>
    </div>
  );
}

function ProgressRow({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-slate-600">{label}</span>
        <span className="font-semibold text-slate-800">{value}</span>
      </div>
      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${Math.min(100, value * 10)}%` }} />
      </div>
    </div>
  );
}
