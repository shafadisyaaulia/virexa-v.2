// Clean Architecture - Repository Layer (MongoDB / Mongoose Implementation)

import { connectDB } from "@/lib/db";
import StudentRoster from "@/models/StudentRoster";
import StudentProgress from "@/models/StudentProgress";
import GestureTestResult from "@/models/GestureTestResult";
import LabActivity from "@/models/LabActivity";
import UserResponseSurvey from "@/models/UserResponseSurvey";
import {
  IResearchHubRepository,
  IStudentRosterRepository,
  ISurveyRepository,
} from "./interfaces";
import {
  ResearchHubSummary,
  RosterImportRow,
  StudentRosterEntity,
  UserResponseSurveyEntity,
} from "../domain/entities";

export class MongoStudentRosterRepository implements IStudentRosterRepository {
  async findByNis(nis: string): Promise<StudentRosterEntity | null> {
    await connectDB();
    const doc: any = await StudentRoster.findOne({ nis }).lean();
    if (!doc) return null;
    return {
      nis: doc.nis,
      nama: doc.nama,
      kelas: doc.kelas,
      sekolah: doc.sekolah,
      activeSessionId: doc.activeSessionId || null,
      lockedByDevice: doc.lockedByDevice || null,
      createdAt: doc.createdAt,
    };
  }

  async createOrLockStudent(entity: StudentRosterEntity): Promise<StudentRosterEntity> {
    await connectDB();
    const doc: any = await StudentRoster.findOneAndUpdate(
      { nis: entity.nis },
      {
        $setOnInsert: {
          nis: entity.nis,
          nama: entity.nama,
          kelas: entity.kelas,
          sekolah: entity.sekolah || "SMP Negeri 8 Banda Aceh",
        },
        $set: {
          activeSessionId: entity.activeSessionId || null,
          lockedByDevice: entity.lockedByDevice || null,
        },
      },
      { upsert: true, new: true }
    ).lean();

    return {
      nis: doc.nis,
      nama: doc.nama,
      kelas: doc.kelas,
      sekolah: doc.sekolah,
      activeSessionId: doc.activeSessionId,
      lockedByDevice: doc.lockedByDevice,
    };
  }

  async updateActiveSession(nis: string, sessionId: string, deviceInfo?: string): Promise<void> {
    await connectDB();
    await StudentRoster.updateOne(
      { nis },
      { $set: { activeSessionId: sessionId, lockedByDevice: deviceInfo || null } }
    );
  }

  async bulkUpsertRoster(rows: RosterImportRow[]): Promise<{ inserted: number; updated: number }> {
    await connectDB();
    let inserted = 0;
    let updated = 0;

    for (const row of rows) {
      const existing = await StudentRoster.findOne({ nis: row.nis }).lean();
      if (existing) {
        await StudentRoster.updateOne(
          { nis: row.nis },
          {
            $set: {
              nama: row.nama,
              kelas: row.kelas,
              sekolah: row.sekolah || "SMP Negeri 8 Banda Aceh",
            },
          }
        );
        updated++;
      } else {
        await StudentRoster.create({
          nis: row.nis,
          nama: row.nama,
          kelas: row.kelas,
          sekolah: row.sekolah || "SMP Negeri 8 Banda Aceh",
        });
        inserted++;
      }
    }
    return { inserted, updated };
  }
}

export class MongoSurveyRepository implements ISurveyRepository {
  async findByNis(nis: string): Promise<UserResponseSurveyEntity | null> {
    await connectDB();
    const doc: any = await UserResponseSurvey.findOne({ nis }).lean();
    if (!doc) return null;
    return {
      surveyId: doc.surveyId,
      nis: doc.nis,
      sessionId: doc.sessionId,
      role: doc.role,
      answers: doc.answers,
      susScore: doc.susScore,
      submittedAt: doc.submittedAt,
    };
  }

