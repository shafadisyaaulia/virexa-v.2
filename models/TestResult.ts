import mongoose, { Schema, model, models } from "mongoose";

export interface ITestAnswer {
  questionId: number;
  questionText?: string;
  selectedAnswer: number;
  selectedText?: string;
  correctAnswer: number;
  isCorrect: boolean;
}

export interface ITestResult {
  resultId: string;
  userId?: string;
  nis: string;
  sessionId: string;
  testType: "pre-test" | "post-test";
  answers: ITestAnswer[];
  correctAnswers: number;
  totalQuestions: number;
  score: number;
  startedAt?: Date;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TestAnswerSchema = new Schema<ITestAnswer>(
  {
    questionId: { type: Number, required: true },
    questionText: { type: String },
    selectedAnswer: { type: Number, required: true },
    selectedText: { type: String },
    correctAnswer: { type: Number, required: true },
    isCorrect: { type: Boolean, required: true },
  },
  { _id: false }
);

const TestResultSchema = new Schema<ITestResult>(
  {
    resultId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    nis: { type: String, required: true, index: true },
    sessionId: { type: String, required: true, index: true },
    testType: {
      type: String,
      enum: ["pre-test", "post-test"],
      required: true,
      index: true,
    },
    answers: [TestAnswerSchema],
    correctAnswers: { type: Number, required: true, min: 0 },
    totalQuestions: { type: Number, required: true, min: 1 },
    score: { type: Number, required: true, min: 0, max: 100 },
    startedAt: { type: Date },
    submittedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

// Mencegah duplikasi pengiriman tes yang sama pada sesi yang sama
TestResultSchema.index({ nis: 1, sessionId: 1, testType: 1 }, { unique: true });

export default models.TestResult || model<ITestResult>("TestResult", TestResultSchema);

