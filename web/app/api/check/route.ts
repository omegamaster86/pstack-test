import { NextResponse } from "next/server";
import { z } from "zod";
import { gradeEvidence, toSearchQuery } from "@/lib/claude";
import { searchPubMed } from "@/lib/pubmed";
import type { CheckResult } from "@/lib/types";

const Level = z.enum(["low", "mid", "high"]);
const Body = z.object({
  question: z.string().trim().min(1).max(500),
  profile: z.object({
    budget: Level,
    goal: z.string().max(200),
    priority: Level,
    concerns: z.array(z.string().max(50)).max(20),
    avoid: z.string().max(200),
  }),
});

const NOT_FOUND: CheckResult = {
  grade: "none",
  summary: "この質問に答える論文は見つかりませんでした。根拠が見つからなかったため、判断は保留です。",
  advice_for_you:
    "根拠がない情報のために、出費や我慢を増やす必要はありません。\n気になる場合は、質問の言い方を変えて調べ直してください。",
  references: [],
};

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "入力が正しくありません" }, { status: 400 });
  }
  const { question, profile } = parsed.data;
  try {
    const query = await toSearchQuery(question);
    const papers = await searchPubMed(query);
    const result = papers.length === 0 ? NOT_FOUND : await gradeEvidence(question, profile, papers);
    return NextResponse.json(result);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "回答の生成に失敗しました" }, { status: 502 });
  }
}
