"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import { Budget, BUDGET_LABEL, Care, CARE_LABEL, type Profile } from "@/lib/profile";
import type { CheckResult } from "@/lib/types";

const STORAGE_KEY = "hontono.profile";
const CONCERNS = ["農薬", "添加物", "糖質", "脂質", "塩分", "カフェイン", "アルコール"];
const GRADE_LABEL: Record<CheckResult["grade"], string> = {
  strong: "根拠：強い",
  limited: "根拠：限定的",
  none: "根拠：ほぼなし",
  negative: "根拠：否定的",
};
const DEMO_QUESTIONS = ["有機野菜は普通の野菜より体にいい？", "加工肉は体に悪い？", "アルカリ水で若返る？"];
const DEFAULT_PROFILE: Profile = { budget: "mid", goal: "若さの維持", priority: "mid", concerns: [], avoid: "" };

const SavedProfile = z
  .object({
    budget: Budget.catch(DEFAULT_PROFILE.budget),
    goal: z.string().catch(DEFAULT_PROFILE.goal),
    priority: Care.catch(DEFAULT_PROFILE.priority),
    concerns: z.array(z.string()).catch(DEFAULT_PROFILE.concerns),
    avoid: z.string().catch(DEFAULT_PROFILE.avoid),
  })
  .catch(DEFAULT_PROFILE);

function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? SavedProfile.parse(JSON.parse(raw)) : DEFAULT_PROFILE;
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
      <h1>ホントノ</h1>
      <p>その健康情報、ほんと？ 論文の根拠で確かめて、あなたにとっての落としどころを返します。</p>

      <section className="disclaimer">
        この回答は医療上の助言ではありません。疾患のある方や妊娠中の方は、医師に相談してください。
      </section>

      <section>
        <h2>プロフィール</h2>
        <form onSubmit={saveProfile}>
          <label>
            予算感
            <select
              value={profile.budget}
              onChange={(e) => {
                const r = Budget.safeParse(e.target.value);
                if (r.success) update({ budget: r.data });
              }}
            >
              {Budget.options.map((v) => <option key={v} value={v}>{BUDGET_LABEL[v]}</option>)}
            </select>
          </label>
          <label>
            健康目標
            <input type="text" value={profile.goal} placeholder="例：若さの維持" onChange={(e) => update({ goal: e.target.value })} />
          </label>
          <label>
            こだわり度
            <select
              value={profile.priority}
              onChange={(e) => {
                const r = Care.safeParse(e.target.value);
                if (r.success) update({ priority: r.data });
              }}
            >
              {Care.options.map((v) => <option key={v} value={v}>{CARE_LABEL[v]}</option>)}
            </select>
          </label>
          <fieldset>
            <legend>気になるテーマ</legend>
            {CONCERNS.map((c) => (
              <label key={c}>
                <input type="checkbox" checked={profile.concerns.includes(c)} onChange={() => toggleConcern(c)} /> {c}
              </label>
            ))}
          </fieldset>
          <label>
            苦手なもの・アレルギー
            <input type="text" value={profile.avoid} placeholder="例：えび、乳製品" onChange={(e) => update({ avoid: e.target.value })} />
          </label>
          <button type="submit">保存</button> {saved && <span>保存しました</span>}
        </form>
      </section>

      <section>
        <h2>質問</h2>
        <form onSubmit={check}>
          <label>
            気になる健康情報
            <textarea rows={2} value={question} placeholder="例：有機野菜って買うべき？" onChange={(e) => setQuestion(e.target.value)} />
          </label>
          <p>
            例：
            {DEMO_QUESTIONS.map((q) => (
              <button key={q} type="button" onClick={() => setQuestion(q)} style={{ marginRight: 8, marginBottom: 4 }}>{q}</button>
            ))}
          </p>
          <button type="submit" disabled={!question.trim() || status.kind === "loading"}>
            {status.kind === "loading" ? "論文を調べています…" : "確かめる"}
          </button>
        </form>
      </section>

      {status.kind === "error" && <section className="error">{status.message}</section>}
      {status.kind === "done" && (
        <section>
          <h2>結果</h2>
          <p><span className={`badge grade-${status.result.grade}`}>{GRADE_LABEL[status.result.grade]}</span></p>
          <h3>結論</h3>
          <p>{status.result.summary}</p>
          <h3>あなたの場合の落としどころ</h3>
          <p>{status.result.advice_for_you}</p>
          <h3>参照した論文</h3>
          {status.result.references.length === 0 ? (
            <p>該当する論文は見つかりませんでした。</p>
          ) : (
            <ul>
              {status.result.references.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noreferrer">{r.title}</a>{r.year && ` (${r.year})`}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}
