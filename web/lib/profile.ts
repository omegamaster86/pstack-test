import { z } from "zod";

export const Budget = z.enum(["tight", "low", "mid", "high", "open"]);
export type Budget = z.infer<typeof Budget>;

export const Care = z.enum(["low", "light", "mid", "firm", "high"]);
export type Care = z.infer<typeof Care>;

export const BUDGET_LABEL: Record<Budget, string> = {
  tight: "できるだけ安く",
  low: "抑えめ",
  mid: "ふつう",
  high: "少し良いもの",
  open: "値段は気にしない",
};

export const CARE_LABEL: Record<Care, string> = {
  low: "気にしない",
  light: "ゆるめ",
  mid: "ふつう",
  firm: "ややこだわる",
  high: "かなりこだわる",
};

export const Profile = z.object({
  budget: Budget,
  goal: z.string().max(200),
  priority: Care,
  concerns: z.array(z.string().max(50)).max(20),
  avoid: z.string().max(200),
});
export type Profile = z.infer<typeof Profile>;
