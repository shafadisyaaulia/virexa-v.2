import mongoose, { Schema, model, models } from "mongoose";

export interface IGestureSequence {
  sequenceId: string;
  nis: string;
  sessionId: string;
  label: "POINTING" | "THUMB_UP" | "OPEN_PALM" | "PEACE" | "FIST" | "IDLE";
  frames: number[][][]; // Shape: [T][21][3] -> T frames, 21 landmarks, (x, y, z)
  frameCount: number;
  fps?: number;
  device?: string;
  lighting?: string;
  capturedAt: Date;
}

const GestureSequenceSchema = new Schema<IGestureSequence>(
  {
    sequenceId: { type: String, required: true, unique: true, index: true },
    nis: { type: String, required: true, index: true }, // Penting untuk Subject-Independent Split (S2 Q2)
    sessionId: { type: String, required: true, index: true },
    label: {
      type: String,
      enum: ["POINTING", "THUMB_UP", "OPEN_PALM", "PEACE", "FIST", "IDLE"],
      required: true,
      index: true,
    },
    frames: { type: Schema.Types.Mixed, required: true },
    frameCount: { type: Number, required: true },
    fps: { type: Number, default: 16 },
    device: { type: String, default: "Web Browser" },
    lighting: { type: String, default: "Normal" },
    capturedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

GestureSequenceSchema.index({ nis: 1, label: 1 });

export default models.GestureSequence ||
  model<IGestureSequence>("GestureSequence", GestureSequenceSchema);
