import { useMemo, useState } from 'react';
import type {
  CashTransaction,
  CashTransactionType,
  FarmData,
  PaymentMethod,
} from '../../types/farm';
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
    onNotify('Cash transaction added successfully.');
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: 'Date', name: 'date', type: 'date', value: editing.date },
        {
          label: 'Transaction Type',
          name: 'type',
          type: 'select',
          value: editing.type,
          options: ['Cash In', 'Cash Out'],
        },
        { label: 'Category', name: 'category', type: 'text', value: editing.category },
        { label: 'Amount (BDT)', name: 'amount', type: 'number', value: editing.amount },
        { label: 'Received From / Paid To', name: 'party', type: 'text', value: editing.party },
        {
          label: 'Payment Method',
          name: 'paymentMethod',
          type: 'select',
          value: editing.paymentMethod,
          options: ['Cash', 'Bank Transfer', 'Mobile Banking', 'Check'],
        },
        { label: 'Description', name: 'description', type: 'textarea', value: editing.description },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (data.cashTransactions.length === 0) {
      onNotify('No cash transactions to export.', 'danger');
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
      onNotify('File ready. Open it and print to PDF (Ctrl+P).');
    } else {
      exportRowsAsExcel('Cash_Transactions', headers, rows);
      onNotify('Excel file downloaded successfully.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Current Cash in Hand"
          value={formatBDT(finance.currentCashBalance)}
          tone={finance.currentCashBalance >= 0 ? 'positive' : 'negative'}
        />
        <StatCard label="Total Cash In" value={formatBDT(finance.totalCashIn)} />
        <StatCard label="Total Cash Out" value={formatBDT(finance.totalCashOut)} tone="negative" />
      </div>

      <SectionPanel title="Cash Flow Breakdown">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <h4 className="mb-3 text-sm font-semibold text-emerald-700">Cash In Sources</h4>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="px-3 py-2 text-left">Source</th>
                  <th className="px-3 py-2 text-right">Amount (BDT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-3 py-2 text-slate-700">Sales Revenue</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-emerald-700 tabular-nums">
                    {formatBDT(finance.salesIncome)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">Investment Received</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-emerald-700 tabular-nums">
                    {formatBDT(finance.investmentReceived)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">Manual Cash In</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-emerald-700 tabular-nums">
                    {formatBDT(finance.manualCashIn)}
                  </td>
                </tr>
                <tr className="bg-slate-100 font-semibold">
                  <td className="px-3 py-2.5 text-slate-900">TOTAL CASH IN</td>
                  <td className="px-3 py-2.5 text-right font-mono text-xs text-emerald-700 tabular-nums">
                    {formatBDT(finance.totalCashIn)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-red-700">Cash Out Sources</h4>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="px-3 py-2 text-left">Source</th>
                  <th className="px-3 py-2 text-right">Amount (BDT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-3 py-2 text-slate-700">Lease Payments</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-red-700 tabular-nums">
                    {formatBDT(finance.leaseCost)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">Fish Inventory Purchase</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-red-700 tabular-nums">
                    {formatBDT(finance.inventoryCost)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">Feeding Cost</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-red-700 tabular-nums">
                    {formatBDT(finance.feedingCost)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">Health & Disease Cost</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-red-700 tabular-nums">
                    {formatBDT(finance.healthCost)}
                  </td>
                </tr>
                <tr className="bg-red-50/60">
                  <td className="px-3 py-2 text-slate-700">Mortality Cost (Recovery)</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-emerald-700 tabular-nums">
                    -{formatBDT(finance.mortalityCost)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">Current Expenses</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-red-700 tabular-nums">
                    {formatBDT(finance.otherExpenses)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">Equipment Cost</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-red-700 tabular-nums">
                    {formatBDT(finance.equipmentCost)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-700">Manual Cash Out</td>
                  <td className="px-3 py-2 text-right font-mono text-xs font-medium text-red-700 tabular-nums">
                    {formatBDT(finance.manualCashOut)}
                  </td>
                </tr>
                <tr className="bg-slate-100 font-semibold">
                  <td className="px-3 py-2.5 text-slate-900">TOTAL CASH OUT</td>
                  <td className="px-3 py-2.5 text-right font-mono text-xs text-red-700 tabular-nums">
                    {formatBDT(finance.totalCashOut)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </SectionPanel>

      <SectionPanel
        title="Add Manual Cash Transaction"
        description="Record cash flows not tracked in other modules (e.g., loans, advances, personal expenses)."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>Date</label>
              <input type="date" required className={fieldInputClass} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Transaction Type</label>
              <select
                className={fieldInputClass}
                value={type}
                onChange={(e) => setType(e.target.value as CashTransactionType)}
              >
                <option value="Cash In">Cash In (Received)</option>
                <option value="Cash Out">Cash Out (Paid)</option>
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>Amount (BDT)</label>
              <input
                type="number"
                step="0.01"
                required
                className={fieldInputClass}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Category</label>
              <input
                type="text"
                required
                className={fieldInputClass}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g., Sales, Purchase, Salary, Loan"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Payment Method</label>
              <select
                className={fieldInputClass}
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              >
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Mobile Banking">Mobile Banking</option>
                <option value="Check">Check</option>
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>Received From / Paid To</label>
              <input
                type="text"
                className={fieldInputClass}
                value={party}
                onChange={(e) => setParty(e.target.value)}
                placeholder="Person or entity name"
              />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>Description</label>
            <textarea
              rows={2}
              className={fieldInputClass}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Transaction details..."
            />
          </div>
          <button type="submit" className={primaryBtnClass}>Add Transaction</button>
        </form>
      </SectionPanel>

      <SectionPanel title="Cash Transaction History">
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search transactions..."
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5 whitespace-nowrap">Date</th>
                <th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Amount</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Balance</th>
                <th className="px-3 py-2.5">Party</th>
                <th className="px-3 py-2.5">Method</th>
                <th className="px-3 py-2.5">Description</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rowsWithBalance.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-sm text-slate-500">
                    No manual cash transactions yet.
                  </td>
                </tr>
              ) : (
                rowsWithBalance.map(({ tx, balance }) => (
                  <tr key={tx.id} className="hover:bg-slate-50">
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
                    <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{tx.paymentMethod}</td>
                    <td className="px-3 py-2.5 text-slate-500 max-w-[180px] truncate">{tx.description || '-'}</td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => setEditing(tx)} className={smallEditBtnClass}>
                          Edit
                        </button>
                        <button type="button" onClick={() => onDelete(tx.id)} className={smallDeleteBtnClass}>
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
        title="Edit Cash Transaction"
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
          onNotify('Cash Transaction updated successfully.');
        }}
      />
    </div>
  );
}
