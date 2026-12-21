import type { ReactNode } from 'react';
import { Download, FileSpreadsheet, Search } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export const fieldLabelClass = 'mb-1.5 block text-xs font-medium text-[#374c47]';

export const fieldInputClass =
  'w-full rounded-xl border border-[#ccd7d2] bg-white px-3.5 py-2.5 text-sm text-[#13221f] transition-colors placeholder:text-[#7e928c] focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15';

export const primaryBtnClass =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0';

export const secondaryBtnClass =
  'inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#cbd6d1] bg-white px-3.5 py-2 text-xs font-medium text-[#223632] transition-colors hover:bg-[#eff3f1] whitespace-nowrap shrink-0';

export const smallEditBtnClass =
  'rounded-lg border border-[#cbd6d1] bg-white px-2.5 py-1 text-xs font-medium text-[#223632] transition-colors hover:bg-[#eff3f1] whitespace-nowrap';

export const smallDeleteBtnClass =
  'rounded-lg border border-red-200 bg-red-50/80 px-2.5 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-red-100 whitespace-nowrap';

interface SectionPanelProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function SectionPanel({ title, description, actions, children }: SectionPanelProps) {
  return (
    <section className="rounded-xl border border-[#d5deda] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4ebe8] px-6 py-4">
        <div>
          <h3 className="font-display text-base font-semibold tracking-tight text-[#13221f]">
            {title}
          </h3>
          {description && <p className="mt-0.5 text-xs text-[#5b706a]">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <div className="p-6">{children}</div>
    </section>
  );
}

interface TableToolbarProps {
  searchValue: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder: string;
  onExportPDF: () => void;
  onExportExcel: () => void;
  extra?: ReactNode;
}

export function TableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  onExportPDF,
  onExportExcel,
  extra,
}: TableToolbarProps) {
  const { t } = useLanguage();
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="relative w-full max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b807a]" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className={`${fieldInputClass} pl-10`}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {extra}
        <button type="button" onClick={onExportPDF} className={secondaryBtnClass}>
          <Download className="h-3.5 w-3.5" />
          {t.common.downloadPdf}
        </button>
        <button type="button" onClick={onExportExcel} className={secondaryBtnClass}>
          <FileSpreadsheet className="h-3.5 w-3.5" />
          {t.common.downloadExcel}
        </button>
      </div>
    </div>
  );
}

export function StatusText({ status }: { status: string }) {
  const { tStatus } = useLanguage();
  const color =
    status === 'Paid' || status === 'Active' || status === 'Cash In'
      ? 'text-emerald-700 font-semibold'
      : status === 'Pending' || status === 'Cash Out' || status === 'Mortality' || status === 'Disease'
        ? 'text-red-700 font-semibold'
        : 'text-amber-700 font-semibold';

  return <span className={`text-xs ${color}`}>{tStatus(status)}</span>;
}
