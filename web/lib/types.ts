// 要件定義書 8章の型をそのまま使う
export type Profile = {
  budget: "low" | "mid" | "high";
  goal: string;
  priority: "low" | "mid" | "high";
  concerns: string[];
  avoid: string;
};

export type CheckResult = {
  grade: "strong" | "limited" | "none" | "negative";
  summary: string;
  // 落としどころ。1行に1項目（改行区切り）
  advice_for_you: string;
  // kind は要件定義書の型に足した任意項目（画面で論文の種類を出すため）
  references: { title: string; url: string; year?: string; kind?: PaperKind }[];
};

export type PaperKind = "meta-analysis" | "systematic-review" | "review" | "study";

export type Paper = {
  pmid: string;
  title: string;
  year?: string;
  kind: PaperKind;
  abstract: string;
  url: string;
};
