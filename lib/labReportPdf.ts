import { jsPDF } from "jspdf";

export interface LabReportPdfInput {
  namaSiswa: string;
  nisSiswa: string;
  kelasSiswa: string;
  sekolahSiswa: string;
  classCode?: string;
  academicYear?: string;
  teacherName?: string;
  sessionId: string;
  bahanList: Array<{ nama: string; jenisZat: string; pH: number }>;
  pHCampuran: number;
  warnaLakmusMerah: string;
  warnaLakmusBiru: string;
  evaluasiTebakan?: string;
  gigiHealth: number;
  lambungHealth: number;
  ginjalHealth: number;
}

export function downloadLabReportPdf(data: LabReportPdfInput): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth(); // 210mm
  const margin = 15;
  const contentW = pageW - margin * 2; // 180mm

  const tanggal = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const sifat =
    data.pHCampuran < 6.5 ? "ASAM" : data.pHCampuran > 7.5 ? "BASA" : "NETRAL";
  const sifatRgb: [number, number, number] =
    data.pHCampuran < 6.5
      ? [225, 29, 72]
      : data.pHCampuran > 7.5
      ? [37, 99, 235]
      : [5, 150, 105];

  const merahJadiBiru =
    data.warnaLakmusMerah === "#3B82F6" || data.warnaLakmusMerah === "biru";
  const biruJadiMerah =
    data.warnaLakmusBiru === "#EF4444" || data.warnaLakmusBiru === "merah";

  // ===== 1. HEADER BANNER =====
  doc.setFillColor(67, 56, 202); // Indigo-700
  doc.roundedRect(margin, 12, contentW, 26, 4, 4, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("LEMBAR HASIL PRAKTIKUM VIRTUAL VIREXA", margin + 7, 22.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(
    "Eksperimen Reaksi Asam-Basa Berbasis Interaksi Hand Gesture 3D",
    margin + 7,
    29
  );
  doc.setFontSize(8.5);
  doc.text(`Tanggal: ${tanggal}`, margin + 7, 34.5);

  // ===== 2. IDENTITAS SISWA & KELAS =====
  let y = 44;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentW, 26, 3, 3, "FD");

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(9.5);

  const leftColX = margin + 6;
  const rightColX = margin + contentW / 2 + 4;

  const drawField = (label: string, value: string, x: number, rowY: number) => {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text(label, x, rowY);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(value, x + 28, rowY);
  };

  drawField("Nama Siswa", `: ${data.namaSiswa}`, leftColX, y + 7.5);
  drawField("NIS", `: ${data.nisSiswa}`, rightColX, y + 7.5);
  drawField("Kelas", `: ${data.kelasSiswa}`, leftColX, y + 14.5);
  drawField("Kode Kelas", `: ${data.classCode || "-"}`, rightColX, y + 14.5);
  drawField("Sekolah", `: ${data.sekolahSiswa}`, leftColX, y + 21.5);
  drawField("Tahun Ajaran", `: ${data.academicYear || "2026/2027"}`, rightColX, y + 21.5);

  // ===== 3. TABEL BAHAN YANG DICAMPUR =====
  y += 33;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(67, 56, 202);
  doc.text("1. BAHAN MAKANAN & MINUMAN YANG DICAMPUR", margin, y);

  y += 3.5;
  // Header Tabel
  doc.setFillColor(238, 242, 255);
  doc.setDrawColor(199, 210, 254);
  doc.rect(margin, y, contentW, 8, "FD");
  doc.setTextColor(49, 46, 129);
  doc.setFontSize(9);
  doc.text("No", margin + 5, y + 5.5);
  doc.text("Nama Bahan", margin + 18, y + 5.5);
  doc.text("Sifat Awal", margin + 112, y + 5.5);
  doc.text("pH Bahan", margin + 152, y + 5.5);

  y += 8;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(15, 23, 42);

  if (data.bahanList.length === 0) {
    doc.setDrawColor(226, 232, 240);
    doc.rect(margin, y, contentW, 8, "S");
    doc.text("Belum ada bahan yang dicampur.", margin + 6, y + 5.5);
    y += 8;
  } else {
    data.bahanList.forEach((item, idx) => {
      doc.setDrawColor(226, 232, 240);
      doc.rect(margin, y, contentW, 8, "S");
      doc.setFont("helvetica", "bold");
      doc.text(String(idx + 1), margin + 6, y + 5.5);
      doc.setFont("helvetica", "normal");
      doc.text(item.nama, margin + 18, y + 5.5);
      doc.text(item.jenisZat, margin + 112, y + 5.5);
      doc.setFont("helvetica", "bold");
      doc.text(`pH ${item.pH.toFixed(1)}`, margin + 152, y + 5.5);
      y += 8;
    });
  }

  // ===== 4. HASIL UJI LAKMUS & NILAI pH CAMPURAN =====
  y += 9;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(67, 56, 202);
  doc.text("2. HASIL UJI KERTAS LAKMUS & NILAI pH CAMPURAN", margin, y);

  y += 4;
  const cardW = (contentW - 6) / 2;
  const cardH = 44;

  // Kartu Kiri: Lakmus
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, cardW, cardH, 3, 3, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text("PERUBAHAN KERTAS LAKMUS", margin + 5, y + 7);

  // Badge Lakmus Merah
  doc.setFont("helvetica", "normal");
  doc.setTextColor(15, 23, 42);
  doc.text("Lakmus Merah:", margin + 5, y + 15);
  doc.setFillColor(merahJadiBiru ? 37 : 239, merahJadiBiru ? 99 : 68, merahJadiBiru ? 235 : 68);
  doc.roundedRect(margin + 33, y + 10.5, 44, 6.5, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text(merahJadiBiru ? "BERUBAH JADI BIRU" : "TETAP MERAH", margin + 36, y + 14.8);

  // Badge Lakmus Biru
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text("Lakmus Biru:", margin + 5, y + 24);
  doc.setFillColor(biruJadiMerah ? 239 : 37, biruJadiMerah ? 68 : 99, biruJadiMerah ? 68 : 235);
  doc.roundedRect(margin + 33, y + 19.5, 44, 6.5, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text(biruJadiMerah ? "BERUBAH JADI MERAH" : "TETAP BIRU", margin + 36, y + 23.8);

  if (data.evaluasiTebakan) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.8);
    doc.setTextColor(71, 85, 105);
    const wrappedEval = doc.splitTextToSize(`Catatan: ${data.evaluasiTebakan}`, cardW - 10);
    doc.text(wrappedEval.slice(0, 2), margin + 5, y + 32.5);
  }

  // Kartu Kanan: Nilai pH & Skala Visual
  const rightCardX = margin + cardW + 6;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(rightCardX, y, cardW, cardH, 3, 3, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text("NILAI pH CAMPURAN TERUKUR", rightCardX + 5, y + 7);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.setTextColor(sifatRgb[0], sifatRgb[1], sifatRgb[2]);
  doc.text(data.pHCampuran.toFixed(1), rightCardX + 5, y + 21);

  // Pill Kategori Asam / Basa / Netral
  doc.setFillColor(sifatRgb[0], sifatRgb[1], sifatRgb[2]);
  doc.roundedRect(rightCardX + 30, y + 13.5, 26, 7.5, 3, 3, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text(sifat, rightCardX + 43, y + 18.5, { align: "center" });

  // Skala pH 0 - 14
  const barX = rightCardX + 5;
  const barY = y + 29;
  const barW = cardW - 10;
  const segColors: [number, number, number][] = [
    [239, 68, 68],
    [249, 115, 22],
    [234, 179, 8],
    [16, 185, 129],
    [59, 130, 246],
    [99, 102, 241],
  ];
  const segW = barW / segColors.length;
  segColors.forEach((c, i) => {
    doc.setFillColor(c[0], c[1], c[2]);
    doc.rect(barX + i * segW, barY, segW, 4, "F");
  });

  // Marker posisi pH
  const phRatio = Math.max(0, Math.min(1, data.pHCampuran / 14));
  const markerX = barX + phRatio * barW;
  doc.setFillColor(15, 23, 42);
  doc.setDrawColor(255, 255, 255);
  doc.circle(markerX, barY + 2, 2.6, "FD");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("0 (Asam)", barX, barY + 8.5);
  doc.text("7 (Netral)", barX + barW / 2, barY + 8.5, { align: "center" });
  doc.text("14 (Basa)", barX + barW, barY + 8.5, { align: "right" });

  // ===== 5. PENGARUH TERHADAP 3 ORGAN TUBUH =====
  y += cardH + 10;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(67, 56, 202);
  doc.text("3. PENGARUH LARUTAN TERHADAP 3 ORGAN TUBUH", margin, y);

  y += 4;
  const organW = (contentW - 8) / 3;
  const organH = 44;

  const organs = [
    {
      title: "Gigi (Lapisan Luar)",
      affected: data.gigiHealth < 80,
      status: data.gigiHealth < 80 ? "Perlu Hati-hati (pH < 5,5)" : "Aman & Kuat",
      desc:
        data.gigiHealth < 80
          ? "Sifat asam dapat perlahan menipiskan lapisan luar gigi jika sering dikonsumsi. Kumur air putih setelahnya."
          : "Lapisan luar gigi tetap kuat, bersih, dan terlindungi dari pengikisan asam.",
    },
    {
      title: "Lambung (Perut)",
      affected: data.lambungHealth < 80,
      status: data.lambungHealth < 80 ? "Bisa Terasa Perih (pH < 3,5)" : "Nyaman & Aman",
      desc:
        data.lambungHealth < 80
          ? "Keasaman tinggi dapat mengiritasi dinding dalam lambung bila dikonsumsi saat perut kosong."
          : "Dinding lambung tetap nyaman dan aman mencerna makanan atau minuman ini.",
    },
    {
      title: "Ginjal",
      affected: data.ginjalHealth < 80,
      status: data.ginjalHealth < 80 ? "Kerja Ekstra (pH < 3,0)" : "Bekerja Ringan",
      desc:
        data.ginjalHealth < 80
          ? "Ginjal bekerja lebih keras menyaring kelebihan zat asam. Biasakan minum air putih cukup."
          : "Kedua ginjal menyaring cairan tubuh dengan ringan dan menjaga keseimbangan tubuh.",
    },
  ];

  organs.forEach((org, idx) => {
    const ox = margin + idx * (organW + 4);
    if (org.affected) {
      doc.setFillColor(255, 241, 242);
      doc.setDrawColor(254, 205, 211);
    } else {
      doc.setFillColor(236, 253, 245);
      doc.setDrawColor(167, 243, 208);
    }
    doc.roundedRect(ox, y, organW, organH, 3, 3, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(org.title, ox + 4, y + 7.5);

    doc.setFontSize(8);
    if (org.affected) {
      doc.setTextColor(190, 18, 60);
    } else {
      doc.setTextColor(4, 120, 87);
    }
    doc.text(org.status, ox + 4, y + 13.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    const wrappedDesc = doc.splitTextToSize(org.desc, organW - 8);
    doc.text(wrappedDesc, ox + 4, y + 20);
  });

  // ===== 6. CATATAN EDUKASI & PARAF GURU PEMBUAT KODE KELAS =====
  y += organH + 12;
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageW - margin, y);

  y += 7;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text("Catatan Edukasi:", margin, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const noteLines = doc.splitTextToSize(
    "Visualisasi organ pada laporan ini merupakan pengingat konseptual pembelajaran IPA tentang sifat asam-basa, bukan diagnosis medis.",
    105
  );
  doc.text(noteLines, margin, y + 5);
  doc.setTextColor(100, 116, 139);
  doc.text(`ID Sesi Praktikum: ${data.sessionId || "-"}`, margin, y + 18);

  // Kolom Paraf Guru (Otomatis menampilkan nama guru pembuat kode kelas!)
  const signCenterX = pageW - margin - 32;
  doc.setTextColor(30, 41, 59);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text("Mengetahui,", signCenterX, y, { align: "center" });
  doc.text("Guru Mata Pelajaran IPA", signCenterX, y + 4.5, { align: "center" });

  doc.setDrawColor(148, 163, 184);
  doc.line(signCenterX - 28, y + 24, signCenterX + 28, y + 24);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(
    data.teacherName && data.teacherName.trim()
      ? data.teacherName.trim()
      : "Guru Mata Pelajaran IPA",
    signCenterX,
    y + 29,
    { align: "center" }
  );

  const safeName = data.namaSiswa.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 30) || "Siswa";
  doc.save(`Laporan_Praktikum_VIREXA_${safeName}.pdf`);
}

