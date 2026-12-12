import type { CheckResult, PaperKind, Profile } from "@/lib/types";

export const STORAGE_KEY = "hontono.profile";
export const DEFAULT_PROFILE: Profile = { budget: "mid", goal: "", priority: "mid", concerns: [], avoid: "" };
export const EXAMPLE_QUESTIONS = ["有機野菜は普通の野菜より体にいい？", "加工肉は体に悪い？", "アルカリ水で若返る？"];
export const CONCERNS = ["農薬", "添加物", "糖質", "脂質", "塩分", "カフェイン", "アルコール"];

export const BUDGET_LABEL: Record<Profile["budget"], string> = { low: "低め", mid: "ふつう", high: "高め" };
export const PRIORITY_LABEL: Record<Profile["priority"], string> = { low: "ゆるく", mid: "ほどほど", high: "しっかり" };

export const GRADE: Record<CheckResult["grade"], { word: string; caption: string }> = {
  strong: { word: "強い", caption: "まとめ研究で、結果がそろっている" },
  limited: { word: "限定的", caption: "研究はあるけど、結果がまちまち" },
  none: { word: "ほぼなし", caption: "人での、しっかりした研究が見つからない" },
  negative: { word: "否定的", caption: "まとめ研究で、効果が否定されている" },
};
// メーターは「弱い→強い」の3段階。否定的は弱さではなく反対の根拠なので、別枠で出す
export const METER: CheckResult["grade"][] = ["none", "limited", "strong"];

export const KIND_LABEL: Record<PaperKind, string> = {
  "meta-analysis": "メタ分析",
  "systematic-review": "システマティックレビュー",
  review: "レビュー",
  study: "論文",
};
