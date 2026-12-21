import type { ReactNode } from 'react';
import { Download, FileSpreadsheet, Search } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export const fieldLabelClass = 'mb-1.5 text-xs font-medium text-slate-700';

export const fieldInputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20';

export const primaryBtnClass =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0';

export const secondaryBtnClass =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0';

export const smallEditBtnClass =
  'rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap';

export const smallDeleteBtnClass =
  'rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-red-100 whitespace-nowrap';

interface SectionPanelProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function SectionPanel({ title, description, actions, children }: SectionPanelProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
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
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className={`${fieldInputClass} pl-9`}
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
