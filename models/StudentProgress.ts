import { Schema, model, models } from "mongoose";

export type LearningStage = "identity" | "pre-test" | "materials" | "virtual-lab" | "post-test";
export type LearningStatus = "in-progress" | "awaiting-lkpd" | "completed";

export interface IStudentProgress {
  nis: string;
  nama: string;
  sekolah?: string;
  kelas?: string;
  stage: LearningStage;
  status: LearningStatus;
  preTestScore?: number;
  postTestScore?: number;
  learningGain?: number;
  lkpdScore?: number;
  materialsPassed?: boolean;
  virtualLabCompleted?: boolean;
  updatedAt: Date;
}

const StudentProgressSchema = new Schema<IStudentProgress>(
  {
    nis: { type: String, required: true, unique: true, index: true },
    nama: { type: String, required: true, trim: true },
    sekolah: { type: String, default: "" },
    kelas: { type: String, default: "" },
    stage: {
      type: String,
      enum: ["identity", "pre-test", "materials", "virtual-lab", "post-test"],
      default: "identity",
    },
    status: {
      type: String,
      enum: ["in-progress", "awaiting-lkpd", "completed"],
      default: "in-progress",
    },
    preTestScore: { type: Number },
    postTestScore: { type: Number },
    learningGain: { type: Number },
    lkpdScore: { type: Number },
    materialsPassed: { type: Boolean, default: false },
    virtualLabCompleted: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

export default models.StudentProgress || model<IStudentProgress>("StudentProgress", StudentProgressSchema);
