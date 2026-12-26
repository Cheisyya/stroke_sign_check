type SectionTitleProps = { title: string; children: React.ReactNode };

export function SectionTitle({ title, children }: SectionTitleProps) {
  return (
    <div className="reveal">
      <h2 className="text-title">{title}</h2>
      <p className="mt-3 max-w-xl text-lead">{children}</p>
    </div>
  );
}
