export function PageIntro({ eyebrow, title, accent, children }: { eyebrow: string; title: string; accent?: string; children?: React.ReactNode }) {
  return (
    <header className="max-w-3xl">
      <p className="eyebrow text-paprika">{eyebrow}</p>
      <h1 className="display mt-1 text-5xl md:text-7xl">
        {title} {accent ? <span className="accent normal-case">{accent}</span> : null}
      </h1>
      {children ? <div className="mt-4 text-lg text-ink-3">{children}</div> : null}
    </header>
  );
}

/** Visible marker for content the business must still confirm/provide (shown in all modes on legal pages). */
export function Placeholder({ children }: { children: React.ReactNode }) {
  return <mark className="rounded bg-amber-100 px-1 text-amber-950">{children}</mark>;
}
