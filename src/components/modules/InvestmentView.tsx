import { useMemo, useRef, useState } from 'react';
import { Banknote, Download, FileSpreadsheet, Plus, RotateCcw } from 'lucide-react';
import type {
  FarmData,
  InvestmentRecord,
  Investor,
  PaymentMethod,
  ProfitPayoutRecord,
} from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  formatBDT,
  getFinancialSummary,
  getInvestorProfitShares,
  getInvestorTotals,
} from '../../utils/calculations';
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

const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'Bank Transfer', 'Mobile Banking', 'Check'];

interface InvestmentViewProps {
  data: FarmData;
  onAddInvestor: (investor: Investor) => void;
  onRequestRemoveInvestor: (investor: Investor) => void;
  onAddInvestment: (record: InvestmentRecord) => void;
  onUpdateInvestment: (record: InvestmentRecord) => void;
  onDeleteInvestment: (id: number) => void;
  onAddPayout: (record: ProfitPayoutRecord) => void;
  onUpdatePayout: (record: ProfitPayoutRecord) => void;
  onDeletePayout: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function InvestmentView({
  data,
  onAddInvestor,
  onRequestRemoveInvestor,
  onAddInvestment,
  onUpdateInvestment,
  onDeleteInvestment,
  onAddPayout,
  onUpdatePayout,
  onDeletePayout,
  onNotify,
}: InvestmentViewProps) {
  const { t, tStatus } = useLanguage();
  const [date, setDate] = useState(getTodayISO());
  const [newInvestorName, setNewInvestorName] = useState('');
  const [amounts, setAmounts] = useState<Record<number, string>>({});
  const [remarks, setRemarks] = useState('');
  const [editing, setEditing] = useState<InvestmentRecord | null>(null);

  // Profit sharing calculator & payout state
  const [customProfitInput, setCustomProfitInput] = useState<string>('');
  const [payoutDate, setPayoutDate] = useState(getTodayISO());
  const [payoutInvestorId, setPayoutInvestorId] = useState<string>('');
  const [payoutAmount, setPayoutAmount] = useState<string>('');
  const [payoutMethod, setPayoutMethod] = useState<PaymentMethod>('Cash');
  const [payoutPeriod, setPayoutPeriod] = useState('');
  const [payoutNotes, setPayoutNotes] = useState('');
  const [editingPayout, setEditingPayout] = useState<ProfitPayoutRecord | null>(null);
  const payoutFormRef = useRef<HTMLFormElement | null>(null);

  const { totals: investorTotals, grandTotal } = getInvestorTotals(data);
  const farmNetProfit = useMemo(() => getFinancialSummary(data).netProfit, [data]);

  const usingCustomProfit = customProfitInput.trim() !== '';
  const parsedCustomProfit = parseFloat(customProfitInput);
  const distributableProfit =
    usingCustomProfit && Number.isFinite(parsedCustomProfit) ? parsedCustomProfit : farmNetProfit;

  const profitDistribution = useMemo(
    () => getInvestorProfitShares(data, distributableProfit),
    [data, distributableProfit]
  );

  const sortedPayouts = useMemo(
    () => [...data.profitPayouts].sort((a, b) => b.date.localeCompare(a.date)),
    [data.profitPayouts]
  );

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
      onNotify(t.toasts.needInvestorName, 'danger');
      return;
    }
    if (data.investors.some((i) => i.name.toLowerCase() === trimmed.toLowerCase())) {
      onNotify(t.toasts.investorExists, 'danger');
      return;
    }
    onAddInvestor({ id: Date.now(), name: trimmed });
    setNewInvestorName('');
    onNotify(t.toasts.investorAdded);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (data.investors.length === 0) {
      onNotify(t.toasts.needInvestorFirst, 'danger');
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
      onNotify(t.toasts.needInvestmentAmount, 'danger');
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
    onNotify(t.toasts.investmentAdded);
  };

