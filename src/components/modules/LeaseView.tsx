import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { LeaseRecord, PaymentStatus } from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  derivePaymentStatus,
  formatBDT,
  getLeasorDueSummary,
  getPaidAndDue,
} from '../../utils/calculations';
import { exportRowsAsExcel, exportRowsAsPrintableHTML } from '../../utils/export';
import { getTodayISO } from '../../utils/storage';
import { EditRecordModal, type EditFieldConfig } from '../ui/EditRecordModal';
import { Modal } from '../ui/Modal';
import { StatCard } from '../ui/StatCard';
import {
  fieldInputClass,
  fieldLabelClass,
  primaryBtnClass,
  secondaryBtnClass,
  SectionPanel,
  smallDeleteBtnClass,
  smallEditBtnClass,
  StatusText,
  TableToolbar,
} from '../ui/FormPrimitives';

interface LeaseViewProps {
  records: LeaseRecord[];
  onAdd: (record: LeaseRecord) => void;
  onUpdate: (record: LeaseRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function LeaseView({ records, onAdd, onUpdate, onDelete, onNotify }: LeaseViewProps) {
  const { t, tStatus } = useLanguage();
  const [pondName, setPondName] = useState('');
  const [pondArea, setPondArea] = useState('');
  const [contractPeriod, setContractPeriod] = useState('');
  const [cost, setCost] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Paid');
  const [paidAmount, setPaidAmount] = useState('');
  const [startDate, setStartDate] = useState(getTodayISO());
  const [endDate, setEndDate] = useState(getTodayISO());
  const [leasors, setLeasors] = useState<string[]>(['']);
  const [leasees, setLeasees] = useState<string[]>(['']);
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<LeaseRecord | null>(null);
  const [paying, setPaying] = useState<LeaseRecord | null>(null);
  const [payInput, setPayInput] = useState('');

  const totals = useMemo(() => {
    return records.reduce(
      (acc, r) => {
        const res = getPaidAndDue(r.cost, r.paidAmount, r.paymentStatus);
        acc.total += res.total;
        acc.paid += res.paid;
        acc.due += res.due;
        return acc;
      },
      { total: 0, paid: 0, due: 0 }
    );
  }, [records]);

  const leasorDues = useMemo(() => getLeasorDueSummary(records), [records]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .filter((r) => {
        if (!q) return true;
        return [
          r.startDate,
          r.endDate,
          r.pondName,
          r.pondArea,
          r.contractPeriod,
          r.paymentStatus,
          r.leasorNames.join(' '),
          r.leaseeNames.join(' '),
          r.notes,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [records, search]);

  const parsedCost = parseFloat(cost) || 0;
  const parsedPartialPaid = Math.max(0, Math.min(parsedCost, parseFloat(paidAmount) || 0));
  const previewDue = paymentStatus === 'Partial' ? Math.max(0, parsedCost - parsedPartialPaid) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validLeasors = leasors.map((s) => s.trim()).filter(Boolean);
    const validLeasees = leasees.map((s) => s.trim()).filter(Boolean);

    if (validLeasors.length === 0) {
      onNotify(t.toasts.needLeasor, 'danger');
      return;
    }
    if (validLeasees.length === 0) {
      onNotify(t.toasts.needLeasee, 'danger');
      return;
    }

    const safeCost = Math.max(0, parseFloat(cost) || 0);
    let safePaid = safeCost;
    let derivedStatus: PaymentStatus = paymentStatus;
    if (paymentStatus === 'Pending') {
      safePaid = 0;
      derivedStatus = 'Pending';
    } else if (paymentStatus === 'Partial') {
      safePaid = Math.max(0, Math.min(safeCost, parseFloat(paidAmount) || 0));
      derivedStatus = derivePaymentStatus(safeCost, safePaid);
    }

    onAdd({
      id: Date.now(),
      startDate,
      endDate,
      pondName: pondName.trim(),
      pondArea: pondArea.trim(),
      contractPeriod: contractPeriod.trim(),
      cost: safeCost,
      paymentStatus: derivedStatus,
      paidAmount: safePaid,
      leasorNames: validLeasors,
      leaseeNames: validLeasees,
      notes: notes.trim(),
    });

    setPondName('');
    setPondArea('');
    setContractPeriod('');
    setCost('');
    setPaymentStatus('Paid');
    setPaidAmount('');
    setStartDate(getTodayISO());
    setEndDate(getTodayISO());
    setLeasors(['']);
    setLeasees(['']);
    setNotes('');
    onNotify(t.toasts.leaseAdded);
  };

  const openPayModal = (lease: LeaseRecord) => {
    const { due } = getPaidAndDue(lease.cost, lease.paidAmount, lease.paymentStatus);
    setPaying(lease);
    setPayInput(due.toFixed(2));
  };

  const handleConfirmPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paying) return;
    const { total: leaseTotal, paid: currentPaid, due } = getPaidAndDue(
      paying.cost,
      paying.paidAmount,
      paying.paymentStatus
    );
    const amount = parseFloat(payInput);
    if (!Number.isFinite(amount) || amount <= 0 || amount > due + 0.005) {
      onNotify(t.toasts.invalidPaymentAmount, 'danger');
      return;
    }
    const nextPaid = Math.min(leaseTotal, currentPaid + amount);
    const nextStatus = derivePaymentStatus(leaseTotal, nextPaid);
    onUpdate({
      ...paying,
      paidAmount: nextPaid,
      paymentStatus: nextStatus,
    });
    setPaying(null);
    setPayInput('');
    onNotify(t.toasts.leaseDuePaid);
  };

  const editPaidInitial = editing
    ? getPaidAndDue(editing.cost, editing.paidAmount, editing.paymentStatus).paid
    : 0;

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: t.lease.startDate, name: 'startDate', type: 'date', value: editing.startDate },
        { label: t.lease.endDate, name: 'endDate', type: 'date', value: editing.endDate },
        { label: t.lease.pondName, name: 'pondName', type: 'text', value: editing.pondName },
        { label: t.lease.pondArea, name: 'pondArea', type: 'text', value: editing.pondArea },
        { label: t.lease.contractPeriod, name: 'contractPeriod', type: 'text', value: editing.contractPeriod },
        { label: t.lease.cost, name: 'cost', type: 'number', value: editing.cost },
        {
          label: t.lease.paymentStatus,
          name: 'paymentStatus',
          type: 'select',
          value: editing.paymentStatus,
          options: ['Paid', 'Pending', 'Partial'],
        },
        { label: t.lease.paidAmount, name: 'paidAmount', type: 'number', value: editPaidInitial },
        { label: t.lease.leasorComma, name: 'leasorNamesText', type: 'text', value: editing.leasorNames.join(', ') },
        { label: t.lease.leaseeComma, name: 'leaseeNamesText', type: 'text', value: editing.leaseeNames.join(', ') },
        { label: t.common.notes, name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (type: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const headers = [
      'Start Date',
      'End Date',
      'Pond Name',
      'Pond Area',
      'Contract Period',
      'Leasing Cost',
      'Paid (BDT)',
      'Due (BDT)',
      'Payment Status',
      'Leasors',
      'Leasees',
      'Notes',
    ];
    const rows = filtered.map((r) => {
      const { paid, due } = getPaidAndDue(r.cost, r.paidAmount, r.paymentStatus);
      return [
        r.startDate,
        r.endDate || '-',
        r.pondName,
        r.pondArea,
        r.contractPeriod,
        r.cost.toFixed(2),
        paid.toFixed(2),
        due.toFixed(2),
        r.paymentStatus,
        r.leasorNames.join(', '),
        r.leaseeNames.join(', '),
        r.notes || '-',
      ];
    });
    if (type === 'pdf') {
      exportRowsAsPrintableHTML('Lease_Records', headers, rows);
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Lease_Records', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  const payingMeta = paying
    ? getPaidAndDue(paying.cost, paying.paidAmount, paying.paymentStatus)
    : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label={t.lease.totalLease} value={formatBDT(totals.total)} />
        <StatCard label={t.lease.totalPaid} value={formatBDT(totals.paid)} tone="positive" />
        <StatCard
          label={t.lease.totalDue}
          value={formatBDT(totals.due)}
          tone={totals.due > 0 ? 'warning' : 'default'}
        />
      </div>

      {leasorDues.length > 0 && (
        <SectionPanel title={t.lease.leasorDueTitle}>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                  <th className="px-3 py-2.5">{t.lease.colLeasors}</th>
                  <th className="px-3 py-2.5 text-right">{t.lease.colPendingCount}</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.lease.colCost}</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.lease.colPaid}</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.lease.colDue}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5ece9]">
                {leasorDues.map((row) => (
                  <tr key={row.name} className="hover:bg-[#f2f6f4]">
                    <td className="px-3 py-2.5 font-medium text-slate-900">{row.name}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                      {row.pendingCount}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {formatBDT(row.totalBilled)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs text-emerald-700 tabular-nums whitespace-nowrap">
                      {formatBDT(row.totalPaid)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-amber-700 tabular-nums whitespace-nowrap">
                      {formatBDT(row.totalDue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionPanel>
      )}

      <SectionPanel title={t.lease.addTitle}>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>{t.lease.pondName}</label>
              <input
                type="text"
                required
                className={fieldInputClass}
                value={pondName}
                onChange={(e) => setPondName(e.target.value)}
                placeholder={t.lease.pondNamePh}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.lease.pondArea}</label>
              <input
                type="text"
                required
                className={fieldInputClass}
                value={pondArea}
                onChange={(e) => setPondArea(e.target.value)}
                placeholder={t.lease.pondAreaPh}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.lease.contractPeriod}</label>
              <input
                type="text"
                required
                className={fieldInputClass}
                value={contractPeriod}
                onChange={(e) => setContractPeriod(e.target.value)}
                placeholder={t.lease.contractPeriodPh}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.lease.cost}</label>
              <input
                type="number"
                step="0.01"
                required
                className={fieldInputClass}
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder={t.lease.costPh}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.lease.paymentStatus}</label>
              <select
                className={fieldInputClass}
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
              >
                <option value="Paid">{tStatus('Paid')}</option>
                <option value="Pending">{tStatus('Pending')}</option>
                <option value="Partial">{tStatus('Partial')}</option>
              </select>
            </div>
            {paymentStatus === 'Partial' && (
              <div>
                <label className={fieldLabelClass}>{t.lease.paidAmount}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max={parsedCost || undefined}
                  required
                  className={fieldInputClass}
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                />
                {parsedCost > 0 && (
                  <p className="mt-1 text-xs font-medium text-amber-700 tabular-nums">
                    {t.lease.dueHint(formatBDT(previewDue))}
                  </p>
                )}
              </div>
            )}
            <div>
              <label className={fieldLabelClass}>{t.lease.startDate}</label>
              <input type="date" required className={fieldInputClass} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.lease.endDate}</label>
              <input type="date" required className={fieldInputClass} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-[#d5deda] pt-5 md:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">{t.lease.leasorNames}</span>
                <button type="button" onClick={() => setLeasors((prev) => [...prev, ''])} className={secondaryBtnClass}>
                  <Plus className="h-3.5 w-3.5" />
                  {t.lease.addLeasor}
                </button>
              </div>
              <div className="space-y-2">
                {leasors.map((name, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      className={fieldInputClass}
                      value={name}
                      placeholder={t.lease.leasorPh(idx + 1)}
                      onChange={(e) =>
                        setLeasors((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                      }
                    />
                    {leasors.length > 1 && (
                      <button
                        type="button"
                        aria-label={t.common.remove}
                        onClick={() => setLeasors((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">{t.lease.leaseeNames}</span>
                <button type="button" onClick={() => setLeasees((prev) => [...prev, ''])} className={secondaryBtnClass}>
                  <Plus className="h-3.5 w-3.5" />
                  {t.lease.addLeasee}
                </button>
              </div>
              <div className="space-y-2">
                {leasees.map((name, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      className={fieldInputClass}
                      value={name}
                      placeholder={t.lease.leaseePh(idx + 1)}
                      onChange={(e) =>
                        setLeasees((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                      }
                    />
                    {leasees.length > 1 && (
                      <button
                        type="button"
                        aria-label={t.common.remove}
                        onClick={() => setLeasees((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className={fieldLabelClass}>{t.common.notes}</label>
            <textarea
              rows={2}
              className={fieldInputClass}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.lease.notesPh}
            />
          </div>

          <button type="submit" className={primaryBtnClass}>{t.lease.submit}</button>
        </form>
      </SectionPanel>

      <SectionPanel title={t.lease.recordsTitle}>
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder={t.lease.searchPh}
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5 whitespace-nowrap">{t.lease.startDate}</th>
                <th className="px-3 py-2.5 whitespace-nowrap">{t.lease.endDate}</th>
                <th className="px-3 py-2.5">{t.lease.colPond}</th>
                <th className="px-3 py-2.5">{t.lease.colArea}</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.lease.colCost}</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.lease.colPaid}</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.lease.colDue}</th>
                <th className="px-3 py-2.5">{t.common.status}</th>
                <th className="px-3 py-2.5">{t.lease.colLeasors}</th>
                <th className="px-3 py-2.5 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece9]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-sm text-slate-500">
                    {t.lease.empty}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const { paid, due } = getPaidAndDue(item.cost, item.paidAmount, item.paymentStatus);
                  return (
                    <tr key={item.id} className="hover:bg-[#f2f6f4]">
                      <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{item.startDate}</td>
                      <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{item.endDate || '-'}</td>
                      <td className="px-3 py-2.5 font-medium text-slate-900">{item.pondName}</td>
                      <td className="px-3 py-2.5 text-slate-600">{item.pondArea}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs font-medium tabular-nums whitespace-nowrap">
                        {formatBDT(item.cost)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs text-emerald-700 tabular-nums whitespace-nowrap">
                        {formatBDT(paid)}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap ${
                          due > 0 ? 'font-semibold text-amber-700' : 'text-slate-400'
                        }`}
                      >
                        {due > 0 ? formatBDT(due) : '-'}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <StatusText status={item.paymentStatus} />
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{item.leasorNames.join(', ') || '-'}</td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1.5">
                          {due > 0 && (
                            <button
                              type="button"
                              onClick={() => openPayModal(item)}
                              className="rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
                            >
                              {t.lease.payDueBtn}
                            </button>
                          )}
                          <button type="button" onClick={() => setEditing(item)} className={smallEditBtnClass}>
                            {t.common.edit}
                          </button>
                          <button type="button" onClick={() => onDelete(item.id)} className={smallDeleteBtnClass}>
                            {t.common.delete}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </SectionPanel>

      <Modal
        open={paying !== null}
        title={t.lease.payDueTitle}
        onClose={() => setPaying(null)}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button type="button" onClick={() => setPaying(null)} className={secondaryBtnClass}>
              {t.common.cancel}
            </button>
            <button type="submit" form="pay-lease-due-form" className={primaryBtnClass}>
              {t.common.confirm}
            </button>
          </>
        }
      >
        {paying && payingMeta && (
          <form id="pay-lease-due-form" onSubmit={handleConfirmPay} className="space-y-4">
            <div className="rounded-lg border border-[#d5deda] bg-[#f3f7f5] p-3 text-xs text-slate-700 space-y-1">
              <div className="flex justify-between">
                <span>{t.lease.colPond}</span>
                <span className="font-semibold text-slate-900">{paying.pondName}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.lease.colCost}</span>
                <span className="font-mono tabular-nums">{formatBDT(payingMeta.total)}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.lease.colPaid}</span>
                <span className="font-mono text-emerald-700 tabular-nums">{formatBDT(payingMeta.paid)}</span>
              </div>
              <div className="flex justify-between border-t border-[#d5deda] pt-1 font-semibold">
                <span>{t.lease.dueAmount}</span>
                <span className="font-mono text-amber-700 tabular-nums">{formatBDT(payingMeta.due)}</span>
              </div>
            </div>
            <div>
              <label htmlFor="pay-lease-amount-input" className={fieldLabelClass}>
                {t.lease.payDueAmount}
              </label>
              <input
                id="pay-lease-amount-input"
                type="number"
                step="0.01"
                min="0.01"
                max={payingMeta.due}
                required
                className={fieldInputClass}
                value={payInput}
                onChange={(e) => setPayInput(e.target.value)}
              />
            </div>
          </form>
        )}
      </Modal>

      <EditRecordModal
        open={editing !== null}
        title={t.lease.editTitle}
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          const nextCost = Math.max(0, parseFloat(vals.cost) || 0);
          const requestedStatus = vals.paymentStatus as PaymentStatus;
          let nextPaid = Math.max(0, Math.min(nextCost, parseFloat(vals.paidAmount) || 0));
          let nextStatus = requestedStatus;
          if (requestedStatus === 'Paid' && vals.paymentStatus !== editing.paymentStatus) {
            nextPaid = nextCost;
          } else if (requestedStatus === 'Pending' && vals.paymentStatus !== editing.paymentStatus) {
            nextPaid = 0;
          } else {
            nextStatus = derivePaymentStatus(nextCost, nextPaid);
          }

          onUpdate({
            ...editing,
            startDate: vals.startDate,
            endDate: vals.endDate,
            pondName: vals.pondName.trim(),
            pondArea: vals.pondArea.trim(),
            contractPeriod: vals.contractPeriod.trim(),
            cost: nextCost,
            paymentStatus: nextStatus,
            paidAmount: nextPaid,
            leasorNames: vals.leasorNamesText.split(',').map((s) => s.trim()).filter(Boolean),
            leaseeNames: vals.leaseeNamesText.split(',').map((s) => s.trim()).filter(Boolean),
            notes: vals.notes.trim(),
          });
          setEditing(null);
          onNotify(t.toasts.leaseUpdated);
        }}
      />
    </div>
  );
}
