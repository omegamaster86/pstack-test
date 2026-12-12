import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { z } from "zod";
import type { CheckResult, Paper, Profile } from "./types";

const CliResult = z.object({
  type: z.literal("result"),
  is_error: z.boolean(),
  result: z.string().optional(),
  structured_output: z.unknown().optional(),
});

const SearchQuery = z.object({ query: z.string() });

const Grading = z.object({
  grade: z.enum(["strong", "limited", "none", "negative"]),
  summary: z.string(),
  advice_for_you: z.string(),
  used_pmids: z.array(z.string()),
});

async function ask<T extends z.ZodType>(
  schema: T,
  system: string,
  user: string,
  effort: "low" | "medium",
): Promise<z.infer<T>> {
  // ANTHROPIC_API_KEY があると CLI はサブスクリプションのログインより API キーを優先するので外す
  const env = { ...process.env };
  delete env.ANTHROPIC_API_KEY;
  const child = spawn(
    "claude",
    [
      "-p",
      "--output-format", "json",
      "--model", "sonnet",
      "--effort", effort,
      "--tools", "",
      "--no-session-persistence",
      "--strict-mcp-config",
      "--setting-sources", "",
      "--system-prompt", system,
      "--json-schema", JSON.stringify(z.toJSONSchema(schema, { target: "draft-7" })),
    ],
    { cwd: tmpdir(), env, timeout: 120_000 },
  );
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk) => (stdout += chunk));
  child.stderr.on("data", (chunk) => (stderr += chunk));
  // CLI が入力を読む前に終了すると EPIPE が出てサーバーごと落ちるので無視する。失敗の理由は終了時の出力で拾う
  child.stdin.on("error", () => {});
  child.stdin.end(user);
  const code = await new Promise<number | NodeJS.Signals | null>((resolve, reject) => {
    child.on("error", reject);
    child.on("close", (exitCode, signal) => resolve(exitCode ?? signal));
  });

  let out: z.infer<typeof CliResult>;
  try {
    out = CliResult.parse(JSON.parse(stdout));
  } catch {
    throw new Error(`claude CLI failed (exit ${code}): ${stderr.trim() || stdout.trim()}`);
  }
  if (out.is_error) throw new Error(`claude CLI returned an error: ${out.result ?? stderr.trim()}`);
  return schema.parse(out.structured_output);
}

export async function toSearchQuery(question: string): Promise<string> {
  const { query } = await ask(
    SearchQuery,
    "You turn a Japanese health question into one concise English PubMed search query. " +
      'Wrap multi-word concepts in double quotes (e.g. "alkaline water") and join concepts with AND/OR. ' +
      'Example: "processed meat" AND (cancer OR mortality). No field tags, no publication-type filters.',
    question,
    "low",
  );
  return query;
}

const GRADING_SYSTEM = `あなたは食と健康の情報を論文の根拠で検証するアシスタントです。特定の主義（ビーガン、オーガニック至上主義など）には中立です。

与えられた論文の要旨だけを根拠に、次を日本語で返してください。
- grade: 根拠の強さ
  - strong: 複数のメタ分析またはシステマティックレビューで一貫した結果がある
  - limited: 観察研究が中心、または結果にばらつきがある
  - none: 該当する論文がない、または動物実験・試験管内の研究だけ
  - negative: レビュー論文で効果が否定されている
- summary: 質問への一言の結論（1〜2文）
- advice_for_you: ユーザーのプロフィール（予算・優先度・気になるテーマ・苦手なもの）を踏まえた現実的な落としどころ（2〜4文）。予算が低い人には無理のない選択肢を示す
- used_pmids: 結論の根拠にした論文の PMID（与えられたものだけ。質問と関係ない論文は含めない）

守ること:
- 効果効能を断定しない。「治る」「下がる」「若返る」などは使わず、「〜と関連が報告されている」「〜という結果は示されていない」のように書く
- 要旨に書かれていないことを推測で補わない。質問に答える論文がなければ grade は none にし、根拠が見つからなかったと書く
- 医療上の助言はしない`;

const LEVEL = { low: "低", mid: "中", high: "高" } as const;

function formatProfile(p: Profile): string {
  return [
    `予算: ${LEVEL[p.budget]}`,
    `健康目標: ${p.goal || "（未入力）"}`,
    `優先度: ${LEVEL[p.priority]}`,
    `気になるテーマ: ${p.concerns.join("、") || "（なし）"}`,
    `苦手なもの・アレルギー: ${p.avoid || "（なし）"}`,
  ].join("\n");
}

function formatPapers(papers: Paper[]): string {
  return papers
    .map((p) => `PMID: ${p.pmid}\nTitle: ${p.title}\nYear: ${p.year ?? "?"}\nAbstract: ${p.abstract || "(no abstract)"}`)
    .join("\n\n---\n\n");
}

export async function gradeEvidence(
  question: string,
  profile: Profile,
  papers: Paper[],
): Promise<CheckResult> {
  const g = await ask(
    Grading,
    GRADING_SYSTEM,
    `質問: ${question}\n\nプロフィール:\n${formatProfile(profile)}\n\n論文の要旨:\n\n${formatPapers(papers)}`,
    "medium",
  );
  return {
    grade: g.grade,
    summary: g.summary,
    advice_for_you: g.advice_for_you,
    references: papers
      .filter((p) => g.used_pmids.includes(p.pmid))
      .map(({ title, url, year }) => ({ title, url, year })),
  };
}
