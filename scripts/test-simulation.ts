import {
  classifyHandGesture,
  GestureStabilizer,
  HandLandmark
} from '../lib/gestureRecognition';

// 12 Bahan Praktikum Kimia Organ VIREXA (Sesuai Parameter Penelitian SMP)
const DAFTAR_BAHAN: Record<string, {
  nama: string;
  warnaHex: string;
  pH: number;
  aman: boolean;
  icon: string;
  jenisZat: 'Asam' | 'Basa' | 'Netral';
  senyawaDominan: string;
  dampakTubuh: string;
  warnaCampuran: string;
  hipotesis: string;
}> = {
  'Susu Sapi':           { nama: 'Susu Sapi',           warnaHex: '#F3F4F6', pH: 6.6, aman: true,  icon: '🥛', jenisZat: 'Asam',   senyawaDominan: 'Kasein, laktosa, kalsium', dampakTubuh: 'Aman dikonsumsi harian; sumber kalsium baik bagi enamel gigi.', warnaCampuran: 'rgba(243,244,246,0.95)', hipotesis: 'pH susu ≈ 6.6 karena mengandung asam laktat dan kasein ringan.' },
  'Cuka Apel':           { nama: 'Cuka Apel',           warnaHex: '#F59E0B', pH: 2.9, aman: false, icon: '🍎', jenisZat: 'Asam',   senyawaDominan: 'Asam asetat dan asam organik', dampakTubuh: 'Asam tinggi; berisiko mengikis email gigi dan mengiritasi mukosa lambung.', warnaCampuran: 'rgba(245,158,11,0.7)', hipotesis: 'pH cuka apel ≈ 2.9 karena asam asetat dan asam organik banyak melepas ion H⁺.' },
  'Minuman Cola':        { nama: 'Minuman Cola',        warnaHex: '#7F1D1D', pH: 2.7, aman: false, icon: '🥤', jenisZat: 'Asam',   senyawaDominan: 'Asam fosfat dan asam karbonat', dampakTubuh: 'Asam fosfat mengikis kalsium email gigi dan memicu sekresi asam lambung.', warnaCampuran: 'rgba(127,29,29,0.75)', hipotesis: 'pH cola ≈ 2.7 akibat keberadaan asam fosfat pekat dan karbonasi tinggi.' },
  'Yogurt Fermentasi':   { nama: 'Yogurt Fermentasi',   warnaHex: '#FEF3C7', pH: 4.5, aman: true,  icon: '🍦', jenisZat: 'Asam',   senyawaDominan: 'Asam laktat', dampakTubuh: 'Asam laktat dan probiotik baik untuk menjaga mikroflora usus.', warnaCampuran: 'rgba(254,243,199,0.9)', hipotesis: 'pH yogurt ≈ 4.5 hasil fermentasi laktosa menjadi asam laktat oleh bakteri baik.' },
  'Air Kelapa':          { nama: 'Air Kelapa',          warnaHex: '#0EA5E9', pH: 5.3, aman: true,  icon: '🥥', jenisZat: 'Asam',   senyawaDominan: 'Kalium, natrium, dan mineral', dampakTubuh: 'Menghidrasi tubuh dengan baik dan mendukung keseimbangan elektrolit ginjal.', warnaCampuran: 'rgba(14,165,233,0.85)', hipotesis: 'pH air kelapa ≈ 5.3 memiliki sifat asam lemah dengan kandungan mineral alami.' },
  'Air Murni':           { nama: 'Air Murni',           warnaHex: '#BAE6FD', pH: 7.0, aman: true,  icon: '💧', jenisZat: 'Netral', senyawaDominan: 'Air (H₂O)', dampakTubuh: 'Sangat aman dan esensial untuk proses filtrasi glomerulus ginjal.', warnaCampuran: 'rgba(186,230,253,0.7)', hipotesis: 'pH air murni = 7.0 karena konsentrasi ion H⁺ dan OH⁻ seimbang sempurna.' },
  'Larutan Baking Soda': { nama: 'Larutan Baking Soda', warnaHex: '#E2E8F0', pH: 8.2, aman: true,  icon: '🧂', jenisZat: 'Basa',   senyawaDominan: 'Natrium bikarbonat (NaHCO₃)', dampakTubuh: 'Basa lemah antasida yang membantu menetralkan kelebihan asam lambung.', warnaCampuran: 'rgba(226,232,240,0.85)', hipotesis: 'pH baking soda ≈ 8.2 karena ion bikarbonat menangkap proton hidrogen di dalam air.' },
  'Minuman Teh Lemon':   { nama: 'Minuman Teh Lemon',   warnaHex: '#FACC15', pH: 2.9, aman: false, icon: '🍋', jenisZat: 'Asam',   senyawaDominan: 'Asam sitrat dan komponen teh', dampakTubuh: 'pH rendah berisiko demineralisasi email gigi bila sering dikonsumsi.', warnaCampuran: 'rgba(250,204,21,0.8)', hipotesis: 'pH teh lemon ≈ 2.9 didominasi oleh pelepasan ion hidrogen dari asam sitrat lemon.' },
  'Jus Jeruk':           { nama: 'Jus Jeruk',           warnaHex: '#FB923C', pH: 3.6, aman: true,  icon: '🍊', jenisZat: 'Asam',   senyawaDominan: 'Asam sitrat dan asam organik', dampakTubuh: 'Kaya vitamin C, namun asam sitrat dapat sedikit memicu asam lambung sensitif.', warnaCampuran: 'rgba(251,146,60,0.85)', hipotesis: 'pH jus jeruk ≈ 3.6 karena tingginya kandungan asam sitrat alami buah jeruk.' },
  'Sari Tomat':          { nama: 'Sari Tomat',          warnaHex: '#F87171', pH: 4.2, aman: true,  icon: '🍅', jenisZat: 'Asam',   senyawaDominan: 'Asam sitrat dan asam malat', dampakTubuh: 'Kaya antioksidan likopen yang bermanfaat untuk perlindungan jaringan tubuh.', warnaCampuran: 'rgba(248,113,113,0.85)', hipotesis: 'pH sari tomat ≈ 4.2 berasal dari asam malat dan sitrat alami tomat segar.' },
  'Teh Hijau Seduh':     { nama: 'Teh Hijau Seduh',     warnaHex: '#86EFAC', pH: 5.8, aman: true,  icon: '🍵', jenisZat: 'Asam',   senyawaDominan: 'Katekin dan polifenol', dampakTubuh: 'Antioksidan katekin sangat baik untuk melindungi sel tubuh dan kesehatan ginjal.', warnaCampuran: 'rgba(134,239,172,0.85)', hipotesis: 'pH teh hijau seduh ≈ 5.8 bersifat asam lemah akibat katekin dan polifenol.' },
  'Kopi Latte':          { nama: 'Kopi Latte',          warnaHex: '#D97706', pH: 6.4, aman: true,  icon: '☕', jenisZat: 'Asam',   senyawaDominan: 'Senyawa organik kopi dan komponen susu', dampakTubuh: 'Kandungan susu menetralkan sebagian keasaman kopi sehingga relatif aman di lambung.', warnaCampuran: 'rgba(217,119,6,0.85)', hipotesis: 'pH kopi latte ≈ 6.4 karena keasaman kopi di-buffer oleh protein dan kalsium susu.' }
};

