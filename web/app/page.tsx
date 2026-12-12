"use client";

import { useEffect, useState } from "react";
import type { CheckResult, Profile } from "@/lib/types";

const STORAGE_KEY = "hontono.profile";
const CONCERNS = ["農薬", "添加物", "糖質", "脂質", "塩分", "カフェイン", "アルコール"];
const LEVELS = [
  { value: "low", label: "低め" },
  { value: "mid", label: "ふつう" },
  { value: "high", label: "高め" },
] as const;
const GRADE_LABEL: Record<CheckResult["grade"], string> = {
  strong: "根拠は強い",
  limited: "根拠は限定的",
  none: "根拠はほぼない",
  negative: "否定的な根拠",
};
const DEMO_QUESTIONS = ["有機野菜は普通の野菜より体にいい？", "加工肉は体に悪い？", "アルカリ水で若返る？"];
const DEFAULT_PROFILE: Profile = { budget: "mid", goal: "若さの維持", priority: "mid", concerns: [], avoid: "" };

function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; result: CheckResult }
  | { kind: "error"; message: string };

export default function Home() {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [saved, setSaved] = useState(false);
  const [question, setQuestion] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  useEffect(() => setProfile(loadProfile()), []);

  const update = (patch: Partial<Profile>) => {
    setProfile((current) => ({ ...current, ...patch }));
    setSaved(false);
  };

  const saveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    setSaved(true);
  };

  const toggleConcern = (concern: string) =>
    update({
      concerns: profile.concerns.includes(concern)
        ? profile.concerns.filter((item) => item !== concern)
        : [...profile.concerns, concern],
    });

  const check = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus({ kind: "loading" });
    try {
      const response = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, profile }),
      });
      const body = await response.json();
      setStatus(
        response.ok
          ? { kind: "done", result: body }
          : { kind: "error", message: body.error ?? "エラーが発生しました" },
      );
    } catch {
      setStatus({ kind: "error", message: "通信に失敗しました。時間をおいてもう一度お試しください。" });
    }
  };

  return (
    <main className="page-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="ホントノ ホーム">
          ホントノ<span className="brand-mark">。</span>
        </a>
        <span className="header-note">論文から、健康情報を読み解く</span>
      </header>

      <div id="top" className="content-shell">
        <section className="hero" aria-labelledby="hero-title">
          <p className="eyebrow">EVIDENCE, MADE PERSONAL</p>
          <h1 id="hero-title">
            その健康情報、
            <br />
            <span>ほんと？</span>
          </h1>
          <p className="hero-copy">
            気になるうわさを論文の根拠で確かめて、
            <br className="desktop-break" />
            あなたに合った現実的な答えを返します。
          </p>
        </section>

        <div className="workspace">
          <div className="primary-column">
            <section className="question-card" aria-labelledby="question-title">
              <div className="section-heading">
                <span className="step-number">01</span>
                <div>
                  <p className="section-kicker">まずは、気になることから</p>
                  <h2 id="question-title">何を確かめたいですか？</h2>
                </div>
              </div>

              <form onSubmit={check}>
                <label className="sr-only" htmlFor="health-question">気になる健康情報</label>
                <div className="question-input-wrap">
                  <textarea
                    id="health-question"
                    rows={4}
                    maxLength={300}
                    value={question}
                    placeholder="例：有機野菜って、普通の野菜より体にいいの？"
                    onChange={(event) => setQuestion(event.target.value)}
                  />
                  <span className="character-count">{question.length} / 300</span>
                </div>

                <div className="example-area">
                  <p>こんな質問から試せます</p>
                  <div className="example-list">
                    {DEMO_QUESTIONS.map((example) => (
                      <button key={example} className="example-chip" type="button" onClick={() => setQuestion(example)}>
                        {example}
                      </button>
                    ))}
                  </div>
                </div>

                <button className="primary-button" type="submit" disabled={!question.trim() || status.kind === "loading"}>
                  {status.kind === "loading" ? (
                    <><span className="spinner" aria-hidden="true" />論文を調べています</>
                  ) : "論文で確かめる"}
                </button>
              </form>
            </section>

            {status.kind === "loading" && (
              <section className="loading-card" aria-live="polite">
                <div className="loading-bar" />
                <p>質問に近い研究を探し、根拠の強さを整理しています。</p>
              </section>
            )}

            {status.kind === "error" && (
              <section className="error-card" role="alert">
                <strong>うまく調べられませんでした</strong>
                <p>{status.message}</p>
              </section>
            )}

            {status.kind === "done" && (
              <section className="result-card" aria-labelledby="result-title">
                <div className="result-header">
                  <div>
                    <p className="section-kicker">調査結果</p>
                    <h2 id="result-title">論文からわかったこと</h2>
                  </div>
                  <span className={`evidence-badge grade-${status.result.grade}`}>
                    {GRADE_LABEL[status.result.grade]}
                  </span>
                </div>

                <div className="result-summary">
                  <p className="result-label">結論</p>
                  <p>{status.result.summary}</p>
                </div>

                <div className="advice-block">
                  <p className="result-label">あなたに合った落としどころ</p>
                  <p>{status.result.advice_for_you}</p>
                </div>

                <div className="references-block">
                  <h3>参照した論文</h3>
                  {status.result.references.length === 0 ? (
                    <p>該当する論文は見つかりませんでした。</p>
                  ) : (
                    <ol>
                      {status.result.references.map((reference) => (
                        <li key={reference.url}>
                          <a href={reference.url} target="_blank" rel="noreferrer">{reference.title}</a>
                          {reference.year && <span>{reference.year}</span>}
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </section>
            )}
          </div>

          <aside className="profile-card" aria-labelledby="profile-title">
            <div className="section-heading compact">
              <span className="step-number">02</span>
              <div>
                <p className="section-kicker">答えを、あなた向けに</p>
                <h2 id="profile-title">プロフィール</h2>
              </div>
            </div>
            <p className="profile-intro">予算や関心ごとを設定すると、無理のない選択肢を提案します。</p>

            <form onSubmit={saveProfile}>
              <div className="form-grid">
                <label>
                  <span>予算感</span>
                  <select value={profile.budget} onChange={(event) => update({ budget: event.target.value as Profile["budget"] })}>
                    {LEVELS.map((level) => <option key={level.value} value={level.value}>{level.label}</option>)}
                  </select>
                </label>
                <label>
                  <span>こだわり度</span>
                  <select value={profile.priority} onChange={(event) => update({ priority: event.target.value as Profile["priority"] })}>
                    {LEVELS.map((level) => <option key={level.value} value={level.value}>{level.label}</option>)}
                  </select>
                </label>
              </div>

              <label>
                <span>健康目標</span>
                <input type="text" value={profile.goal} placeholder="例：疲れにくい体づくり" onChange={(event) => update({ goal: event.target.value })} />
              </label>

              <fieldset>
                <legend>気になるテーマ</legend>
                <div className="concern-list">
                  {CONCERNS.map((concern) => (
                    <label className="concern-chip" key={concern}>
                      <input type="checkbox" checked={profile.concerns.includes(concern)} onChange={() => toggleConcern(concern)} />
                      <span>{concern}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label>
                <span>苦手なもの・アレルギー</span>
                <input type="text" value={profile.avoid} placeholder="例：えび、乳製品" onChange={(event) => update({ avoid: event.target.value })} />
              </label>

              <div className="save-row">
                <button className="secondary-button" type="submit">プロフィールを保存</button>
                <span className="save-status" aria-live="polite">{saved ? "保存しました" : ""}</span>
              </div>
            </form>
          </aside>
        </div>

        <section className="disclaimer" aria-label="ご利用にあたって">
          <strong>ご利用にあたって</strong>
          <p>この回答は医療上の助言ではありません。疾患のある方や妊娠中の方は、医師に相談してください。</p>
        </section>
      </div>

      <footer>
        <span>ホントノ。</span>
        <p>健康情報との、ちょうどいい距離を。</p>
      </footer>
    </main>
  );
}
