// Clean Architecture - Service Layer (Student Auth without Email + Smart Roster Import)

import {
  RosterImportRow,
  StudentLoginInput,
  StudentLoginResult,
} from "../domain/entities";
import { IStudentRosterRepository } from "../repository/interfaces";

export class StudentAuthService {
  constructor(private readonly rosterRepo: IStudentRosterRepository) {}

  async loginWithNis(input: StudentLoginInput): Promise<StudentLoginResult> {
    const nis = input.nis.trim();
    const nama = input.nama.trim();
    const kelas = input.kelas.trim();
    const sekolah = (input.sekolah || "SMP Negeri 8 Banda Aceh").trim();
    const sessionCode = input.sessionCode.trim().toUpperCase();

    if (!nis || !nama || !kelas || !sessionCode) {
      throw new Error("NIS, Nama Lengkap, Kelas, dan Kode Sesi wajib diisi.");
    }

    // Validasi kode sesi kelas sederhana (dapat disesuaikan oleh guru)
    if (sessionCode.length < 4) {
      throw new Error("Kode Sesi kelas tidak valid.");
    }

    const existing = await this.rosterRepo.findByNis(nis);
    const newSessionId = `SESS-${nis}-${Date.now()}`;

    if (existing) {
      // Cegah salah ketik NIS teman: cocokkan nama (case-insensitive, minimal kata pertama sama)
      const existingFirst = existing.nama.toLowerCase().split(/\s+/)[0];
      const inputFirst = nama.toLowerCase().split(/\s+/)[0];
      if (existingFirst !== inputFirst) {
        throw new Error(
          `NIS ${nis} sudah terdaftar atas nama "${existing.nama}". Periksa kembali NIS Anda agar tidak tertukar dengan teman.`
        );
      }

      // Single Active Session Lock
      if (
        existing.activeSessionId &&
        existing.lockedByDevice &&
        input.deviceInfo &&
        existing.lockedByDevice !== input.deviceInfo
      ) {
        throw new Error(
          `NIS ${nis} sedang aktif digunakan di perangkat lain. Hubungi guru jika ini kesalahan.`
        );
      }

      await this.rosterRepo.updateActiveSession(nis, newSessionId, input.deviceInfo);

      return {
        nis: existing.nis,
        nama: existing.nama,
        kelas: existing.kelas,
        sekolah: existing.sekolah,
        sessionId: newSessionId,
        isNewRegistration: false,
      };
    }

    // Auto-Lock jika guru belum sempat import roster
    const created = await this.rosterRepo.createOrLockStudent({
      nis,
      nama,
      kelas,
      sekolah,
      activeSessionId: newSessionId,
      lockedByDevice: input.deviceInfo || null,
    });

    return {
      nis: created.nis,
      nama: created.nama,
      kelas: created.kelas,
      sekolah: created.sekolah,
      sessionId: newSessionId,
      isNewRegistration: true,
    };
  }

  async importRoster(rows: RosterImportRow[]): Promise<{ inserted: number; updated: number }> {
    const validRows = rows
      .map((r) => ({
        nis: String(r.nis || "").trim(),
        nama: String(r.nama || "").trim(),
        kelas: String(r.kelas || "").trim(),
        sekolah: String(r.sekolah || "SMP Negeri 8 Banda Aceh").trim(),
      }))
      .filter((r) => r.nis && r.nama && r.kelas);

    if (validRows.length === 0) {
      throw new Error("Tidak ada baris data siswa yang valid (NIS, Nama, dan Kelas wajib ada).");
    }

    return await this.rosterRepo.bulkUpsertRoster(validRows);
  }
}
