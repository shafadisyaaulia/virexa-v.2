// Clean Architecture - Service Layer (SUS Calculation & Super Admin Research Hub)

import { ResearchHubSummary, UserResponseSurveyEntity } from "../domain/entities";
import { IResearchHubRepository, ISurveyRepository } from "../repository/interfaces";

export class ResearchHubService {
  constructor(
    private readonly researchRepo: IResearchHubRepository,
    private readonly surveyRepo: ISurveyRepository
  ) {}

  /**
   * Hitung skor System Usability Scale (SUS) standar Brooke (1996):
   * - Item ganjil (index 0,2,4,6,8): (skor - 1)
   * - Item genap (index 1,3,5,7,9): (5 - skor)
   * - Total dikali 2.5 -> rentang 0..100
   */
  calculateSusScore(answers: number[]): number {
    if (answers.length !== 10) {
      throw new Error("Angket SUS harus terdiri dari tepat 10 butir pernyataan.");
    }
    let sum = 0;
    for (let i = 0; i < 10; i++) {
      const val = Number(answers[i]);
      if (Number.isNaN(val) || val < 1 || val > 5) {
        throw new Error(`Jawaban butir ke-${i + 1} harus bernilai 1 sampai 5.`);
      }
      sum += i % 2 === 0 ? val - 1 : 5 - val;
    }
    return Math.round(sum * 2.5 * 100) / 100;
  }

  async submitSusSurvey(
    nis: string,
    sessionId: string,
    answers: number[],
    role: "student" | "teacher" = "student"
  ): Promise<UserResponseSurveyEntity> {
    const susScore = this.calculateSusScore(answers);
    const entity: UserResponseSurveyEntity = {
      surveyId: `SUS-${nis}-${Date.now()}`,
      nis,
      sessionId,
      role,
      answers,
      susScore,
      submittedAt: new Date(),
    };
    return await this.surveyRepo.saveSurvey(entity);
  }

  async getCompleteResearchSummary(): Promise<ResearchHubSummary> {
    return await this.researchRepo.getResearchSummary();
  }
}
