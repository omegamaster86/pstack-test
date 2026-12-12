"use client";

import { useEffect, useState } from "react";
import type { CheckResult, Profile } from "@/lib/types";
import { DEFAULT_PROFILE, STORAGE_KEY } from "./_components/labels";
import { LoadingScreen } from "./_components/LoadingScreen";
import { ProfileFlow } from "./_components/ProfileFlow";
import { ResultScreen } from "./_components/ResultScreen";
import { TopScreen } from "./_components/TopScreen";

type View =
  | { kind: "top"; error: string | null }
  | { kind: "profile" }
  | { kind: "loading"; question: string }
  | { kind: "result"; question: string; result: CheckResult };

function loadSavedProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : null;
  } catch {
    return null;
  }
}

export default function Home() {
  const [savedProfile, setSavedProfile] = useState<Profile | null>(null);
  const [question, setQuestion] = useState("");
  const [view, setView] = useState<View>({ kind: "top", error: null });

  useEffect(() => {
    setSavedProfile(loadSavedProfile());
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view.kind]);

  const saveProfile = (p: Profile) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    setSavedProfile(p);
    setView({ kind: "top", error: null });
  };

  const check = async () => {
    const q = question.trim();
    setView({ kind: "loading", question: q });
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, profile: savedProfile ?? DEFAULT_PROFILE }),
      });
      const body = await res.json();
      setView(
        res.ok
          ? { kind: "result", question: q, result: body }
          : { kind: "top", error: body.error ?? "エラーが発生しました。もう一度試してみて。" },
      );
    } catch {
      setView({ kind: "top", error: "通信に失敗しました。もう一度試してみて。" });
    }
  };

  return (
    <main className="app">
      {view.kind === "top" && (
        <TopScreen
          question={question}
          onQuestionChange={setQuestion}
          onSubmit={check}
          hasProfile={savedProfile !== null}
          onOpenProfile={() => setView({ kind: "profile" })}
          error={view.error}
        />
      )}
      {view.kind === "profile" && (
        <ProfileFlow
          initial={savedProfile ?? DEFAULT_PROFILE}
          onSave={saveProfile}
          onClose={() => setView({ kind: "top", error: null })}
        />
      )}
      {view.kind === "loading" && <LoadingScreen question={view.question} />}
      {view.kind === "result" && (
        <ResultScreen
          question={view.question}
          result={view.result}
          profile={savedProfile}
          onBack={() => {
            setQuestion("");
            setView({ kind: "top", error: null });
          }}
        />
      )}
    </main>
  );
}
