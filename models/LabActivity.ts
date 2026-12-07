import { Schema, model, models } from "mongoose";

export interface ILabActivity {
  activityId?: string;
  userId?: string;
  participantId: string;
  nis?: string;
  sessionId: string;
  startTime: Date;
  endTime?: Date;
  durationSeconds?: number;
  interactionMode: "gesture" | "manual";
  selectedReagents: Array<{
    nama: string;
    pH: number;
    waktuPilih: Date;
  }>;
  reagentSequence: Array<{
    reagen: string;
    urutan: number;
    waktuDituang: Date;
  }>;
  totalReagen: number;
  litmusTest?: {
    dilakukan: boolean;
    warnaMerahAkhir: string;
    warnaBiruAkhir: string;
    tebakanSiswaMerah?: string;
    tebakanSiswaBiru?: string;
    evaluasiTebakan?: string;
    waktuUji?: Date;
  };
  simulatedPH: number;
  organResponses?: {
    gigiHealth: number;
    lambungHealth: number;
    ginjalHealth: number;
    gigiRusak: boolean;
    lambungIritasi: boolean;
    ginjalToksik: boolean;
  };
  status: "in-progress" | "completed";
  catatan?: string;
  metadata?: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
}

const LabActivitySchema = new Schema<ILabActivity>(
  {
    activityId: { type: String, index: true },
    userId: { type: String, index: true },
    participantId: { type: String, required: true, index: true },
    nis: { type: String, index: true },
    sessionId: { type: String, required: true, unique: true, index: true },
    startTime: { type: Date, default: Date.now },
    endTime: { type: Date },
    durationSeconds: { type: Number, default: 0 },
    interactionMode: { type: String, enum: ["gesture", "manual"], default: "gesture" },
    selectedReagents: [
      {
        nama: { type: String, required: true },
        pH: { type: Number },
        waktuPilih: { type: Date, default: Date.now },
      },
    ],
    reagentSequence: [
      {
        reagen: { type: String, required: true },
        urutan: { type: Number, required: true },
        waktuDituang: { type: Date, default: Date.now },
      },
    ],
    totalReagen: { type: Number, default: 0 },
    litmusTest: {
      dilakukan: { type: Boolean, default: false },
      warnaMerahAkhir: { type: String, default: "#EF4444" },
      warnaBiruAkhir: { type: String, default: "#3B82F6" },
      tebakanSiswaMerah: { type: String },
      tebakanSiswaBiru: { type: String },
      evaluasiTebakan: { type: String },
      waktuUji: { type: Date },
    },
    simulatedPH: { type: Number, default: 7.0 },
    organResponses: {
      gigiHealth: { type: Number, default: 100 },
      lambungHealth: { type: Number, default: 100 },
      ginjalHealth: { type: Number, default: 100 },
      gigiRusak: { type: Boolean, default: false },
      lambungIritasi: { type: Boolean, default: false },
      ginjalToksik: { type: Boolean, default: false },
    },
    status: { type: String, enum: ["in-progress", "completed"], default: "in-progress" },
    catatan: { type: String },
    metadata: { type: Schema.Types.Mixed },
  },
  {
    timestamps: true,
  }
);

export default models.LabActivity || model<ILabActivity>("LabActivity", LabActivitySchema);

