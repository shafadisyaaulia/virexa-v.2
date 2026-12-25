import mongoose, { Schema, Document } from "mongoose";

export interface IUserResponseSurvey extends Document {
  surveyId: string;
  nis: string;
  sessionId: string;
  role: "student" | "teacher";
  answers: number[];
  susScore: number;
  submittedAt: Date;
}

const UserResponseSurveySchema = new Schema<IUserResponseSurvey>(
  {
    surveyId: { type: String, required: true, unique: true, index: true },
    nis: { type: String, required: true, index: true },
    sessionId: { type: String, required: true },
    role: { type: String, enum: ["student", "teacher"], default: "student" },
    answers: { type: [Number], required: true },
    susScore: { type: Number, required: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.UserResponseSurvey ||
  mongoose.model<IUserResponseSurvey>("UserResponseSurvey", UserResponseSurveySchema);
