type Fact = { letter?: string; title: string; text: string };

/** Pola daftar yang sama untuk semua topik: judul di kiri, penjelasan di kanan. */
export function FactList({ facts }: { facts: Fact[] }) {
  return (
    <dl className="divide-y divide-line border-y border-line">
      {facts.map((fact) => (
        <div key={fact.title} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[2fr_3fr] sm:py-5">
          <dt className="flex gap-4 font-semibold text-ink">
            {fact.letter && (
              <span aria-hidden="true" className="w-6 shrink-0 text-brand">
                {fact.letter}
              </span>
            )}
            {fact.title}
          </dt>
          <dd className={fact.letter ? "pl-10 leading-relaxed sm:pl-0" : "leading-relaxed"}>{fact.text}</dd>
        </div>
      ))}
    </dl>
  );
}
