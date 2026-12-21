import { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Plus, Trash2 } from 'lucide-react';
import type { ExpenseRecord } from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatBDT } from '../../utils/calculations';
import { exportRowsAsExcel, exportRowsAsPrintableHTML } from '../../utils/export';
import { getCurrentMonthISO, getTodayISO } from '../../utils/storage';
import { EditRecordModal, type EditFieldConfig } from '../ui/EditRecordModal';
import { Modal } from '../ui/Modal';
import {
  fieldInputClass,
  fieldLabelClass,
  primaryBtnClass,
  secondaryBtnClass,
  SectionPanel,
  smallDeleteBtnClass,
  smallEditBtnClass,
  TableToolbar,
} from '../ui/FormPrimitives';

interface ExpenseDraftItem {
  key: number;
  category: string;
  subCategory: string;
  amount: string;
}

interface ExpensesViewProps {
  records: ExpenseRecord[];
  onAddMany: (items: ExpenseRecord[]) => void;
  onUpdate: (record: ExpenseRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function ExpensesView({ records, onAddMany, onUpdate, onDelete, onNotify }: ExpensesViewProps) {
  const { t } = useLanguage();
  const [date, setDate] = useState(getTodayISO());
  const [notes, setNotes] = useState('');
  const [draftItems, setDraftItems] = useState<ExpenseDraftItem[]>([
    { key: Date.now(), category: '', subCategory: '', amount: '' },
  ]);
  const [viewMonth, setViewMonth] = useState(getCurrentMonthISO());
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<ExpenseRecord | null>(null);
  const [detailCategory, setDetailCategory] = useState<string | null>(null);

  const monthSummary = useMemo(() => {
    const monthExpenses = records.filter((e) => (e.month || e.date.substring(0, 7)) === viewMonth);
    const map: Record<string, number> = {};
    monthExpenses.forEach((exp) => {
      map[exp.category] = (map[exp.category] || 0) + exp.amount;
    });
    let cumulative = 0;
    const rows = Object.entries(map).map(([category, amount], idx) => {
      cumulative += amount;
      return { slNo: idx + 1, category, amount, cumulative };
    });
    return { rows, total: cumulative, monthExpenses };
  }, [records, viewMonth]);

  const filteredAll = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter((r) => {
        if (!q) return true;
        return [r.date, r.category, r.subCategory, r.notes].join(' ').toLowerCase().includes(q);
      });
  }, [records, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = draftItems
      .map((item) => ({
        category: item.category.trim(),
        subCategory: item.subCategory.trim(),
        amount: parseFloat(item.amount) || 0,
      }))
      .filter((item) => item.category && item.amount > 0);

    if (valid.length === 0) {
      onNotify(t.toasts.needExpenseItem, 'danger');
      return;
    }

    const baseId = Date.now();
    const newRecords: ExpenseRecord[] = valid.map((item, idx) => ({
      id: baseId + idx,
      date,
      month: date.substring(0, 7),
      category: item.category,
      subCategory: item.subCategory,
      amount: item.amount,
      notes: notes.trim(),
    }));

    onAddMany(newRecords);
    setDate(getTodayISO());
    setNotes('');
    setDraftItems([{ key: Date.now(), category: '', subCategory: '', amount: '' }]);
    onNotify(t.toasts.expensesAdded(newRecords.length));
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: t.common.date, name: 'date', type: 'date', value: editing.date },
        { label: t.expenses.category, name: 'category', type: 'text', value: editing.category },
        { label: t.expenses.subCategory, name: 'subCategory', type: 'text', value: editing.subCategory },
        { label: t.common.amountBdt, name: 'amount', type: 'number', value: editing.amount },
        { label: t.common.notes, name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExportMonthly = (format: 'pdf' | 'excel') => {
    if (monthSummary.rows.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const headers = ['Sl No', 'Description', 'Expenditure (BDT)', 'Cumulative Expenditure (BDT)'];
    const rows = [
      ...monthSummary.rows.map((r) => [r.slNo, r.category, r.amount.toFixed(2), r.cumulative.toFixed(2)]),
      ['', 'TOTAL', monthSummary.total.toFixed(2), monthSummary.total.toFixed(2)],
    ];
    if (format === 'pdf') {
      exportRowsAsPrintableHTML(`Monthly_Expenses_${viewMonth}`, headers, rows);
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel(`Monthly_Expenses_${viewMonth}`, headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  const handleExportAll = (format: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const headers = ['Date', 'Category', 'Sub-Category', 'Amount (BDT)', 'Notes'];
    const rows = filteredAll.map((r) => [
      r.date,
      r.category,
      r.subCategory || '-',
      r.amount.toFixed(2),
      r.notes || '-',
    ]);
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Current_Expenses', headers, rows);
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Current_Expenses', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  const categoryDetailItems = detailCategory
    ? monthSummary.monthExpenses.filter((e) => e.category === detailCategory)
    : [];

  return (
    <div className="space-y-6">
      <SectionPanel title={t.expenses.addTitle}>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="max-w-xs">
            <label className={fieldLabelClass}>{t.common.date}</label>
            <input type="date" required className={fieldInputClass} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>

          <div className="border-t border-[#d5deda] pt-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">{t.expenses.itemsTitle}</span>
              <button
                type="button"
                onClick={() =>
                  setDraftItems((prev) => [
                    ...prev,
                    { key: Date.now() + Math.random(), category: '', subCategory: '', amount: '' },
                  ])
                }
                className={secondaryBtnClass}
              >
                <Plus className="h-3.5 w-3.5" />
                {t.expenses.addItem}
              </button>
            </div>
            <div className="space-y-3">
              {draftItems.map((item) => (
                <div
                  key={item.key}
                  className="grid grid-cols-1 gap-3 rounded-lg border border-[#d5deda] bg-[#f3f7f5] p-3 sm:grid-cols-12 sm:items-end"
                >
                  <div className="sm:col-span-4">
                    <label className={fieldLabelClass}>{t.expenses.category}</label>
                    <input
                      type="text"
                      required
                      className={fieldInputClass}
                      placeholder={t.expenses.categoryPh}
                      value={item.category}
                      onChange={(e) =>
                        setDraftItems((prev) =>
                          prev.map((d) => (d.key === item.key ? { ...d, category: e.target.value } : d))
                        )
                      }
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className={fieldLabelClass}>{t.expenses.subCategory}</label>
                    <input
                      type="text"
                      className={fieldInputClass}
                      placeholder={t.expenses.subCategoryPh}
                      value={item.subCategory}
                      onChange={(e) =>
                        setDraftItems((prev) =>
                          prev.map((d) => (d.key === item.key ? { ...d, subCategory: e.target.value } : d))
                        )
                      }
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className={fieldLabelClass}>{t.common.amountBdt}</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      className={fieldInputClass}
                      placeholder="0.00"
                      value={item.amount}
                      onChange={(e) =>
                        setDraftItems((prev) =>
                          prev.map((d) => (d.key === item.key ? { ...d, amount: e.target.value } : d))
                        )
                      }
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      disabled={draftItems.length === 1}
                      aria-label={t.common.remove}
                      onClick={() => setDraftItems((prev) => prev.filter((d) => d.key !== item.key))}
                      className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className={fieldLabelClass}>{t.common.notes}</label>
            <textarea rows={2} className={fieldInputClass} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t.expenses.notesPh} />
          </div>
          <button type="submit" className={primaryBtnClass}>{t.expenses.saveAll}</button>
        </form>
      </SectionPanel>

      <SectionPanel
        title={t.expenses.monthlyTitle}
        actions={
          <>
            <button type="button" onClick={() => handleExportMonthly('pdf')} className={secondaryBtnClass}>
              <Download className="h-3.5 w-3.5" />
              {t.common.downloadPdf}
            </button>
            <button type="button" onClick={() => handleExportMonthly('excel')} className={secondaryBtnClass}>
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {t.common.downloadExcel}
            </button>
          </>
        }
      >
        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:max-w-xl">
          <div>
            <label className={fieldLabelClass}>{t.expenses.selectMonth}</label>
            <input type="month" className={fieldInputClass} value={viewMonth} onChange={(e) => setViewMonth(e.target.value)} />
          </div>
          <div>
            <label className={fieldLabelClass}>{t.expenses.monthTotal}</label>
            <div className="rounded-lg border border-[#d5deda] bg-[#f3f7f5] px-3 py-2 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {formatBDT(monthSummary.total)}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5">{t.common.slNo}</th>
                <th className="px-3 py-2.5">{t.expenses.colDescription}</th>
                <th className="px-3 py-2.5 text-right">{t.expenses.colExpenditure}</th>
                <th className="px-3 py-2.5 text-right">{t.expenses.colCumulative}</th>
                <th className="px-3 py-2.5 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece9]">
              {monthSummary.rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-sm text-slate-500">
                    {t.expenses.monthlyEmpty(viewMonth)}
                  </td>
                </tr>
              ) : (
                <>
                  {monthSummary.rows.map((row) => (
                    <tr key={row.category} className="hover:bg-[#f2f6f4]">
                      <td className="px-3 py-2.5 font-mono text-xs tabular-nums">{row.slNo}</td>
                      <td className="px-3 py-2.5 font-medium text-slate-900">{row.category}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{formatBDT(row.amount)}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{formatBDT(row.cumulative)}</td>
                      <td className="px-3 py-2.5 text-right">
                        <button type="button" onClick={() => setDetailCategory(row.category)} className={smallEditBtnClass}>
                          {t.common.details}
                        </button>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-900 text-xs font-semibold text-white">
                    <td colSpan={2} className="px-3 py-2.5">{t.common.total}</td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">{formatBDT(monthSummary.total)}</td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">{formatBDT(monthSummary.total)}</td>
                    <td />
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </SectionPanel>

      <SectionPanel title={t.expenses.allTitle}>
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder={t.expenses.searchPh}
          onExportPDF={() => handleExportAll('pdf')}
          onExportExcel={() => handleExportAll('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5">{t.common.date}</th>
                <th className="px-3 py-2.5">{t.expenses.category}</th>
                <th className="px-3 py-2.5">{t.expenses.subCategory}</th>
                <th className="px-3 py-2.5 text-right">{t.common.amountBdt}</th>
                <th className="px-3 py-2.5">{t.common.notes}</th>
                <th className="px-3 py-2.5 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece9]">
              {filteredAll.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                    {t.expenses.allEmpty}
                  </td>
                </tr>
              ) : (
                filteredAll.map((item) => (
                  <tr key={item.id} className="hover:bg-[#f2f6f4]">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{item.date}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{item.category}</td>
                    <td className="px-3 py-2.5 text-slate-600">{item.subCategory || '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-medium tabular-nums whitespace-nowrap">
                      {formatBDT(item.amount)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-500 max-w-[220px] truncate">{item.notes || '-'}</td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => setEditing(item)} className={smallEditBtnClass}>
                          {t.common.edit}
                        </button>
                        <button type="button" onClick={() => onDelete(item.id)} className={smallDeleteBtnClass}>
                          {t.common.delete}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SectionPanel>

      <Modal
        open={detailCategory !== null}
        title={`${detailCategory ?? ''} · ${viewMonth}`}
        onClose={() => setDetailCategory(null)}
        footer={
          <button type="button" onClick={() => setDetailCategory(null)} className={secondaryBtnClass}>
            {t.common.close}
          </button>
        }
      >
        <div className="divide-y divide-[#e5ece9]">
          {categoryDetailItems.map((exp, idx) => (
            <div key={exp.id} className="flex items-start justify-between gap-4 py-2.5 text-sm">
              <div>
                <p className="font-medium text-slate-800">
                  {idx + 1}. {exp.date}
                  {exp.subCategory ? ` · ${exp.subCategory}` : ''}
                </p>
                {exp.notes && <p className="text-xs text-slate-500">{exp.notes}</p>}
              </div>
              <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                {formatBDT(exp.amount)}
              </span>
            </div>
          ))}
          <div className="flex items-center justify-between pt-3 text-sm font-semibold text-slate-900">
            <span>{t.common.total}</span>
            <span className="font-mono tabular-nums">
              {formatBDT(categoryDetailItems.reduce((sum, e) => sum + e.amount, 0))}
            </span>
          </div>
        </div>
      </Modal>

      <EditRecordModal
        open={editing !== null}
        title={t.expenses.editTitle}
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          onUpdate({
            ...editing,
            date: vals.date,
            month: vals.date.substring(0, 7),
            category: vals.category.trim(),
            subCategory: vals.subCategory.trim(),
            amount: parseFloat(vals.amount) || 0,
            notes: vals.notes.trim(),
          });
          setEditing(null);
          onNotify(t.toasts.expenseUpdated);
        }}
      />
    </div>
  );
}
