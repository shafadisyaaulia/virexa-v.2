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
  { value: 1, label: "STS" },
  { value: 2, label: "TS" },
  { value: 3, label: "RG" },
  { value: 4, label: "S" },
  { value: 5, label: "SS" },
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

  return (
    <main className="min-h-screen bg-[#F5F7FB] text-slate-800 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center border border-indigo-100">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Angket System Usability Scale (SUS)
              </h1>
              <p className="text-xs text-slate-500">
                {nama ? `${nama} • ` : ""}NIS: {nis || "-"} • 1 = Sangat Tidak Setuju (STS), 5 = Sangat Setuju (SS)
              </p>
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
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <p className="text-sm font-medium text-slate-800 sm:max-w-[62%]">
                    <span className="font-bold text-indigo-700 mr-1.5">{idx + 1}.</span>
                    {text}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    {SCALE_LABELS.map((opt) => {
                      const active = answers[idx] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleSelect(idx, opt.value)}
                          className={`w-11 h-11 rounded-xl border text-xs font-bold transition flex flex-col items-center justify-center ${
                            active
                              ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                              : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-700"
                          }`}
                          title={`${opt.value} - ${opt.label}`}
                        >
                          <span className="text-sm leading-none">{opt.value}</span>
                          <span className="text-[9px] leading-none mt-0.5 opacity-80">{opt.label}</span>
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