  async saveSurvey(entity: UserResponseSurveyEntity): Promise<UserResponseSurveyEntity> {
    await connectDB();
    await UserResponseSurvey.findOneAndUpdate(
      { nis: entity.nis },
      { $set: entity },
      { upsert: true, new: true }
    );
    return entity;
  }
}

export class MongoResearchHubRepository implements IResearchHubRepository {
  async getResearchSummary(): Promise<ResearchHubSummary> {
    await connectDB();

    const [students, gestureTests, activities, surveys] = await Promise.all([
      StudentProgress.find({}).lean(),
      GestureTestResult.find({}).lean(),
      LabActivity.find({}).lean(),
      UserResponseSurvey.find({}).lean(),
    ]);

    const totalStudents = students.length;
    const completedStudents = students.filter((s: any) => s.status === "completed").length;

    const avg = (arr: number[]) =>
      arr.length ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 100) / 100 : 0;

    const preScores = students.map((s: any) => s.preTestScore).filter((v: any) => typeof v === "number");
    const postScores = students.map((s: any) => s.postTestScore).filter((v: any) => typeof v === "number");
    const nGains = students.map((s: any) => s.learningGain).filter((v: any) => typeof v === "number");
    const lkpdScores = students.map((s: any) => s.lkpdScore).filter((v: any) => typeof v === "number");

    const totalTrials = gestureTests.length;
    const correctTrials = gestureTests.filter(
      (g: any) => String(g.detectionStatus || "").toUpperCase() === "CORRECT"
    ).length;
    const latencies = gestureTests
      .map((g: any) => g.responseTimeMs ?? g.responseTime)
      .filter((v: any) => typeof v === "number");
    const fpsList = gestureTests.map((g: any) => g.fps).filter((v: any) => typeof v === "number");

    const gestureMap = new Map<string, { total: number; correct: number }>();
    for (const g of gestureTests as any[]) {
      const name = g.gestureName || "Unknown";
      const cur = gestureMap.get(name) || { total: 0, correct: 0 };
      cur.total++;
      if (String(g.detectionStatus || "").toUpperCase() === "CORRECT") cur.correct++;
      gestureMap.set(name, cur);
    }

    const perGesture = Array.from(gestureMap.entries()).map(([gestureName, val]) => ({
      gestureName,
      total: val.total,
      correct: val.correct,
      accuracy: val.total ? Math.round((val.correct / val.total) * 10000) / 100 : 0,
    }));

    const phValues = activities.map((a: any) => a.phResult).filter((v: any) => typeof v === "number");
    const acidCount = phValues.filter((p: number) => p < 6.5).length;
    const neutralCount = phValues.filter((p: number) => p >= 6.5 && p <= 7.5).length;
    const baseCount = phValues.filter((p: number) => p > 7.5).length;

    const susScores = surveys.map((s: any) => s.susScore).filter((v: any) => typeof v === "number");
    const avgSusScore = avg(susScores);
    const grade =
      avgSusScore >= 80.3
        ? "A (Excellent)"
        : avgSusScore >= 68
        ? "B (Good / Acceptable)"
        : avgSusScore >= 51
        ? "C (OK)"
        : susScores.length === 0
        ? "Belum ada data"
        : "D (Needs Improvement)";

    return {
      academic: {
        totalStudents,
        completedStudents,
        avgPreTest: avg(preScores),
        avgPostTest: avg(postScores),
        avgNGain: avg(nGains),
        avgLkpd: avg(lkpdScores),
      },
      gestureMetrics: {
        totalTrials,
        correctTrials,
        overallAccuracy: totalTrials ? Math.round((correctTrials / totalTrials) * 10000) / 100 : 0,
        avgFps: avg(fpsList),
        avgLatencyMs: avg(latencies),
        perGesture,
      },
      organEngine: {
        totalActivities: activities.length,
        avgSimulatedPh: avg(phValues),
        acidCount,
        neutralCount,
        baseCount,
      },
      usability: {
        totalRespondents: surveys.length,
        avgSusScore,
        grade,
      },
    };
  }
}
