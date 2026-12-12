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
  advice_for_you: string;
  references: { title: string; url: string; year?: string }[];
};

export type Paper = {
  pmid: string;
  title: string;
  year?: string;
  abstract: string;
  url: string;
};
