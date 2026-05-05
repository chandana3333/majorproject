export default function SectionTitle({ eyebrow, title, subtitle, action }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-600">{eyebrow}</p> : null}
        <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">{title}</h2>
        {subtitle ? <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}
