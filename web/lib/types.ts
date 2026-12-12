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
  // 型は要件定義書 8章で固定。項目は改行で区切る
  advice_for_you: string;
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
