import { NextRequest, NextResponse } from "next/server";
import {
  MongoResearchHubRepository,
  MongoSurveyRepository,
} from "@/core/repository/mongoRepositories";
import { ResearchHubService } from "@/core/service/researchHubService";

const researchService = new ResearchHubService(
  new MongoResearchHubRepository(),
  new MongoSurveyRepository()
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { nis, sessionId, answers, role } = body;

    if (!nis || !sessionId || !Array.isArray(answers)) {
      return NextResponse.json(
        { error: "Data NIS, sessionId, dan 10 jawaban SUS wajib diisi." },
        { status: 400 }
      );
    }

    const saved = await researchService.submitSusSurvey(
      String(nis),
      String(sessionId),
      answers,
      role === "teacher" ? "teacher" : "student"
    );

    return NextResponse.json(
      { message: "Terima kasih! Respon SUS berhasil disimpan.", survey: saved },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Gagal menyimpan respon SUS." },
      { status: 400 }
    );
  }
}
