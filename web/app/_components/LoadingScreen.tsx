import { useEffect, useState } from "react";
import { Check, Logo } from "./icons";

const ESTIMATED_STEPS = [
  { title: "質問を英語の検索語にする", sub: "PubMed で探せる言葉に置きかえ中…", untilSeconds: 3 },
  { title: "PubMed で論文を探す", sub: "レビューやメタ分析を優先して探し中…", untilSeconds: 6 },
  { title: "根拠の強さを判定する", sub: "あなたの予算と優先度に合わせて考え中…", untilSeconds: Infinity },
];
const EXPECTED_SECONDS = 15;

export function LoadingScreen({ question }: { question: string }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => setElapsed((Date.now() - start) / 1000), 200);
    return () => clearInterval(id);
  }, []);
  const current = ESTIMATED_STEPS.findIndex((s) => elapsed < s.untilSeconds);
  const progress = Math.min(92, (elapsed / EXPECTED_SECONDS) * 92);

  return (
    <div className="screen" aria-busy="true">
      <header className="topbar">
        <Logo />
      </header>
      <div className="card question-card">
        <span className="field-label muted">あなたの質問</span>
        <span className="question-text">{question}</span>
      </div>
      <h1 className="loading-title">論文を読んでいます</h1>
      <p className="muted">10秒ほどかかります。適当なことは言わないので、少しだけ待ってね。</p>
      <ol className="steps">
        {ESTIMATED_STEPS.map((s, i) => (
          <li key={s.title} className="step">
            <span className={i < current ? "step-dot done" : "step-dot"}>{i < current && <Check />}</span>
            <span className="step-text">
              <span className="step-title">{s.title}</span>
              {i <= current && <span className="step-sub">{i < current ? "できた" : s.sub}</span>}
            </span>
          </li>
        ))}
      </ol>
      <div className="spacer" />
      <div className="meter-track">
        <div className="meter-fill" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
