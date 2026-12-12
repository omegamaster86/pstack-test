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
