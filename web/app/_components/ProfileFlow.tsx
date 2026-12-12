import { useState } from "react";
import type { Profile } from "@/lib/types";
import { ChevronLeft } from "./icons";
import { BUDGET_LABEL, CONCERNS, PRIORITY_LABEL } from "./labels";

const LEVELS = ["low", "mid", "high"] as const;
const GOAL_IDEAS = ["若さの維持", "体重の管理", "疲れにくさ", "とくになし"];
const STEPS = 5;

type Props = {
  initial: Profile;
  onSave: (p: Profile) => void;
  onClose: () => void;
};

export function ProfileFlow({ initial, onSave, onClose }: Props) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(initial);
  const update = (patch: Partial<Profile>) => setDraft((d) => ({ ...d, ...patch }));
  const last = step === STEPS - 1;

  const toggleConcern = (c: string) =>
    update({ concerns: draft.concerns.includes(c) ? draft.concerns.filter((x) => x !== c) : [...draft.concerns, c] });

  const questions = [
    {
      title: "食べものにかけられる予算は？",
      hint: "落としどころの出し方が変わります",
      body: (
        <div className="options">
          {LEVELS.map((l) => (
            <button
              key={l}
              type="button"
              className="option"
              aria-pressed={draft.budget === l}
              onClick={() => update({ budget: l })}
            >
              {BUDGET_LABEL[l]}
              <span className="option-sub">
                {{ low: "なるべく安くすませたい", mid: "少しなら上乗せしてもいい", high: "いいものなら払ってもいい" }[l]}
              </span>
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "健康で、いちばん気にしていることは？",
      hint: "自由に書いてOK",
      body: (
        <>
          <input
            className="input"
            type="text"
            aria-label="健康目標"
            value={draft.goal}
            placeholder="例：若さの維持"
            onChange={(e) => update({ goal: e.target.value })}
          />
          <div className="chips">
            {GOAL_IDEAS.map((g) => (
              <button key={g} type="button" className="chip" aria-pressed={draft.goal === g} onClick={() => update({ goal: g })}>
                {g}
              </button>
            ))}
          </div>
        </>
      ),
    },
    {
      title: "健康には、どのくらい気をつけたい？",
      hint: "ストイックじゃなくても大丈夫",
      body: (
        <div className="options">
          {LEVELS.map((l) => (
            <button
              key={l}
              type="button"
              className="option"
              aria-pressed={draft.priority === l}
              onClick={() => update({ priority: l })}
            >
              {PRIORITY_LABEL[l]}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "気になるテーマは？",
      hint: "いくつでも選べます",
      body: (
        <div className="chips">
          {CONCERNS.map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={draft.concerns.includes(c)} onClick={() => toggleConcern(c)}>
              {c}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "苦手なものや、アレルギーは？",
      hint: "なければ空のままでOK",
      body: (
        <input
          className="input"
          type="text"
          aria-label="苦手なもの・アレルギー"
          value={draft.avoid}
          placeholder="例：えび、乳製品"
          onChange={(e) => update({ avoid: e.target.value })}
        />
      ),
    },
  ];
  const q = questions[step];

  return (
    <div className="screen">
      <header className="topbar">
        <button
          className="icon-button"
          aria-label={step === 0 ? "閉じる" : "前の質問へ"}
          onClick={() => (step === 0 ? onClose() : setStep(step - 1))}
        >
          <ChevronLeft />
        </button>
        <span className="step-count">
          {step + 1} / {STEPS}
        </span>
        <button className="text-button" onClick={onClose}>
          あとで
        </button>
      </header>
      <div className="meter-track" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS} aria-valuenow={step + 1}>
        <div className="meter-fill" style={{ width: `${((step + 1) / STEPS) * 100}%` }} />
      </div>

      <h1 className="flow-title">{q.title}</h1>
      <p className="muted">{q.hint}</p>
      <div className="flow-body">{q.body}</div>

      <div className="spacer" />
      <button className="pill pill-accent" onClick={() => (last ? onSave(draft) : setStep(step + 1))}>
        {last ? "これで調整する" : "次へ"}
      </button>
    </div>
  );
}
