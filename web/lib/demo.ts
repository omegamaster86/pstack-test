// API キーなしで動かすためのデモ回答。
// ANTHROPIC_API_KEY が未設定のとき、デモ用の3つの質問にだけ、あらかじめ用意した回答を返す。
// 参照論文は scripts/check-pubmed.ts で実際に PubMed から取得できたもの。
import type { CheckResult } from "./types";

const pubmed = (pmid: string) => `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`;

const DEMO_ANSWERS: Record<string, CheckResult> = {
  "有機野菜は普通の野菜より体にいい？": {
    grade: "limited",
    summary:
      "有機食品と健康の関係を調べたレビューやメタ分析では、有機食品をよく食べる人に一部の健康指標で良い傾向が見られます。ただし多くは観察研究で、生活習慣の違いの影響を除ききれていません。「普通の野菜より明らかに体にいい」と言えるほどの根拠はまだ限られています。",
    advice_for_you:
      "有機かどうかより、野菜を十分な量食べることのほうが大切です。予算に合わせて普通の野菜をしっかり食べ、気になる場合はよく洗う・皮をむくといった方法で残留農薬を減らせます。",
    references: [
      {
        title:
          "The effects of organic food on human health: a systematic review and meta-analysis of population-based studies.",
        url: pubmed("37930102"),
        year: "2024",
      },
      { title: "Organic food and health.", url: pubmed("32519524"), year: "2020" },
    ],
  },
  "加工肉は体に悪い？": {
    grade: "strong",
    summary:
      "前向き研究をまとめたメタ分析やアンブレラレビューで、ハム・ソーセージ・ベーコンなどの加工肉を多く食べるほど、大腸がんなどのリスクが高くなる関連が一貫して報告されています。",
    advice_for_you:
      "完全にやめる必要はありませんが、毎日の習慣にはせず、量と回数を控えめにするのがおすすめです。たんぱく源を魚・鶏肉・豆類などに置き換えると、予算を抑えながら続けやすくなります。",
    references: [
      {
        title:
          "Consumption of red meat and processed meat and cancer incidence: a systematic review and meta-analysis of prospective studies.",
        url: pubmed("34455534"),
        year: "2021",
      },
      {
        title:
          "Association between red and processed meat consumption and colorectal cancer risk: a comprehensive meta-analysis of prospective studies.",
        url: pubmed("40210826"),
        year: "2025",
      },
      {
        title: "Red and processed meat consumption and cancer outcomes: Umbrella review.",
        url: pubmed("33838606"),
        year: "2021",
      },
    ],
  },
  "アルカリ水で若返る？": {
    grade: "none",
    summary:
      "アルカリ水と健康の関係を調べた系統的レビューでは、がん予防や健康全般への効果を支える質の高い研究はほとんど見つかっていません。「若返る」ことを示した根拠はありません。",
    advice_for_you:
      "高価なアルカリ水や専用の機器にお金をかける必要はありません。水分補給は普通の水やお茶で十分です。",
    references: [
      {
        title: "Systematic review of the association between dietary acid load, alkaline water and cancer.",
        url: pubmed("27297008"),
        year: "2016",
      },
      {
        title:
          "Health effects of alkaline, oxygenated, and demineralized water compared to mineral water among healthy population: a systematic review.",
        url: pubmed("36571558"),
        year: "2024",
      },
      {
        title: "The health benefits of alkaline water: is it a fact or marketing myth?",
        url: pubmed("42433989"),
        year: "2026",
      },
    ],
  },
};

export const DEMO_QUESTIONS = Object.keys(DEMO_ANSWERS);

export function findDemoAnswer(question: string): CheckResult | undefined {
  return DEMO_ANSWERS[question.trim()];
}
