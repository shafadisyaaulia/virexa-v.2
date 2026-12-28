"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ClipboardCheck, ArrowRight, Loader2 } from "lucide-react";

// 10 Butir Pernyataan SUS sesuai Tabel 3.7 & Lampiran 2 (Brooke, 1996)
const SUS_ITEMS = [
  "Saya berpikir akan sering menggunakan sistem ini.",
  "Saya merasa sistem ini rumit padahal tidak perlu.",
  "Saya merasa sistem ini mudah digunakan.",
  "Saya membutuhkan bantuan orang teknis untuk dapat menggunakan sistem ini.",
  "Saya merasa berbagai fungsi pada sistem ini terintegrasi dengan baik.",
  "Saya merasa terlalu banyak hal yang tidak konsisten pada sistem ini.",
  "Saya merasa kebanyakan orang akan cepat memahami cara menggunakan sistem ini.",
  "Saya merasa sistem ini sangat merepotkan untuk digunakan.",
  "Saya merasa sangat percaya diri menggunakan sistem ini.",
  "Saya perlu mempelajari banyak hal sebelum dapat menggunakan sistem ini.",
];

const SCALE_LABELS = [
  { value: 1, short: "STS", label: "Sangat Tidak Setuju" },
  { value: 2, short: "TS", label: "Tidak Setuju" },
  { value: 3, short: "RG", label: "Ragu-ragu" },
  { value: 4, short: "S", label: "Setuju" },
  { value: 5, short: "SS", label: "Sangat Setuju" },
];

export default function SusSurveyPage() {
  const router = useRouter();
  const [nis, setNis] = useState("");
  const [nama, setNama] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [answers, setAnswers] = useState<(number | null)[]>(Array(10).fill(null));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedScore, setSubmittedScore] = useState<number | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("virexa_student_session");
      if (raw) {
        const parsed = JSON.parse(raw);
        setNis(parsed.nis || "");
        setNama(parsed.nama || parsed.namaKelompok || "");
        setSessionId(parsed.sessionId || `SESS_${parsed.nis || "ANON"}`);
      }
    } catch {}
  }, []);

  const allAnswered = answers.every((v) => v !== null);

  const handleSelect = (idx: number, val: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered) {
      setError("Mohon jawab semua 10 pernyataan terlebih dahulu.");
      return;
    }
    if (!nis) {
      setError("Identitas siswa tidak ditemukan. Silakan isi halaman Identitas terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/student/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nis,
          sessionId: sessionId || `SESS_${nis}_${Date.now()}`,
          answers,
          role: "student",
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal menyimpan angket SUS. Silakan coba kembali.");
        return;
      }

      setSubmittedScore(data.survey?.susScore ?? null);
    } catch {
      setError("Terjadi gangguan jaringan. Jawaban belum tercatat.");
    } finally {
      setSubmitting(false);
    }
  };

  const answeredCount = answers.filter((v) => v !== null).length;

  return (
    <main className="min-h-screen bg-[#f4f2ff] text-[#2a1a4a] py-8 px-4 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-[#5b3fe0]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#ffd23f]/25 blur-3xl" />
      <div className="max-w-4xl mx-auto relative z-10">
        <div className="bg-white rounded-[2rem] border border-indigo-100 shadow-xl shadow-indigo-500/10 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-indigo-100">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6546f0] to-[#5b3fe0] text-[#ffd23f] flex items-center justify-center shadow-md">
                <ClipboardCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#ffd23f] text-[#2a1a4a] mb-1">
                  Tahap Terakhir • 1 Menit
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#2a1a4a]">
                  Pendapatmu tentang <span className="text-[#5b3fe0]">VIREXA!</span>
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  {nama ? `${nama} • ` : ""}NIS: {nis || "-"} • 1 = Sangat Tidak Setuju, 5 = Sangat Setuju
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs font-extrabold text-indigo-700">{answeredCount}/10 Terjawab</span>
              <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden mt-1">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${(answeredCount / 10) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {submittedScore !== null ? (
            <div className="mt-6 p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h2 className="text-lg font-extrabold text-emerald-900">
                Terima kasih! Angket SUS berhasil disimpan.
              </h2>
              <p className="text-sm text-emerald-800">
                Skor SUS kamu: <span className="font-black text-emerald-950">{submittedScore}</span> / 100
              </p>
              <button
                type="button"
                onClick={() => router.push("/student/identity")}
                className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition"
              >
                Selesai &amp; Kembali ke Awal <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 mt-6">
              {SUS_ITEMS.map((text, idx) => (
                <div
                  key={idx}
                  className="p-4 sm:p-5 rounded-2xl bg-indigo-50/40 border border-indigo-100 space-y-3"
                >
                  <p className="text-sm font-semibold text-[#2a1a4a] leading-relaxed">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#5b3fe0] text-white text-xs font-extrabold mr-2">
                      {idx + 1}
                    </span>
                    {text}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {SCALE_LABELS.map((opt) => {
                      const active = answers[idx] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleSelect(idx, opt.value)}
                          className={`px-2.5 py-2.5 rounded-xl border-2 text-center transition-all flex flex-col items-center justify-center gap-0.5 ${
                            active
                              ? "bg-[#5b3fe0] text-white border-[#5b3fe0] shadow-md scale-[1.02]"
                              : "bg-white text-[#2a1a4a] border-indigo-100 hover:border-[#5b3fe0]/50 hover:bg-indigo-50/60"
                          }`}
                        >
                          <span className={`text-sm font-black leading-none ${active ? "text-[#ffd23f]" : "text-[#5b3fe0]"}`}>
                            {opt.value}
                          </span>
                          <span className="text-[11px] font-bold leading-tight mt-0.5">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  {error}
                </div>
              )}

              <div className="pt-2 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Terjawab: {answers.filter((v) => v !== null).length} / 10
                </span>
                <button
                  type="submit"
                  disabled={submitting || !allAnswered}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold disabled:opacity-50 transition"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Kirim Angket SUS
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
