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
          : 'text-[#13221f]';

  return (
    <div className="rounded-xl border border-[#d5deda] bg-white px-5 py-4 transition-colors hover:border-[#b2c4bd]">
      <p className="text-xs font-medium text-[#586d67]">{label}</p>
      <p className={`mt-2 font-mono text-[22px] font-semibold leading-none tracking-tight tabular-nums ${valueToneClass}`}>
        {value}
      </p>
      {subtext && <p className="mt-2 text-xs text-[#647973] tabular-nums">{subtext}</p>}
    </div>
  );
}
