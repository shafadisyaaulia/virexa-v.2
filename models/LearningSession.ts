import mongoose, { Schema, model, models } from "mongoose";

export interface ILearningSession {
  sessionId: string;
  userId?: string;
  nis: string;
  nama: string;
  kelas?: string;
  sessionStart: Date;
  sessionEnd?: Date;
  sessionStatus: "active" | "completed" | "expired";
  deviceInformation?: {
    userAgent?: string;
    screenWidth?: number;
    screenHeight?: number;
    platform?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const LearningSessionSchema = new Schema<ILearningSession>(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    nis: { type: String, required: true, index: true },
    nama: { type: String, required: true },
    kelas: { type: String, default: "" },
    sessionStart: { type: Date, default: Date.now },
    sessionEnd: { type: Date },
    sessionStatus: {
      type: String,
      enum: ["active", "completed", "expired"],
      default: "active",
      index: true,
    },
    deviceInformation: {
      userAgent: { type: String },
      screenWidth: { type: Number },
      screenHeight: { type: Number },
      platform: { type: String },
    },
  },
  {
    timestamps: true,
  }
);

// Compound index untuk query riwayat sesi per siswa
LearningSessionSchema.index({ nis: 1, sessionStart: -1 });

export default models.LearningSession || model<ILearningSession>("LearningSession", LearningSessionSchema);

