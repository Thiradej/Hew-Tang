import type { ReactNode } from 'react';

// Content column used by every signed-in page
export function Page({ children }: { children: ReactNode }) {
  return (
    <main className="px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">{children}</div>
    </main>
  );
}

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  actions,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="text-[13px] text-slate-500">{eyebrow}</p>}
        <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-[14px] text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export interface Stat {
  label: string;
  value: string;
  hint?: string;
  valueClass?: string;
}

// One bordered strip with the numbers side by side (stacks into a grid on phones)
export function StatStrip({ stats }: { stats: Stat[] }) {
  return (
    // gap-px over a line-colored background draws the dividers between cells
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line rounded-2xl overflow-hidden">
      {stats.map((s) => (
        <div key={s.label} className="bg-white px-5 py-4">
          <p className="text-[12px] sm:text-[13px] text-slate-500">{s.label}</p>
          <p className={`mt-1 text-[18px] sm:text-[22px] font-semibold tracking-tight ${s.valueClass ?? ''}`}>{s.value}</p>
          {s.hint && <p className="mt-0.5 text-[12px] text-slate-500">{s.hint}</p>}
        </div>
      ))}
    </section>
  );
}

export function SectionTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2 className="text-[15px] font-semibold">{title}</h2>
        {subtitle && <p className="mt-0.5 text-[13px] text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="py-12 text-center">
      <p className="text-[14px] font-medium text-slate-700">{title}</p>
      {hint && <p className="mt-1 text-[13px] text-slate-500">{hint}</p>}
    </div>
  );
}
