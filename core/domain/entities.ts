// Clean Architecture - Domain Layer (Pure Entities, Zero Framework Dependencies)

export interface StudentRosterEntity {
  nis: string;
  nama: string;
  kelas: string;
  sekolah: string;
  activeSessionId?: string | null;
  lockedByDevice?: string | null;
  createdAt?: Date;
}

export interface StudentLoginInput {
  nis: string;
  nama: string;
  kelas: string;
  sekolah?: string;
  sessionCode: string;
  deviceInfo?: string;
}

export interface StudentLoginResult {
  nis: string;
  nama: string;
  kelas: string;
  sekolah: string;
  sessionId: string;
  isNewRegistration: boolean;
}

export interface RosterImportRow {
  nis: string;
  nama: string;
  kelas: string;
  sekolah?: string;
}

export interface UserResponseSurveyEntity {
  surveyId: string;
  nis: string;
  sessionId: string;
  role: "student" | "teacher";
  answers: number[]; // 10 items (Likert 1-5) for SUS
  susScore: number; // 0-100
  submittedAt: Date;
}

export interface ResearchHubSummary {
  academic: {
    totalStudents: number;
    completedStudents: number;
    avgPreTest: number;
    avgPostTest: number;
    avgNGain: number;
    avgLkpd: number;
  };
  gestureMetrics: {
    totalTrials: number;
    correctTrials: number;
    overallAccuracy: number;
    avgFps: number;
    avgLatencyMs: number;
    perGesture: Array<{
      gestureName: string;
      total: number;
      correct: number;
      accuracy: number;
    }>;
  };
  organEngine: {
    totalActivities: number;
    avgSimulatedPh: number;
    acidCount: number;
    neutralCount: number;
    baseCount: number;
  };
  usability: {
    totalRespondents: number;
    avgSusScore: number;
    grade: string;
  };
}
