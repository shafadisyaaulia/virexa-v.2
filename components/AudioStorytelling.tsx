import { useState } from 'react';

export default function AudioStorytellingTextToSpeech() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // Naskah cerita yang santai dan tidak kaku
  const ceritaAndi = `
    Halo, Agen VIREXA! Coba deh dengerin cerita ini bentar. 
    Kenalin, ada temen kita namanya Andi. Si Andi ini hobi banget nongkrong di kantin sekolah sambil minum cola dingin pas jam istirahat. Seger sih, tapi akhir-akhir ini Andi sering megangin perutnya sambil merintih kesakitan karena lambungnya perih banget. Pas diperiksa ke dokter, ternyata asam lambung Andi lagi naik parah akibat keseringan minum cairan ber-pH asam tinggi tanpa jeda. 
    Nah, dokter menyarankan Andi buat puasa cola dulu dan menyuruh dia minum air kelapa atau susu murni hangat buat bantu netralin kembali kondisi lambungnya. 
    Sekarang, tugas kelompok kalian di meja praktikum virtual adalah menyelidiki: seberapa asam sih minuman cola dan cuka apel itu dibanding air kelapa dan susu? Dan apa beneran bisa merusak organ dalam kalau diminum berlebihan? 
    Yuk, buat Spesialis Auditori, ceritain ulang kisah Andi ini ke temen sekelompokmu, biar Spesialis Notulen bisa langsung nulis hipotesis awal kalian di LKPD fisik. Selamat bereksperimen!
  `;

  const handlePlayVoice = () => {
    // Cek apakah browser mendukung Text to Speech
    if ('speechSynthesis' in window) {
      // Jika sedang memutar, maka klik selanjutnya akan membatalkan/stop
      if (isPlaying) {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(ceritaAndi);
      
      // Setelan bahasa Indonesia
      utterance.lang = 'id-ID'; 
      
      // Modifikasi suara agar tidak kaku
      utterance.pitch = 1.15; // Dibuat sedikit lebih tinggi agar terdengar ceria/muda
      utterance.rate = 1.05;  // Kecepatan sedikit dinaikkan agar natural seperti orang mengobrol

      utterance.onstart = () => {
        setIsPlaying(true);
      };

      utterance.onend = () => {
        setIsPlaying(false);
        setIsFinished(true);
      };

      utterance.onerror = () => {
        setIsPlaying(false);
      };

      // Jalankan suara
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Waduh, browser kamu belum mendukung fitur suara otomatis ini nih. Coba pakai Google Chrome terbaru ya!');
    }
  };

  return (
    <div className="max-w-md mx-auto my-10 p-6 bg-slate-800 text-white rounded-2xl shadow-xl border border-slate-700 text-center">
      <div className="mb-4">
        <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-indigo-600 rounded-full text-indigo-100">
          Fase Pra-Praktikum: Auditori Aspect
        </span>
      </div>
      
      <h2 className="text-xl font-bold mb-2">🎙️ Misi 1: Dengarkan Kisah Andi</h2>
      <p className="text-sm text-slate-400 mb-6">
        Khusus untuk **Spesialis Auditori**, silakan pasang headphone dan dengarkan masalah kontekstual berikut sebelum meja simulasi diaktifkan.
      </p>

      <div className="flex flex-col items-center gap-4">
        <button
          onClick={handlePlayVoice}
          className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold transition-all ${
            isPlaying 
              ? 'bg-amber-500 hover:bg-amber-600 animate-pulse' 
              : 'bg-indigo-500 hover:bg-indigo-600'
          }`}
        >
          {isPlaying ? '⏸️' : '▶️'}
        </button>

        <p className="text-xs text-slate-400">
          {isPlaying ? 'Sedang membacakan cerita...' : isFinished ? 'Cerita selesai didengar!' : 'Klik tombol play untuk mendengarkan suara otomatis'}
        </p>

        {/* Tombol ke Lab Virtual yang terkunci sampai suara selesai dibacakan */}
        <button
          disabled={!isFinished}
          className={`w-full mt-4 py-3 px-4 rounded-xl font-semibold text-sm transition-all ${
            isFinished
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer'
              : 'bg-slate-700 text-slate-500 cursor-not-allowed'
          }`}
        >
          {isFinished ? 'Buka Meja Eksperimen Virtual 🚀' : 'Kunci Lab (Dengarkan Audio Dahulu)'}
        </button>
      </div>
    </div>
  );
}