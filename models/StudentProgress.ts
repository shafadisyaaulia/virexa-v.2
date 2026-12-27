import mongoose, { Schema, model, models } from "mongoose";

export type LearningStage = "identity" | "pre-test" | "materials" | "virtual-lab" | "post-test";
export type LearningStatus = "in-progress" | "awaiting-lkpd" | "completed";

export interface IStudentProgress {
  userId?: string;
  nis: string;
  nama: string;
  name?: string; // alias
  sekolah?: string;
  kelas?: string;
  classCode?: string;
  academicYear?: string;
  stage: LearningStage;
  currentStage?: LearningStage; // alias
  status: LearningStatus;
  completionStatus?: LearningStatus; // alias
  activeSessionId?: string;
  preTestScore?: number;
  postTestScore?: number;
  learningGain?: number;
  nGain?: number; // alias
  lkpdScore?: number;
  materialsPassed?: boolean;
  virtualLabCompleted?: boolean;
  startedAt?: Date;
  completedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const StudentProgressSchema = new Schema<IStudentProgress>(
  {
    userId: { type: String, index: true },
    nis: { type: String, required: true, unique: true, index: true },
    nama: { type: String, required: true, trim: true },
    name: { type: String, trim: true },
    sekolah: { type: String, default: "" },
    kelas: { type: String, default: "" },
    classCode: { type: String, trim: true, uppercase: true, index: true },
    academicYear: { type: String, trim: true, index: true },
    stage: {
      type: String,
      enum: ["identity", "pre-test", "materials", "virtual-lab", "post-test"],
      default: "identity",
      index: true,
    },
    currentStage: {
      type: String,
      enum: ["identity", "pre-test", "materials", "virtual-lab", "post-test"],
    },
    status: {
      type: String,
      enum: ["in-progress", "awaiting-lkpd", "completed"],
      default: "in-progress",
      index: true,
    },
    completionStatus: {
      type: String,
      enum: ["in-progress", "awaiting-lkpd", "completed"],
    },
    activeSessionId: { type: String, index: true },
    preTestScore: { type: Number },
    postTestScore: { type: Number },
    learningGain: { type: Number },
    nGain: { type: Number },
    lkpdScore: { type: Number },
    materialsPassed: { type: Boolean, default: false },
    virtualLabCompleted: { type: Boolean, default: false },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

StudentProgressSchema.pre("save", function (next) {
  if (this.nama && !this.name) this.name = this.nama;
  if (this.stage && !this.currentStage) this.currentStage = this.stage;
  if (this.status && !this.completionStatus) this.completionStatus = this.status;
  if (typeof this.learningGain === "number" && typeof this.nGain !== "number") this.nGain = this.learningGain;
  if (typeof this.nGain === "number" && typeof this.learningGain !== "number") this.learningGain = this.nGain;
  next();
});

export default models.StudentProgress || model<IStudentProgress>("StudentProgress", StudentProgressSchema);
