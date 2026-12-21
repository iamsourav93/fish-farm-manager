import { useMemo, useState } from 'react';
import type { CashTransaction, CashTransactionType, FarmData, PaymentMethod } from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatBDT, getFinancialSummary } from '../../utils/calculations';
import { exportRowsAsExcel, exportRowsAsPrintableHTML } from '../../utils/export';
import { getTodayISO } from '../../utils/storage';
import { EditRecordModal, type EditFieldConfig } from '../ui/EditRecordModal';
import { StatCard } from '../ui/StatCard';
import {
  fieldInputClass,
  fieldLabelClass,
  primaryBtnClass,
  SectionPanel,
  smallDeleteBtnClass,
  smallEditBtnClass,
  StatusText,
  TableToolbar,
} from '../ui/FormPrimitives';

interface AccountsViewProps {
  data: FarmData;
  onAdd: (tx: CashTransaction) => void;
  onUpdate: (tx: CashTransaction) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function AccountsView({ data, onAdd, onUpdate, onDelete, onNotify }: AccountsViewProps) {
  const { t, tStatus } = useLanguage();
  const [date, setDate] = useState(getTodayISO());
  const [type, setType] = useState<CashTransactionType>('Cash In');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [party, setParty] = useState('');
  const [description, setDescription] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<CashTransaction | null>(null);

  const finance = getFinancialSummary(data);

  const rowsWithBalance = useMemo(() => {
    const sorted = [...data.cashTransactions].sort((a, b) => a.date.localeCompare(b.date));
    let runningBalance = 0;
    const mapped = sorted.map((tx) => {
      runningBalance += tx.type === 'Cash In' ? tx.amount : -tx.amount;
      return { tx, balance: runningBalance };
    });
    const q = search.trim().toLowerCase();
    if (!q) return mapped;
    return mapped.filter(({ tx }) =>
      [tx.date, tx.type, tx.category, tx.party, tx.paymentMethod, tx.description]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [data.cashTransactions, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: Date.now(),
      date,
      type,
      category: category.trim(),
      amount: parseFloat(amount) || 0,
      party: party.trim(),
      paymentMethod,
      description: description.trim(),
    });
    setDate(getTodayISO());
    setType('Cash In');
    setAmount('');
    setCategory('');
    setPaymentMethod('Cash');
    setParty('');
    setDescription('');
    onNotify(t.toasts.cashAdded);
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: t.common.date, name: 'date', type: 'date', value: editing.date },
        {
          label: t.accounts.txType,
          name: 'type',
          type: 'select',
          value: editing.type,
          options: ['Cash In', 'Cash Out'],
        },
        { label: t.accounts.category, name: 'category', type: 'text', value: editing.category },
        { label: t.common.amountBdt, name: 'amount', type: 'number', value: editing.amount },
        { label: t.accounts.party, name: 'party', type: 'text', value: editing.party },
        {
          label: t.accounts.paymentMethod,
          name: 'paymentMethod',
          type: 'select',
          value: editing.paymentMethod,
          options: ['Cash', 'Bank Transfer', 'Mobile Banking', 'Check'],
        },
        { label: t.accounts.description, name: 'description', type: 'textarea', value: editing.description },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (data.cashTransactions.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const headers = ['Date', 'Type', 'Category', 'Amount', 'Balance', 'Party', 'Payment Method', 'Description'];
    const rows = rowsWithBalance.map(({ tx, balance }) => [
      tx.date,
      tx.type,
      tx.category,
      `${tx.type === 'Cash In' ? '+' : '-'}${tx.amount.toFixed(2)}`,
      balance.toFixed(2),
      tx.party || '-',
      tx.paymentMethod,
      tx.description || '-',
    ]);
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Cash_Transactions', headers, rows);
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Cash_Transactions', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label={t.accounts.cashInHand}
          value={formatBDT(finance.currentCashBalance)}
          tone={finance.currentCashBalance >= 0 ? 'positive' : 'negative'}
        />
        <StatCard label={t.accounts.totalCashIn} value={formatBDT(finance.totalCashIn)} />
        <StatCard label={t.accounts.totalCashOut} value={formatBDT(finance.totalCashOut)} tone="negative" />
      </div>

      <SectionPanel title={t.accounts.breakdownTitle}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <h4 className="mb-3 text-sm font-semibold text-emerald-700">{t.accounts.cashInSources}</h4>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                  <th className="px-3 py-2 text-left">{t.accounts.colSource}</th>
                  <th className="px-3 py-2 text-right">{t.common.amountBdt}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5ece9]">
                <tr>
                  <td className="px-3 py-2 text-slate-700">
                    <div>{t.accounts.salesRevenue}</div>
                    {finance.salesDueTotal > 0 && (
                      <div className="text-xs text-amber-700 tabular-nums">
                        {t.accounts.pendingDueSub(formatBDT(finance.salesDueTotal))}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-emerald-700 tabular-nums">
                    {formatBDT(finance.salesCashIn)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">{t.accounts.investmentReceived}</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-emerald-700 tabular-nums">
                    {formatBDT(finance.investmentReceived)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">{t.accounts.manualCashIn}</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-emerald-700 tabular-nums">
                    {formatBDT(finance.manualCashIn)}
                  </td>
                </tr>
                <tr className="bg-slate-100 font-semibold">
                  <td className="px-3 py-2.5 text-slate-900">{t.accounts.totalCashInRow}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-xs text-emerald-700 tabular-nums">
                    {formatBDT(finance.totalCashIn)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-red-700">{t.accounts.cashOutSources}</h4>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                  <th className="px-3 py-2 text-left">{t.accounts.colSource}</th>
                  <th className="px-3 py-2 text-right">{t.common.amountBdt}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5ece9]">
                <tr>
                  <td className="px-3 py-2 text-slate-700">
                    <div>{t.accounts.leasePayments}</div>
                    {finance.leaseDueTotal > 0 && (
                      <div className="text-xs text-amber-700 tabular-nums">
                        {t.accounts.pendingDueSub(formatBDT(finance.leaseDueTotal))}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-red-700 tabular-nums">
                    {formatBDT(finance.leaseCashOut)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">{t.accounts.inventoryPurchase}</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-red-700 tabular-nums">
                    {formatBDT(finance.inventoryCost)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">{t.accounts.feedingCost}</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-red-700 tabular-nums">
                    {formatBDT(finance.feedingCost)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">{t.accounts.healthCost}</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-red-700 tabular-nums">
                    {formatBDT(finance.healthCost)}
                  </td>
                </tr>
                <tr className="bg-red-50/60">
                  <td className="px-3 py-2 text-slate-700">{t.accounts.mortalityRecovery}</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-emerald-700 tabular-nums">
                    -{formatBDT(finance.mortalityCost)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">{t.accounts.currentExpenses}</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-red-700 tabular-nums">
                    {formatBDT(finance.otherExpenses)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">{t.accounts.equipmentCost}</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-red-700 tabular-nums">
                    {formatBDT(finance.equipmentCost)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">{t.accounts.manualCashOut}</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-red-700 tabular-nums">
                    {formatBDT(finance.manualCashOut)}
                  </td>
                </tr>
                <tr className="bg-slate-100 font-semibold">
                  <td className="px-3 py-2.5 text-slate-900">{t.accounts.totalCashOutRow}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-xs text-red-700 tabular-nums">
                    {formatBDT(finance.totalCashOut)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </SectionPanel>

      <SectionPanel title={t.accounts.addManualTitle} description={t.accounts.addManualDesc}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>{t.common.date}</label>
              <input type="date" required className={fieldInputClass} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.accounts.txType}</label>
              <select className={fieldInputClass} value={type} onChange={(e) => setType(e.target.value as CashTransactionType)}>
                <option value="Cash In">{t.accounts.cashInOpt}</option>
                <option value="Cash Out">{t.accounts.cashOutOpt}</option>
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>{t.common.amountBdt}</label>
              <input type="number" step="0.01" required className={fieldInputClass} value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.accounts.category}</label>
              <input type="text" required className={fieldInputClass} value={category} onChange={(e) => setCategory(e.target.value)} placeholder={t.accounts.categoryPh} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.accounts.paymentMethod}</label>
              <select className={fieldInputClass} value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}>
                <option value="Cash">{tStatus('Cash')}</option>
                <option value="Bank Transfer">{tStatus('Bank Transfer')}</option>
                <option value="Mobile Banking">{tStatus('Mobile Banking')}</option>
                <option value="Check">{tStatus('Check')}</option>
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>{t.accounts.party}</label>
              <input type="text" className={fieldInputClass} value={party} onChange={(e) => setParty(e.target.value)} placeholder={t.accounts.partyPh} />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>{t.accounts.description}</label>
            <textarea rows={2} className={fieldInputClass} value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t.accounts.descriptionPh} />
          </div>
          <button type="submit" className={primaryBtnClass}>{t.accounts.submit}</button>
        </form>
      </SectionPanel>

      <SectionPanel title={t.accounts.historyTitle}>
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder={t.accounts.searchPh}
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5 whitespace-nowrap">{t.common.date}</th>
                <th className="px-3 py-2.5">{t.accounts.colType}</th>
                <th className="px-3 py-2.5">{t.accounts.category}</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.accounts.colAmount}</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.accounts.colBalance}</th>
                <th className="px-3 py-2.5">{t.accounts.party}</th>
                <th className="px-3 py-2.5">{t.accounts.colMethod}</th>
                <th className="px-3 py-2.5">{t.accounts.description}</th>
                <th className="px-3 py-2.5 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece9]">
              {rowsWithBalance.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-sm text-slate-500">
                    {t.accounts.empty}
                  </td>
                </tr>
              ) : (
                rowsWithBalance.map(({ tx, balance }) => (
                  <tr key={tx.id} className="hover:bg-[#f2f6f4]">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{tx.date}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap"><StatusText status={tx.type} /></td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{tx.category}</td>
                    <td
                      className={`px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                        tx.type === 'Cash In' ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {tx.type === 'Cash In' ? '+' : '-'}
                      {formatBDT(tx.amount)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatBDT(balance)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{tx.party || '-'}</td>
                    <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{tStatus(tx.paymentMethod)}</td>
                    <td className="px-3 py-2.5 text-slate-500 max-w-[180px] truncate">{tx.description || '-'}</td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => setEditing(tx)} className={smallEditBtnClass}>
                          {t.common.edit}
                        </button>
                        <button type="button" onClick={() => onDelete(tx.id)} className={smallDeleteBtnClass}>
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
        title={t.accounts.editTitle}
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          onUpdate({
            ...editing,
            date: vals.date,
            type: vals.type as CashTransactionType,
            category: vals.category.trim(),
            amount: parseFloat(vals.amount) || 0,
            party: vals.party.trim(),
            paymentMethod: vals.paymentMethod as PaymentMethod,
            description: vals.description.trim(),
          });
          setEditing(null);
          onNotify(t.toasts.cashUpdated);
        }}
      />
    </div>
  );
}
