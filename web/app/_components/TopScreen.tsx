import { ChevronRight, Logo, PersonIcon } from "./icons";
import { EXAMPLE_QUESTIONS } from "./labels";

type Props = {
  question: string;
  onQuestionChange: (q: string) => void;
  onSubmit: () => void;
  hasProfile: boolean;
  onOpenProfile: () => void;
  error: string | null;
};

export function TopScreen({ question, onQuestionChange, onSubmit, hasProfile, onOpenProfile, error }: Props) {
  return (
    <div className="screen">
      <header className="topbar">
        <Logo />
        <button className="icon-button" aria-label="プロフィール" onClick={onOpenProfile}>
          <PersonIcon />
        </button>
      </header>

      <div className="hero">
        <p className="eyebrow">食と健康のうわさを、論文で確かめる</p>
        <h1 className="hero-title">
          その健康情報、
          <br />
          ほんと？
        </h1>
      </div>

      <form
        className="card ask"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <label htmlFor="q" className="field-label">
          気になった情報
        </label>
        <textarea
          id="q"
          className="textarea"
          value={question}
          placeholder="SNSで見た話や、気になる食べものを入れてみて"
          onChange={(e) => onQuestionChange(e.target.value)}
        />
        <button type="submit" className="pill pill-accent" disabled={!question.trim()}>
          確かめる
        </button>
      </form>

      {error && (
        <p className="card error" role="alert">
          {error}
        </p>
      )}

      <p className="section-label">たとえば</p>
      <div className="chips">
        {EXAMPLE_QUESTIONS.map((q) => (
          <button key={q} type="button" className="chip" onClick={() => onQuestionChange(q)}>
            {q}
          </button>
        ))}
      </div>

      <div className="spacer" />

      {!hasProfile && (
        <button className="tune-card" onClick={onOpenProfile}>
          <span className="tune-text">
            <span className="tune-title">あなた向けに調整する</span>
            <span className="tune-sub">予算や気になることを5問で。答えがあなた仕様になります</span>
          </span>
          <ChevronRight />
        </button>
      )}
    </div>
  );
}
