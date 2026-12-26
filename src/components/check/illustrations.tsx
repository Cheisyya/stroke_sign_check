type FaceExpression = "neutral" | "smile" | "closed";

const MOUTHS: Record<FaceExpression, React.ReactNode> = {
  neutral: <path d="M38 66h24" />,
  smile: (
    <>
      <path d="M32 62c6 10 30 10 36 0Z" fill="#fff" />
      <path d="M32 62h36" />
    </>
  ),
  closed: <path d="M36 65c5 3 23 3 28 0" />,
};

/** Contoh gerakan cek senyum: diam, senyum memperlihatkan gigi, lalu menutup mulut. */
export function FaceExample({ expression }: { expression: FaceExpression }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full">
      <g fill="none" className="stroke-brand-strong" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="50" cy="52" rx="30" ry="36" className="fill-white" />
        <path d="M38 42h0M62 42h0" strokeWidth="5" />
        <path d="M50 46v9l-3 2" />
        {MOUTHS[expression]}
      </g>
    </svg>
  );
}

/** Contoh posisi cek lengan: kedua lengan lurus ke depan, telapak ke atas. */
export function ArmsExample() {
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true" className="size-full">
      <g fill="none" className="stroke-brand-strong" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="80" cy="26" r="14" className="fill-white" />
        <path d="M74 25h4M82 25h4" />
        <path d="M56 50c8-6 40-6 48 0v50H56Z" className="fill-white" />
        <path d="M58 54 24 50M102 54l34-4" strokeWidth="7" className="stroke-brand" />
        <path d="M24 50c-4 0-6-3-5-6M136 50c4 0 6-3 5-6" />
      </g>
      <path d="M18 66h12M130 66h12" className="stroke-lime" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 5" />
    </svg>
  );
}