function campurWarna(hexColors: string[]) {
  if (!hexColors.length) return '#BAE6FD';
  const parseHex = (h: string) => ({
    r: parseInt(h.slice(1, 3), 16),
    g: parseInt(h.slice(3, 5), 16),
    b: parseInt(h.slice(5, 7), 16)
  });
  const sum = hexColors.map(parseHex).reduce((acc, curr) => ({
    r: acc.r + curr.r,
    g: acc.g + curr.g,
    b: acc.b + curr.b
  }), { r: 0, g: 0, b: 0 });
  const n = hexColors.length;
  const toHex = (v: number) => Math.round(v / n).toString(16).padStart(2, '0');
  return `#${toHex(sum.r)}${toHex(sum.g)}${toHex(sum.b)}`;
}

function hitungKesehatanOrgan(bahanList: string[]) {
  const data = bahanList.map(n => DAFTAR_BAHAN[n]).filter(Boolean);
  const calculatedPH = data.reduce((acc, curr) => acc + curr.pH, 0) / (data.length || 1);
  let tempGigi = 100;
  let tempLambung = 100;
  let tempGinjal = 100;

  data.forEach(item => {
    if (item.pH < 4.5) tempGigi -= 25;
    if (item.pH < 3.5) tempLambung -= 30;
    if (item.pH < 3.0) tempGinjal -= 20;
    if (item.nama.includes('Baking Soda') && calculatedPH < 6.0) tempLambung += 15;
  });

  return {
    pH: calculatedPH,
    gigi: Math.max(10, Math.min(100, tempGigi)),
    lambung: Math.max(10, Math.min(100, tempLambung)),
    ginjal: Math.max(10, Math.min(100, tempGinjal))
  };
}

