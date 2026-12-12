"use client";

import { useEffect, useState } from "react";
import { DEMO_QUESTIONS } from "@/lib/demo";
import type { CheckResult, Profile } from "@/lib/types";

const STORAGE_KEY = "hontono.profile";
const CONCERNS = ["農薬", "添加物", "糖質", "脂質", "塩分", "カフェイン", "アルコール"];
const LEVELS = [
  { value: "low", label: "低" },
  { value: "mid", label: "中" },
  { value: "high", label: "高" },
] as const;
const GRADE_LABEL: Record<CheckResult["grade"], string> = {
  strong: "根拠：強い",
  limited: "根拠：限定的",
  none: "根拠：ほぼなし",
  negative: "根拠：否定的",
};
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
  | { kind: "done"; result: CheckResult & { demo?: boolean } }
  | { kind: "error"; message: string };

export default function Home() {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [saved, setSaved] = useState(false);
  const [question, setQuestion] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  useEffect(() => setProfile(loadProfile()), []);

  const update = (patch: Partial<Profile>) => {
    setProfile((p) => ({ ...p, ...patch }));
    setSaved(false);
  };

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    setSaved(true);
  };

  const toggleConcern = (c: string) =>
    update({ concerns: profile.concerns.includes(c) ? profile.concerns.filter((x) => x !== c) : [...profile.concerns, c] });

  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ kind: "loading" });
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, profile }),
      });
      const body = await res.json();
      setStatus(res.ok ? { kind: "done", result: body } : { kind: "error", message: body.error ?? "エラーが発生しました" });
    } catch {
      setStatus({ kind: "error", message: "通信に失敗しました" });
    }
  };

  return (
    <main>
      <header className="hero">
        <div className="brand">
          <span className="brand-mark" aria-hidden>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
          </span>
          <h1>ホントノ</h1>
        </div>
        <p>その健康情報、ほんと？ 論文の根拠で確かめて、あなたにとっての落としどころを返します。</p>
        <div className="hero-tags">
          <span>PubMed の論文を検索</span>
          <span>根拠の強さを4段階で判定</span>
          <span>あなたに合わせた提案</span>
        </div>
      </header>

      <section className="disclaimer">
        <span aria-hidden>⚠️</span>
        <span>この回答は医療上の助言ではありません。疾患のある方や妊娠中の方は、医師に相談してください。</span>
      </section>

      <section>
        <h2><span className="step">1</span>プロフィール</h2>
        <form onSubmit={saveProfile}>
          <div className="grid">
            <label>
              予算
              <select value={profile.budget} onChange={(e) => update({ budget: e.target.value as Profile["budget"] })}>
                {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
            </label>
            <label>
              優先度
              <select value={profile.priority} onChange={(e) => update({ priority: e.target.value as Profile["priority"] })}>
                {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
            </label>
          </div>
          <label>
            健康目標
            <input type="text" value={profile.goal} placeholder="例：若さの維持" onChange={(e) => update({ goal: e.target.value })} />
          </label>
          <fieldset>
            <legend>気になるテーマ</legend>
            <div className="chips">
              {CONCERNS.map((c) => (
                <label key={c} className="chip">
                  <input type="checkbox" checked={profile.concerns.includes(c)} onChange={() => toggleConcern(c)} />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>
          <label>
            苦手なもの・アレルギー
            <input type="text" value={profile.avoid} placeholder="例：えび、乳製品" onChange={(e) => update({ avoid: e.target.value })} />
          </label>
          <div className="actions">
            <button type="submit" className="btn-primary">保存</button>
            {saved && <span className="saved">✓ 保存しました</span>}
          </div>
        </form>
      </section>

      <section>
        <h2><span className="step">2</span>質問</h2>
        <form onSubmit={check}>
          <label>
            気になる健康情報
            <textarea rows={2} value={question} placeholder="例：有機野菜って買うべき？" onChange={(e) => setQuestion(e.target.value)} />
          </label>
          <div className="examples">
            <span>例：</span>
            {DEMO_QUESTIONS.map((q) => (
              <button key={q} type="button" className="btn-ghost" onClick={() => setQuestion(q)}>{q}</button>
            ))}
          </div>
          <button type="submit" className="btn-primary btn-wide" disabled={!question.trim() || status.kind === "loading"}>
            {status.kind === "loading" ? <><span className="spinner" aria-hidden />論文を調べています…</> : "論文で確かめる"}
          </button>
        </form>
      </section>

      {status.kind === "error" && <section className="error">{status.message}</section>}
      {status.kind === "done" && (
        <section className="result">
          <h2><span className="step">3</span>結果</h2>
          <p><span className={`badge grade-${status.result.grade}`}>{GRADE_LABEL[status.result.grade]}</span></p>
          {status.result.demo && (
            <p className="demo-note">デモ回答：API キーが未設定のため、あらかじめ用意した回答を表示しています（プロフィールには合わせていません）。</p>
          )}
          <h3>結論</h3>
          <p>{status.result.summary}</p>
          <h3>あなたの場合の落としどころ</h3>
          <p className="answer">{status.result.advice_for_you}</p>
          <h3>参照した論文</h3>
          {status.result.references.length === 0 ? (
            <p>該当する論文は見つかりませんでした。</p>
          ) : (
            <ul className="refs">
              {status.result.references.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noreferrer">
                    {r.title}{r.year && <span className="year"> ({r.year})</span>}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}
