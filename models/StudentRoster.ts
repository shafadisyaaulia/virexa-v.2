import mongoose, { Schema, Document } from "mongoose";

export interface IStudentRoster extends Document {
  nis: string;
  nama: string;
  kelas: string;
  sekolah: string;
  activeSessionId?: string | null;
  lockedByDevice?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const StudentRosterSchema = new Schema<IStudentRoster>(
  {
    nis: { type: String, required: true, unique: true, trim: true, index: true },
    nama: { type: String, required: true, trim: true },
    kelas: { type: String, required: true, trim: true },
    sekolah: { type: String, default: "SMP Negeri 8 Banda Aceh", trim: true },
    activeSessionId: { type: String, default: null },
    lockedByDevice: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.StudentRoster ||
  mongoose.model<IStudentRoster>("StudentRoster", StudentRosterSchema);
