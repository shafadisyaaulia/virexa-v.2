// Clean Architecture - Repository Interfaces (Dependency Inversion)

import {
  ResearchHubSummary,
  RosterImportRow,
  StudentRosterEntity,
  UserResponseSurveyEntity,
} from "../domain/entities";

export interface IStudentRosterRepository {
  findByNis(nis: string): Promise<StudentRosterEntity | null>;
  createOrLockStudent(entity: StudentRosterEntity): Promise<StudentRosterEntity>;
  updateActiveSession(nis: string, sessionId: string, deviceInfo?: string): Promise<void>;
  bulkUpsertRoster(rows: RosterImportRow[]): Promise<{ inserted: number; updated: number }>;
}

export interface ISurveyRepository {
  findByNis(nis: string): Promise<UserResponseSurveyEntity | null>;
  saveSurvey(entity: UserResponseSurveyEntity): Promise<UserResponseSurveyEntity>;
}

export interface IResearchHubRepository {
  getResearchSummary(): Promise<ResearchHubSummary>;
}
