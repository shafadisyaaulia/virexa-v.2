import mongoose, { Schema, model, models } from "mongoose";

export interface IObservationItem {
  namaZat: string;
  pH: number;
  sifat: "Asam" | "Basa" | "Netral";
  lakmusMerah: string;
  lakmusBiru: string;
  dampakEmailGigi?: string;
  dampakLambung?: string;
  dampakGinjal?: string;
}

export interface IReflectionAnswer {
  pertanyaanId: string;
  pertanyaan: string;
  jawaban: string;
}

export interface ILKPD {
  lkpdId: string;
  userId?: string;
  nis: string;
  namaKelompok: string;
  kelas?: string;
  sessionId: string;
  observationData: IObservationItem[];
  reflectionAnswers: IReflectionAnswer[];
  teacherScore?: number;
  teacherFeedback?: string;
  submissionStatus: "draft" | "submitted" | "graded";
  submittedAt?: Date;
  assessedAt?: Date;
  assessedBy?: string; // Nama guru atau teacher userId
  createdAt: Date;
  updatedAt: Date;
}

const ObservationItemSchema = new Schema<IObservationItem>(
  {
    namaZat: { type: String, required: true },
    pH: { type: Number, required: true },
    sifat: { type: String, enum: ["Asam", "Basa", "Netral"], required: true },
    lakmusMerah: { type: String, required: true },
    lakmusBiru: { type: String, required: true },
    dampakEmailGigi: { type: String },
    dampakLambung: { type: String },
    dampakGinjal: { type: String },
  },
  { _id: false }
);

const ReflectionAnswerSchema = new Schema<IReflectionAnswer>(
  {
    pertanyaanId: { type: String, required: true },
    pertanyaan: { type: String, required: true },
    jawaban: { type: String, default: "" },
  },
  { _id: false }
);

const LKPDSchema = new Schema<ILKPD>(
  {
    lkpdId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    nis: { type: String, required: true, index: true },
    namaKelompok: { type: String, required: true },
    kelas: { type: String, default: "" },
    sessionId: { type: String, required: true, index: true },
    observationData: [ObservationItemSchema],
    reflectionAnswers: [ReflectionAnswerSchema],
    teacherScore: { type: Number, min: 0, max: 100 },
    teacherFeedback: { type: String, default: "" },
    submissionStatus: {
      type: String,
      enum: ["draft", "submitted", "graded"],
      default: "submitted",
      index: true,
    },
    submittedAt: { type: Date, default: Date.now },
    assessedAt: { type: Date },
    assessedBy: { type: String },
  },
  {
    timestamps: true,
  }
);

LKPDSchema.index({ nis: 1, sessionId: 1 });

export default models.LKPD || model<ILKPD>("LKPD", LKPDSchema);

