const stroke = { fill: "none", stroke: "#2B2522", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const PersonIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </svg>
);

export const ChevronRight = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
    <path d="M9 6l6 6-6 6" />
  </svg>
);

export const ChevronLeft = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
    <path d="M15 6l-6 6 6 6" />
  </svg>
);

export const ChevronDown = ({ open }: { open: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} aria-hidden="true" style={{ transform: open ? "rotate(180deg)" : undefined }}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);

export const Check = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" {...stroke} strokeWidth={3} aria-hidden="true">
    <path d="M5 12l5 5 9-10" />
  </svg>
);

export const Logo = () => (
  <span className="logo">
    <span className="logo-dot" />
    ホントノ
  </span>
);
