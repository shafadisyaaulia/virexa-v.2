import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  MongoResearchHubRepository,
  MongoSurveyRepository,
} from "@/core/repository/mongoRepositories";
import { ResearchHubService } from "@/core/service/researchHubService";

const researchService = new ResearchHubService(
  new MongoResearchHubRepository(),
  new MongoSurveyRepository()
);

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (session && role !== "admin" && role !== "teacher") {
      return NextResponse.json(
        { error: "Akses ditolak. Khusus Super Admin atau Guru." },
        { status: 403 }
      );
    }

    const summary = await researchService.getCompleteResearchSummary();
    return NextResponse.json({ summary }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Gagal memuat ringkasan Research Hub." },
      { status: 500 }
    );
  }
}