  const handleQuickPay = (investorId: number, remaining: number) => {
    setPayoutInvestorId(String(investorId));
    setPayoutAmount(remaining > 0 ? remaining.toFixed(2) : '');
    setPayoutDate(getTodayISO());
    payoutFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handlePayoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (data.investors.length === 0) {
      onNotify(t.toasts.needInvestorFirst, 'danger');
      return;
    }
    const investorId = Number(payoutInvestorId);
    const investor = data.investors.find((inv) => inv.id === investorId);
    if (!investor) {
      onNotify(t.toasts.needPayoutInvestor, 'danger');
      return;
    }
    const amount = parseFloat(payoutAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      onNotify(t.toasts.needPayoutAmount, 'danger');
      return;
    }

    onAddPayout({
      id: Date.now(),
      date: payoutDate,
      investorId: investor.id,
      investorName: investor.name,
      amount,
      paymentMethod: payoutMethod,
      period: payoutPeriod.trim(),
      notes: payoutNotes.trim(),
    });

    setPayoutDate(getTodayISO());
    setPayoutAmount('');
    setPayoutPeriod('');
    setPayoutNotes('');
    onNotify(t.toasts.payoutAdded);
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: t.common.date, name: 'date', type: 'date', value: editing.date },
        ...data.investors.map((inv) => ({
          label: t.investment.investorAmountLabel(inv.name),
          name: `amount_${inv.id}`,
          type: 'number' as const,
          value: editing.amounts[inv.id] || 0,
        })),
        { label: t.common.remarks, name: 'remarks', type: 'textarea', value: editing.remarks },
      ]
    : [];

  const payoutEditFields: EditFieldConfig[] = editingPayout
    ? [
        { label: t.common.date, name: 'date', type: 'date', value: editingPayout.date },
        {
          label: t.investment.payoutAmount,
          name: 'amount',
          type: 'number',
          value: editingPayout.amount,
        },
        {
          label: t.investment.paymentMethod,
          name: 'paymentMethod',
          type: 'select',
          value: editingPayout.paymentMethod,
          options: PAYMENT_METHODS,
        },
        {
          label: t.investment.periodLabel,
          name: 'period',
          type: 'text',
          value: editingPayout.period,
        },
        {
          label: t.common.notes,
          name: 'notes',
          type: 'textarea',
          value: editingPayout.notes,
        },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (statementRows.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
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
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Investment_Statement', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  const handleExportProfitShares = (format: 'pdf' | 'excel') => {
    if (profitDistribution.shares.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const headers = [
      t.investment.colInvestor,
      t.investment.colInvested,
      t.investment.colSharePct,
      t.investment.colProfitShare,
      t.investment.colPaidOut,
      t.investment.colRemaining,
    ];
    const rows: (string | number)[][] = [
      ...profitDistribution.shares.map((s) => [
        s.investorName,
        s.invested.toFixed(2),
        `${s.ownershipPct.toFixed(2)}%`,
        s.profitShare.toFixed(2),
        s.paidOut.toFixed(2),
        s.remaining.toFixed(2),
      ]),
      [
        t.common.total,
        profitDistribution.grandInvested.toFixed(2),
        profitDistribution.grandInvested > 0 ? '100.00%' : '0.00%',
        profitDistribution.totalAllocated.toFixed(2),
        profitDistribution.totalPaidOut.toFixed(2),
        profitDistribution.totalRemaining.toFixed(2),
      ],
    ];
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Investor_Profit_Sharing', headers, rows);
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Investor_Profit_Sharing', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  const handleExportPayouts = (format: 'pdf' | 'excel') => {
    if (sortedPayouts.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const headers = [
      t.common.slNo,
      t.common.date,
      t.investment.colInvestor,
      t.investment.colPeriod,
      t.investment.colMethod,
      t.investment.payoutAmount,
      t.common.notes,
    ];
    const rows = sortedPayouts.map((p, idx) => [
      idx + 1,
      p.date,
      p.investorName,
      p.period || '-',
      tStatus(p.paymentMethod),
      p.amount.toFixed(2),
      p.notes || '-',
    ]);
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Investor_Payout_History', headers, rows);
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Investor_Payout_History', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  return (
    <div className="space-y-6">
      <SectionPanel title={t.investment.addTitle}>
        <div className="mb-5 rounded-lg border border-[#d5deda] bg-[#f3f7f5] p-4">
          <p className="mb-2.5 text-xs font-semibold text-slate-800">{t.investment.addInvestorTitle}</p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              className={`${fieldInputClass} max-w-xs`}
              placeholder={t.investment.investorNamePh}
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
              {t.investment.addInvestorBtn}
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="max-w-xs">
            <label className={fieldLabelClass}>{t.common.date}</label>
            <input type="date" required className={fieldInputClass} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>

          <div className="border-t border-[#d5deda] pt-4">
            <p className="mb-3 text-xs font-semibold text-slate-800">{t.investment.investorsAmounts}</p>
            {data.investors.length === 0 ? (
              <p className="text-sm text-slate-500">{t.investment.noInvestors}</p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.investors.map((inv) => (
                  <div key={inv.id}>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label className="text-xs font-medium text-slate-700 truncate">
                        {t.investment.investorAmountLabel(inv.name)}
                      </label>
                      <button
                        type="button"
                        onClick={() => onRequestRemoveInvestor(inv)}
                        className="text-xs font-medium text-red-600 hover:underline whitespace-nowrap"
                      >
                        {t.common.remove}
                      </button>
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      className={fieldInputClass}
                      placeholder="0.00"
                      value={amounts[inv.id] ?? ''}
                      onChange={(e) => setAmounts((prev) => ({ ...prev, [inv.id]: e.target.value }))}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="max-w-md">
            <label className={fieldLabelClass}>{t.common.remarks}</label>
            <input
              type="text"
              className={fieldInputClass}
              placeholder={t.investment.remarksPh}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>

          <button type="submit" className={primaryBtnClass}>{t.investment.submit}</button>
        </form>
      </SectionPanel>

      <SectionPanel title={t.investment.summaryTitle}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label={t.investment.totalInvestment} value={formatBDT(grandTotal)} />
          {data.investors.map((inv) => {
            const total = investorTotals[inv.id] || 0;
            const pct = grandTotal > 0 ? (total / grandTotal) * 100 : 0;
            return (
              <StatCard
                key={inv.id}
                label={t.investment.investorTotalLabel(inv.name)}
                value={formatBDT(total)}
                subtext={t.investment.ownershipShare(pct.toFixed(2))}
              />
            );
          })}
        </div>
      </SectionPanel>

      <SectionPanel
        title={t.investment.profitShareTitle}
        description={t.investment.profitShareDesc}
        actions={
          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleExportProfitShares('pdf')}
              className={secondaryBtnClass}
            >
              <Download className="h-3.5 w-3.5" />
              {t.common.downloadPdf}
            </button>
            <button
              type="button"
              onClick={() => handleExportProfitShares('excel')}
              className={secondaryBtnClass}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {t.common.downloadExcel}
            </button>
          </div>
        }
      >
        <div className="space-y-6">
          <div className="flex flex-wrap items-end gap-3 rounded-lg border border-[#d5deda] bg-[#f3f7f5] p-4">
            <div className="w-full max-w-xs">
              <label htmlFor="distributable-profit" className={`block ${fieldLabelClass}`}>
                {t.investment.distributableProfitLabel}
              </label>
              <input
                id="distributable-profit"
                type="number"
                step="0.01"
                className={fieldInputClass}
                placeholder={farmNetProfit.toFixed(2)}
                value={customProfitInput}
                onChange={(e) => setCustomProfitInput(e.target.value)}
              />
            </div>
            {usingCustomProfit && (
              <button
                type="button"
                onClick={() => setCustomProfitInput('')}
                className={secondaryBtnClass}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.investment.useFarmProfitBtn}
              </button>
            )}
            <p className="pb-2 text-xs text-slate-600 tabular-nums">
              {usingCustomProfit
                ? t.investment.customProfitHint
                : t.investment.farmProfitHint(formatBDT(farmNetProfit))}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label={t.investment.totalDistributable}
              value={formatBDT(distributableProfit)}
              tone={distributableProfit >= 0 ? 'positive' : 'negative'}
            />
            <StatCard
              label={t.investment.totalPaidOut}
              value={formatBDT(profitDistribution.totalPaidOut)}
            />
            <StatCard
              label={t.investment.remainingBalance}
              value={formatBDT(profitDistribution.totalRemaining)}
              tone={profitDistribution.totalRemaining < 0 ? 'negative' : 'default'}
            />
          </div>

          {profitDistribution.shares.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              {t.investment.profitShareEmpty}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                    <th className="px-3 py-2.5 whitespace-nowrap">{t.investment.colInvestor}</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">
                      {t.investment.colInvested}
                    </th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">
                      {t.investment.colSharePct}
                    </th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">
                      {t.investment.colProfitShare}
                    </th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">
                      {t.investment.colPaidOut}
                    </th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">
                      {t.investment.colRemaining}
                    </th>
                    <th className="no-print px-3 py-2.5 text-right whitespace-nowrap">
                      {t.common.actions}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5ece9]">
                  {profitDistribution.shares.map((share) => (
                    <tr key={share.investorId} className="hover:bg-[#f2f6f4]">
                      <td className="px-3 py-2.5 font-medium text-slate-900 whitespace-nowrap">
                        {share.investorName}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                        {formatBDT(share.invested)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {share.ownershipPct.toFixed(2)}%
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                          share.profitShare >= 0 ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {formatBDT(share.profitShare)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {formatBDT(share.paidOut)}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                          share.remaining < 0
                            ? 'text-red-700'
                            : share.remaining > 0
                              ? 'text-teal-700'
                              : 'text-slate-600'
                        }`}
                      >
                        {formatBDT(share.remaining)}
                      </td>
                      <td className="no-print px-3 py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleQuickPay(share.investorId, share.remaining)}
                          className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100 whitespace-nowrap"
                        >
                          <Banknote className="h-3.5 w-3.5" />
                          {t.investment.payBtn}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#d5deda] bg-[#f3f7f5] font-semibold">
                    <td className="px-3 py-2.5 text-xs text-slate-900">{t.common.total}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {formatBDT(profitDistribution.grandInvested)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                      {profitDistribution.grandInvested > 0 ? '100.00%' : '0.00%'}
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap ${
                        profitDistribution.totalAllocated >= 0 ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {formatBDT(profitDistribution.totalAllocated)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {formatBDT(profitDistribution.totalPaidOut)}
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap ${
                        profitDistribution.totalRemaining < 0 ? 'text-red-700' : 'text-slate-900'
                      }`}
                    >
                      {formatBDT(profitDistribution.totalRemaining)}
                    </td>
                    <td className="no-print" />
                  </tr>
                </tfoot>
              </table>
            </div>
          )}

          {data.investors.length > 0 && (
            <form
              ref={payoutFormRef}
              onSubmit={handlePayoutSubmit}
              className="no-print rounded-lg border border-[#d5deda] bg-[#f4f8f6] p-4 space-y-4"
            >
              <h4 className="text-sm font-semibold text-slate-900">
                {t.investment.recordPayoutTitle}
              </h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label htmlFor="payout-date" className={`block ${fieldLabelClass}`}>
                    {t.common.date}
                  </label>
                  <input
                    id="payout-date"
                    type="date"
                    required
                    className={fieldInputClass}
                    value={payoutDate}
                    onChange={(e) => setPayoutDate(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="payout-investor" className={`block ${fieldLabelClass}`}>
                    {t.investment.colInvestor}
                  </label>
                  <select
                    id="payout-investor"
                    required
                    className={fieldInputClass}
                    value={payoutInvestorId}
                    onChange={(e) => setPayoutInvestorId(e.target.value)}
                  >
                    <option value="">{t.investment.selectInvestor}</option>
                    {data.investors.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="payout-amount" className={`block ${fieldLabelClass}`}>
                    {t.investment.payoutAmount}
                  </label>
                  <input
                    id="payout-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="0.00"
                    className={fieldInputClass}
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="payout-method" className={`block ${fieldLabelClass}`}>
                    {t.investment.paymentMethod}
                  </label>
                  <select
                    id="payout-method"
                    className={fieldInputClass}
                    value={payoutMethod}
                    onChange={(e) => setPayoutMethod(e.target.value as PaymentMethod)}
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {tStatus(m)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="payout-period" className={`block ${fieldLabelClass}`}>
                    {t.investment.periodLabel}
                  </label>
                  <input
                    id="payout-period"
                    type="text"
                    placeholder={t.investment.periodPh}
                    className={fieldInputClass}
                    value={payoutPeriod}
                    onChange={(e) => setPayoutPeriod(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <div className="w-full max-w-md">
                  <label htmlFor="payout-notes" className={`block ${fieldLabelClass}`}>
                    {t.common.notes}
                  </label>
                  <input
                    id="payout-notes"
                    type="text"
                    placeholder={t.investment.payoutNotesPh}
                    className={fieldInputClass}
                    value={payoutNotes}
                    onChange={(e) => setPayoutNotes(e.target.value)}
                  />
                </div>
                <button type="submit" className={primaryBtnClass}>
                  <Banknote className="h-4 w-4" />
                  {t.investment.savePayoutBtn}
                </button>
              </div>
            </form>
          )}
        </div>
      </SectionPanel>

      <SectionPanel
        title={t.investment.payoutHistoryTitle}
        actions={
          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleExportPayouts('pdf')}
              className={secondaryBtnClass}
            >
              <Download className="h-3.5 w-3.5" />
              {t.common.downloadPdf}
            </button>
            <button
              type="button"
              onClick={() => handleExportPayouts('excel')}
              className={secondaryBtnClass}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {t.common.downloadExcel}
            </button>
          </div>
        }
      >
        {sortedPayouts.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">{t.investment.payoutEmpty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                  <th className="px-3 py-2.5 whitespace-nowrap">{t.common.slNo}</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">{t.common.date}</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">{t.investment.colInvestor}</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">{t.investment.colPeriod}</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">{t.investment.colMethod}</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    {t.investment.payoutAmount}
                  </th>
                  <th className="px-3 py-2.5">{t.common.notes}</th>
                  <th className="no-print px-3 py-2.5 text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5ece9]">
                {sortedPayouts.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-[#f2f6f4]">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums">{idx + 1}</td>
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">
                      {p.date}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-900 whitespace-nowrap">
                      {p.investorName}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap">
                      {p.period || '-'}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700 whitespace-nowrap">
                      {tStatus(p.paymentMethod)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                      {formatBDT(p.amount)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-500">{p.notes || '-'}</td>
                    <td className="no-print px-3 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingPayout(p)}
                          className={smallEditBtnClass}
                        >
                          {t.common.edit}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePayout(p.id)}
                          className={smallDeleteBtnClass}
                        >
                          {t.common.delete}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#d5deda] bg-[#f3f7f5] font-semibold">
                  <td colSpan={5} className="px-3 py-2.5 text-xs text-slate-900">
                    {t.common.total}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-xs text-emerald-700 tabular-nums whitespace-nowrap">
                    {formatBDT(profitDistribution.totalPaidOut)}
                  </td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </SectionPanel>

      <SectionPanel
        title={t.investment.statementTitle}
        actions={
          <>
            <button type="button" onClick={() => handleExport('pdf')} className={secondaryBtnClass}>
              <Download className="h-3.5 w-3.5" />
              {t.common.downloadPdf}
            </button>
            <button type="button" onClick={() => handleExport('excel')} className={secondaryBtnClass}>
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {t.common.downloadExcel}
            </button>
          </>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5 whitespace-nowrap">{t.common.slNo}</th>
                <th className="px-3 py-2.5 whitespace-nowrap">{t.common.date}</th>
                {data.investors.flatMap((inv) => [
                  <th key={`${inv.id}-amt`} className="px-3 py-2.5 text-right whitespace-nowrap">{inv.name}</th>,
                  <th key={`${inv.id}-pct`} className="px-3 py-2.5 text-right whitespace-nowrap">{inv.name} %</th>,
                  <th key={`${inv.id}-tot`} className="px-3 py-2.5 text-right whitespace-nowrap">{inv.name} {t.common.total}</th>,
                ])}
                <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.investment.colTotalAmount}</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.investment.colCumulative}</th>
                <th className="px-3 py-2.5">{t.common.remarks}</th>
                <th className="px-3 py-2.5 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece9]">
              {data.investors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                    {t.investment.emptyNoInvestors}
                  </td>
                </tr>
              ) : statementRows.length === 0 ? (
                <tr>
                  <td colSpan={6 + data.investors.length * 3} className="py-10 text-center text-sm text-slate-500">
                    {t.investment.emptyNoEntries}
                  </td>
                </tr>
              ) : (
                statementRows.map((row) => (
                  <tr key={row.entry.id} className="hover:bg-[#f2f6f4]">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums">{row.slNo}</td>
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{row.entry.date}</td>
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
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-teal-700 tabular-nums whitespace-nowrap">
                      {formatBDT(row.cumulativeTotal)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-500">{row.entry.remarks || '-'}</td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => setEditing(row.entry)} className={smallEditBtnClass}>
                          {t.common.edit}
                        </button>
                        <button type="button" onClick={() => onDeleteInvestment(row.entry.id)} className={smallDeleteBtnClass}>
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

      <EditRecordModal
        open={editing !== null}
        title={t.investment.editTitle}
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
          onNotify(t.toasts.investmentUpdated);
        }}
      />

      <EditRecordModal
        open={editingPayout !== null}
        title={t.investment.editPayoutTitle}
        fields={payoutEditFields}
        onClose={() => setEditingPayout(null)}
        onSave={(vals) => {
          if (!editingPayout) return;
          const parsedAmt = parseFloat(vals.amount || '0');
          if (!Number.isFinite(parsedAmt) || parsedAmt <= 0) {
            onNotify(t.toasts.needPayoutAmount, 'danger');
            return;
          }
          onUpdatePayout({
            ...editingPayout,
            date: vals.date,
            amount: parsedAmt,
            paymentMethod: (PAYMENT_METHODS.includes(vals.paymentMethod as PaymentMethod)
              ? vals.paymentMethod
              : editingPayout.paymentMethod) as PaymentMethod,
            period: (vals.period || '').trim(),
            notes: (vals.notes || '').trim(),
          });
          setEditingPayout(null);
          onNotify(t.toasts.payoutUpdated);
        }}
      />
    </div>
  );
}
