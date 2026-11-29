export default function PageHeader({ eyebrow, title, description, children }) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">{eyebrow}</p>
        ) : null}
        <h1 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">{title}</h1>
        {description ? (
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children ? <div className="flex flex-wrap gap-2">{children}</div> : null}
    </header>
  );
}