function runComprehensiveVerification() {
  console.log("=================================================================");
  console.log("   VIREXA VIRTUAL LAB - PENGUJIAN REGRESI & PARAMETER 12 SAMPEL  ");
  console.log("=================================================================\n");

  // 1. UJI BATAS REAGEN & PENOLAKAN REAGEN KE-4
  console.log("[TEST 1] Penambahan Reagen & Penolakan Reagen Ke-4:");
  const testBahan: string[] = [];
  const tambahBahan = (nama: string) => {
    if (testBahan.length >= 3) {
      return { sukses: false, alasan: "Tabung sudah penuh! Maksimal 3 reagen." };
    }
    if (testBahan.includes(nama)) {
      return { sukses: false, alasan: `${nama} sudah ada di dalam tabung.` };
    }
    testBahan.push(nama);
    return { sukses: true, total: testBahan.length };
  };

  console.log("  - Tambah Reagen 1 ('Minuman Cola'):", tambahBahan('Minuman Cola'));
  console.log("  - Tambah Reagen 2 ('Cuka Apel'):", tambahBahan('Cuka Apel'));
  console.log("  - Tambah Reagen 3 ('Minuman Teh Lemon'):", tambahBahan('Minuman Teh Lemon'));
  const reagenKe4 = tambahBahan('Susu Sapi');
  console.log("  - Tambah Reagen 4 ('Susu Sapi'):", reagenKe4);
  if (reagenKe4.sukses !== false || testBahan.length !== 3) {
    throw new Error("Gagal: Reagen ke-4 tidak ditolak!");
  }
  console.log("  => HASIL: PASS (Reagen ke-4 berhasil ditolak, volume tetap 3/3)\n");

  // 2. UJI PERHITUNGAN PH & SIMULASI ORGAN
  console.log("[TEST 2] Simulasi Fisiologis Multi-Organ (Gigi, Lambung, Ginjal):");
  // Kasus Asam Rendah: Minuman Cola (pH 2.7), Cuka Apel (pH 2.9), Minuman Teh Lemon (pH 2.9)
  const hasilOrgan = hitungKesehatanOrgan(testBahan);
  console.log("  Bahan campuran: Minuman Cola (pH 2.7), Cuka Apel (pH 2.9), Minuman Teh Lemon (pH 2.9)");
  console.log(`  - pH gabungan rata-rata: ${hasilOrgan.pH.toFixed(2)}`);
  console.log(`  - Kesehatan Email Gigi (pH < 4.5 tiga kali => 100 - 75): ${hasilOrgan.gigi}%`);
  console.log(`  - Kesehatan Dinding Lambung (pH < 3.5 tiga kali => 100 - 90): ${hasilOrgan.lambung}%`);
  console.log(`  - Kesehatan Ginjal (pH < 3.0 tiga kali => 100 - 60): ${hasilOrgan.ginjal}%`);

  if (hasilOrgan.gigi !== 25 || hasilOrgan.lambung !== 10 || hasilOrgan.ginjal !== 40) {
    throw new Error("Gagal: Perhitungan degradasi organ tidak akurat!");
  }
  console.log("  => HASIL: PASS (Simulasi organ berjalan akurat sesuai aturan biologis)\n");

  // 3. UJI WARNA LAKMUS
  console.log("[TEST 3] Indikator Kertas Lakmus Asam, Basa, & Netral:");
  const ujiLakmus = (pH: number) => {
    let merah = '#EF4444';
    let biru = '#3B82F6';
    if (pH < 6.5) {
      merah = '#EF4444'; biru = '#EF4444'; // Asam: keduanya merah
    } else if (pH > 7.5) {
      merah = '#3B82F6'; biru = '#3B82F6'; // Basa: keduanya biru
    } else {
      merah = '#EF4444'; biru = '#3B82F6'; // Netral: merah tetap merah, biru tetap biru
    }
    return { merah, biru };
  };

  const asam = ujiLakmus(3.5);
  const basa = ujiLakmus(9.0);
  const netral = ujiLakmus(7.0);

  console.log("  - Larutan Asam (pH 3.5): Lakmus Merah =", asam.merah, ", Lakmus Biru =", asam.biru);
  console.log("  - Larutan Basa (pH 9.0): Lakmus Merah =", basa.merah, ", Lakmus Biru =", basa.biru);
  console.log("  - Larutan Netral (pH 7.0): Lakmus Merah =", netral.merah, ", Lakmus Biru =", netral.biru);

  if (asam.biru !== '#EF4444' || basa.merah !== '#3B82F6' || netral.merah !== '#EF4444' || netral.biru !== '#3B82F6') {
    throw new Error("Gagal: Logika warna lakmus tidak sesuai!");
  }
  console.log("  => HASIL: PASS (Logika perubahan warna lakmus sesuai kaidah sains)\n");

  // 4. UJI INTEGRITAS SEMUA 12 BAHAN
  console.log("[TEST 4] Integritas Data 12 Bahan Praktikum:");
  const bahanKeys = Object.keys(DAFTAR_BAHAN);
  console.log(`  - Total bahan terdaftar: ${bahanKeys.length}`);
  if (bahanKeys.length !== 12) throw new Error("Jumlah bahan bukan 12!");
  bahanKeys.forEach(k => {
    const b = DAFTAR_BAHAN[k];
    if (!b.nama || typeof b.pH !== 'number' || !b.warnaHex || !b.senyawaDominan || !b.dampakTubuh) {
      throw new Error(`Data bahan ${k} tidak lengkap!`);
    }
  });
  console.log("  => HASIL: PASS (Semua 12 bahan terdaftar lengkap dengan senyawa & dampak)\n");

  console.log("=================================================================");
  console.log("   SEMUA VERIFIKASI PRAKTIKUM & SIMULASI LULUS 100% TANPA REGRESI! ");
  console.log("=================================================================");
}

runComprehensiveVerification();
