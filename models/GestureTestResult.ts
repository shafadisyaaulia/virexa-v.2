import mongoose, { Schema, model, models } from "mongoose";

export interface IGestureTestResult {
  testId: string;
  userId?: string;
  participantId: string; // Misal P001, P002, atau NIS
  sessionId: string;
  gestureName: "Index Pointing" | "Thumb Up" | "Open Palm" | "Peace" | "Fist";
  trialNumber: number;
  expectedGesture: string;
  detectedGesture: string;
  detectionStatus: "CORRECT" | "INCORRECT" | "UNDETECTED";
  confidenceScore: number;
  responseTimeMs: number;
  fps?: number;
  testEnvironment: {
    lighting: "Terang" | "Sedang" | "Redup";
    handDistance: "Dekat (<40cm)" | "Sedang (40-70cm)" | "Jauh (>70cm)";
    device: string;
  };
  createdAt: Date;
}

const GestureTestResultSchema = new Schema<IGestureTestResult>(
  {
    testId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    participantId: { type: String, required: true, index: true },
    sessionId: { type: String, required: true, index: true },
    gestureName: {
      type: String,
      enum: ["Index Pointing", "Thumb Up", "Open Palm", "Peace", "Fist"],
      required: true,
      index: true,
    },
    trialNumber: { type: Number, required: true },
    expectedGesture: { type: String, required: true },
    detectedGesture: { type: String, required: true },
    detectionStatus: {
      type: String,
      enum: ["CORRECT", "INCORRECT", "UNDETECTED"],
      required: true,
      index: true,
    },
    confidenceScore: { type: Number, default: 0 },
    responseTimeMs: { type: Number, default: 0 },
    fps: { type: Number, default: 0 },
    testEnvironment: {
      lighting: { type: String, default: "Terang" },
      handDistance: { type: String, default: "Sedang (40-70cm)" },
      device: { type: String, default: "Web Browser Desktop/Laptop" },
    },
    createdAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

GestureTestResultSchema.index({ gestureName: 1, detectionStatus: 1 });

export default models.GestureTestResult || model<IGestureTestResult>("GestureTestResult", GestureTestResultSchema);

