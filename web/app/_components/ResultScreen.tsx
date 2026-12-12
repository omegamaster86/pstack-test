import { useState } from "react";
import type { CheckResult, Profile } from "@/lib/types";
import { ChevronDown, ChevronLeft } from "./icons";
import { BUDGET_LABEL, GRADE, KIND_LABEL, METER } from "./labels";

// 1行1項目が基本。古い形式の文章で届いたときは文で区切る
function adviceItems(advice: string): string[] {
  const lines = advice.split("\n").map((l) => l.replace(/^\s*(\d+[.．、)]|[・•-])\s*/, "").trim()).filter(Boolean);
  if (lines.length > 1) return lines;
  return advice.split(/(?<=。)/).map((s) => s.trim()).filter(Boolean);
}

type Props = {
  question: string;
  result: CheckResult;
  profile: Profile | null;
  onBack: () => void;
};

export function ResultScreen({ question, result, profile, onBack }: Props) {
  const [open, setOpen] = useState(true);
  const grade = GRADE[result.grade];
  const at = METER.indexOf(result.grade);
  const refs = result.references;

  return (
    <div className="screen result">
      <header className="topbar start">
        <button className="icon-button" aria-label="戻る" onClick={onBack}>
          <ChevronLeft />
        </button>
        <span className="logo">ホントノ</span>
      </header>

      <div className="stack-4">
        <span className="field-label muted">あなたの質問</span>
        <h1 className="result-question">{question}</h1>
      </div>

      <section className="card grade-card" aria-label="根拠の強さ">
        <span className="field-label muted">根拠の強さ</span>
        <div className="grade-head">
          <span className="grade-word">{grade.word}</span>
          <span className="grade-caption">{grade.caption}</span>
        </div>
        <div className="grade-meter" aria-hidden="true">
          <div className="grade-scale">
            {METER.map((g, i) => (
              <div key={g} className="grade-seg">
                <div className={at >= 0 && i <= at ? "seg-bar on" : "seg-bar"} />
                <span className={i === at ? "seg-label on" : "seg-label"}>{GRADE[g].word}</span>
              </div>
            ))}
          </div>
          <div className="grade-divider" />
          <div className="grade-seg negative">
            <div className={result.grade === "negative" ? "seg-bar hatch on" : "seg-bar hatch"} />
            <span className={result.grade === "negative" ? "seg-label on" : "seg-label"}>否定的</span>
          </div>
        </div>
        <div className="rule" />
        <span className="field-label muted">ひとことで</span>
        <p className="summary">{result.summary}</p>
      </section>

      <section className="advice-card">
        <h2 className="advice-title">あなたの場合の落としどころ</h2>
        {profile && (
          <div className="tags">
            <span className="tag">予算：{BUDGET_LABEL[profile.budget]}</span>
            {profile.concerns.map((c) => (
              <span key={c} className="tag">
                気になる：{c}
              </span>
            ))}
          </div>
        )}
        <ol className="advice-list">
          {adviceItems(result.advice_for_you).map((item, i) => (
            <li key={i} className="advice-item">
              <span className="advice-num">{i + 1}</span>
              <span className="advice-text">{item}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="refs">
        {refs.length === 0 ? (
          <p className="refs-empty">該当する論文は見つかりませんでした</p>
        ) : (
          <>
            <button className="refs-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
              {refs.length}本の論文をもとに判断
              <ChevronDown open={open} />
            </button>
            {open && (
              <ul className="refs-list">
                {refs.map((r) => (
                  <li key={r.url} className="ref">
                    <span className="ref-title">{r.title}</span>
                    <span className="ref-meta">
                      {[r.kind && KIND_LABEL[r.kind], r.year].filter(Boolean).join(" · ")}
                      {(r.kind || r.year) && " · "}
                      <a href={r.url} target="_blank" rel="noreferrer">
                        PubMed で読む
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>

      <p className="disclaimer">医療上の助言ではありません。病気のある方や妊娠中の方は、医師に相談してください。</p>
      <button className="pill pill-outline" onClick={onBack}>
        別の情報を確かめる
      </button>
    </div>
  );
}
