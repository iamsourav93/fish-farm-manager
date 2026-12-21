import { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Plus } from 'lucide-react';
import type { FarmData, InvestmentRecord, Investor } from '../../types/farm';
import { formatBDT, getInvestorTotals } from '../../utils/calculations';
import { exportRowsAsExcel, exportRowsAsPrintableHTML } from '../../utils/export';
import { getTodayISO } from '../../utils/storage';
import { EditRecordModal, type EditFieldConfig } from '../ui/EditRecordModal';
import { StatCard } from '../ui/StatCard';
import {
  fieldInputClass,
  fieldLabelClass,
  primaryBtnClass,
  secondaryBtnClass,
  SectionPanel,
  smallDeleteBtnClass,
  smallEditBtnClass,
} from '../ui/FormPrimitives';

interface InvestmentViewProps {
  data: FarmData;
  onAddInvestor: (investor: Investor) => void;
  onRequestRemoveInvestor: (investor: Investor) => void;
  onAddInvestment: (record: InvestmentRecord) => void;
  onUpdateInvestment: (record: InvestmentRecord) => void;
  onDeleteInvestment: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function InvestmentView({
  data,
  onAddInvestor,
  onRequestRemoveInvestor,
  onAddInvestment,
  onUpdateInvestment,
  onDeleteInvestment,
  onNotify,
}: InvestmentViewProps) {
  const [date, setDate] = useState(getTodayISO());
  const [newInvestorName, setNewInvestorName] = useState('');
  const [amounts, setAmounts] = useState<Record<number, string>>({});
  const [remarks, setRemarks] = useState('');
  const [editing, setEditing] = useState<InvestmentRecord | null>(null);

  const { totals: investorTotals, grandTotal } = getInvestorTotals(data);

  const statementRows = useMemo(() => {
    const sorted = [...data.investments].sort((a, b) => a.date.localeCompare(b.date));
    let cumulativeTotal = 0;
    const runningByInvestor: Record<number, number> = {};
    data.investors.forEach((inv) => {
      runningByInvestor[inv.id] = 0;
    });

    return sorted.map((entry, idx) => {
      cumulativeTotal += entry.totalAmount;
      const investorColumns = data.investors.map((inv) => {
        const amt = entry.amounts[inv.id] || 0;
        runningByInvestor[inv.id] += amt;
        const pct = cumulativeTotal > 0 ? (runningByInvestor[inv.id] / cumulativeTotal) * 100 : 0;
        return {
          id: inv.id,
          amount: amt,
          percent: pct,
          runningTotal: runningByInvestor[inv.id],
        };
      });
      return {
        entry,
        slNo: idx + 1,
        cumulativeTotal,
        investorColumns,
      };
    });
  }, [data.investments, data.investors]);

  const handleAddInvestor = () => {
    const trimmed = newInvestorName.trim();
    if (!trimmed) {
      onNotify('Please enter an investor name.', 'danger');
      return;
    }
    if (data.investors.some((i) => i.name.toLowerCase() === trimmed.toLowerCase())) {
      onNotify('Investor already exists.', 'danger');
      return;
    }
    onAddInvestor({ id: Date.now(), name: trimmed });
    setNewInvestorName('');
    onNotify('Investor added successfully.');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (data.investors.length === 0) {
      onNotify('Please add at least one investor first.', 'danger');
      return;
    }

    const parsedAmounts: Record<number, number> = {};
    let totalAmount = 0;
    data.investors.forEach((inv) => {
      const val = parseFloat(amounts[inv.id] || '0') || 0;
      parsedAmounts[inv.id] = val;
      totalAmount += val;
    });

    if (totalAmount <= 0) {
      onNotify('Please enter at least one investment amount.', 'danger');
      return;
    }

    onAddInvestment({
      id: Date.now(),
      date,
      amounts: parsedAmounts,
      totalAmount,
      remarks: remarks.trim(),
    });

    setDate(getTodayISO());
    setAmounts({});
    setRemarks('');
    onNotify('Investment entry added successfully.');
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: 'Date', name: 'date', type: 'date', value: editing.date },
        ...data.investors.map((inv) => ({
          label: `${inv.name} Amount (BDT)`,
          name: `amount_${inv.id}`,
          type: 'number' as const,
          value: editing.amounts[inv.id] || 0,
        })),
        { label: 'Remarks', name: 'remarks', type: 'textarea', value: editing.remarks },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (statementRows.length === 0) {
      onNotify('No investment entries to export.', 'danger');
      return;
    }
    const headers = [
      'Sl No',
      'Date',
      ...data.investors.flatMap((inv) => [inv.name, `${inv.name} %`, `${inv.name} Total`]),
      'Total Amount',
      'Cumulative',
      'Remarks',
    ];
    const rows = statementRows.map((row) => [
      row.slNo,
      row.entry.date,
      ...row.investorColumns.flatMap((col) => [
        col.amount.toFixed(2),
        `${col.percent.toFixed(2)}%`,
        col.runningTotal.toFixed(2),
      ]),
      row.entry.totalAmount.toFixed(2),
      row.cumulativeTotal.toFixed(2),
      row.entry.remarks || '-',
    ]);
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Investment_Statement', headers, rows);
      onNotify('File ready. Open it and print to PDF (Ctrl+P).');
    } else {
      exportRowsAsExcel('Investment_Statement', headers, rows);
      onNotify('Excel file downloaded successfully.');
    }
  };

  return (
    <div className="space-y-6">
      <SectionPanel title="Add Investment Entry">
        <div className="mb-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="mb-2.5 text-xs font-semibold text-slate-800">Add New Investor</p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              className={`${fieldInputClass} max-w-xs`}
              placeholder="Enter investor name"
              value={newInvestorName}
              onChange={(e) => setNewInvestorName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddInvestor();
                }
              }}
            />
            <button type="button" onClick={handleAddInvestor} className={secondaryBtnClass}>
              <Plus className="h-3.5 w-3.5" />
              Add Investor
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="max-w-xs">
            <label className={fieldLabelClass}>Date</label>
            <input
              type="date"
              required
              className={fieldInputClass}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="border-t border-slate-200 pt-4">
            <p className="mb-3 text-xs font-semibold text-slate-800">Investors & Amounts</p>
            {data.investors.length === 0 ? (
              <p className="text-sm text-slate-500">
                Add investors above to start recording investments.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.investors.map((inv) => (
                  <div key={inv.id}>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label className="text-xs font-medium text-slate-700 truncate">
                        {inv.name} Amount (BDT)
                      </label>
                      <button
                        type="button"
                        onClick={() => onRequestRemoveInvestor(inv)}
                        className="text-xs font-medium text-red-600 hover:underline whitespace-nowrap"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      className={fieldInputClass}
                      placeholder="0.00"
                      value={amounts[inv.id] ?? ''}
                      onChange={(e) =>
                        setAmounts((prev) => ({ ...prev, [inv.id]: e.target.value }))
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="max-w-md">
            <label className={fieldLabelClass}>Remarks</label>
            <input
              type="text"
              className={fieldInputClass}
              placeholder="Additional notes..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>

          <button type="submit" className={primaryBtnClass}>
            Add Investment Entry
          </button>
        </form>
      </SectionPanel>

      <SectionPanel title="Investment Summary">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Investment" value={formatBDT(grandTotal)} />
          {data.investors.map((inv) => {
            const total = investorTotals[inv.id] || 0;
            const pct = grandTotal > 0 ? (total / grandTotal) * 100 : 0;
            return (
              <StatCard
                key={inv.id}
                label={`${inv.name} Total`}
                value={formatBDT(total)}
                subtext={`${pct.toFixed(2)}% ownership share`}
              />
            );
          })}
        </div>
      </SectionPanel>

      <SectionPanel
        title="Investment Statement"
        actions={
          <>
            <button type="button" onClick={() => handleExport('pdf')} className={secondaryBtnClass}>
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </button>
            <button type="button" onClick={() => handleExport('excel')} className={secondaryBtnClass}>
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Download Excel
            </button>
          </>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5 whitespace-nowrap">Sl No</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Date</th>
                {data.investors.flatMap((inv) => [
                  <th key={`${inv.id}-amt`} className="px-3 py-2.5 text-right whitespace-nowrap">{inv.name}</th>,
                  <th key={`${inv.id}-pct`} className="px-3 py-2.5 text-right whitespace-nowrap">{inv.name} %</th>,
                  <th key={`${inv.id}-tot`} className="px-3 py-2.5 text-right whitespace-nowrap">{inv.name} Total</th>,
                ])}
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Total Amount</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Cumulative</th>
                <th className="px-3 py-2.5">Remarks</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.investors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                    Please add investors first.
                  </td>
                </tr>
              ) : statementRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6 + data.investors.length * 3}
                    className="py-10 text-center text-sm text-slate-500"
                  >
                    No investment entries yet.
                  </td>
                </tr>
              ) : (
                statementRows.map((row) => (
                  <tr key={row.entry.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums">{row.slNo}</td>
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">
                      {row.entry.date}
                    </td>
                    {row.investorColumns.flatMap((col) => [
                      <td key={`${col.id}-a`} className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                        {formatBDT(col.amount)}
                      </td>,
                      <td key={`${col.id}-p`} className="px-3 py-2.5 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {col.percent.toFixed(2)}%
                      </td>,
                      <td key={`${col.id}-t`} className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                        {formatBDT(col.runningTotal)}
                      </td>,
                    ])}
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                      {formatBDT(row.entry.totalAmount)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-sky-700 tabular-nums whitespace-nowrap">
                      {formatBDT(row.cumulativeTotal)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-500">{row.entry.remarks || '-'}</td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditing(row.entry)}
                          className={smallEditBtnClass}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteInvestment(row.entry.id)}
                          className={smallDeleteBtnClass}
                        >
                          Delete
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

      <EditRecordModal
        open={editing !== null}
        title="Edit Investment"
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          const updatedAmounts: Record<number, number> = { ...editing.amounts };
          let totalAmount = 0;
          data.investors.forEach((inv) => {
            const num = parseFloat(vals[`amount_${inv.id}`] || '0') || 0;
            updatedAmounts[inv.id] = num;
            totalAmount += num;
          });
          onUpdateInvestment({
            ...editing,
            date: vals.date,
            amounts: updatedAmounts,
            totalAmount,
            remarks: (vals.remarks || '').trim(),
          });
          setEditing(null);
          onNotify('Investment updated successfully.');
        }}
      />
    </div>
  );
}
