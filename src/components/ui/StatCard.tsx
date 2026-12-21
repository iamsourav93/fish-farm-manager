interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  tone?: 'default' | 'positive' | 'negative' | 'warning';
}

export function StatCard({ label, value, subtext, tone = 'default' }: StatCardProps) {
  const valueToneClass =
    tone === 'positive'
      ? 'text-emerald-700'
      : tone === 'negative'
        ? 'text-red-700'
        : tone === 'warning'
          ? 'text-amber-700'
          : 'text-slate-900';

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-5 py-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1.5 font-mono text-2xl font-semibold tracking-tight tabular-nums ${valueToneClass}`}>
        {value}
      </p>
      {subtext && <p className="mt-1 text-xs text-slate-500 tabular-nums">{subtext}</p>}
    </div>
  );
}
