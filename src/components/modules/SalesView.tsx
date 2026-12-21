import { useMemo, useState } from 'react';
import type { PaymentStatus, SaleRecord, SaleUnit } from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  derivePaymentStatus,
  formatBDT,
  getCustomerDueSummary,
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

interface SalesViewProps {
  records: SaleRecord[];
  pondNames?: string[];
  onAdd: (record: SaleRecord) => void;
  onUpdate: (record: SaleRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function SalesView({
  records,
  pondNames = [],
  onAdd,
  onUpdate,
  onDelete,
  onNotify,
}: SalesViewProps) {
  const { t, tStatus } = useLanguage();
  const [date, setDate] = useState(getTodayISO());
  const [pond, setPond] = useState('');
  const [customer, setCustomer] = useState('');
  const [contact, setContact] = useState('');
  const [species, setSpecies] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<SaleUnit>('kg');
  const [price, setPrice] = useState('');
  const [total, setTotal] = useState('');
  const [payment, setPayment] = useState<PaymentStatus>('Paid');
  const [paidAmount, setPaidAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<SaleRecord | null>(null);
  const [collecting, setCollecting] = useState<SaleRecord | null>(null);
  const [collectInput, setCollectInput] = useState('');

  const syncTotal = (nextQty: string, nextPrice: string) => {
    const q = parseFloat(nextQty);
    const p = parseFloat(nextPrice);
    if (Number.isFinite(q) && Number.isFinite(p)) {
      setTotal((q * p).toFixed(2));
    }
  };

  const uniquePonds = useMemo(() => {
    const set = new Set<string>(pondNames.map((p) => p.trim()).filter(Boolean));
    records.forEach((r) => {
      if (r.pond?.trim()) set.add(r.pond.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [pondNames, records]);

  const pondSelectOptions = useMemo(() => {
    const list = new Set<string>(uniquePonds);
    if (editing?.pond?.trim()) list.add(editing.pond.trim());
    return [
      { value: '', label: t.common.unassignedPond },
      ...Array.from(list)
        .sort((a, b) => a.localeCompare(b))
        .map((p) => ({ value: p, label: p })),
    ];
  }, [uniquePonds, editing, t.common.unassignedPond]);

  const totals = useMemo(() => {
    return records.reduce(
      (acc, r) => {
        const res = getPaidAndDue(r.total, r.paidAmount, r.payment);
        acc.total += res.total;
        acc.paid += res.paid;
        acc.due += res.due;
        return acc;
      },
      { total: 0, paid: 0, due: 0 }
    );
  }, [records]);

  const customerDues = useMemo(() => getCustomerDueSummary(records), [records]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter((r) => {
        if (!q) return true;
        return [r.date, r.pond ?? '', r.customer, r.contact, r.species, r.payment, r.notes]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [records, search]);

  const parsedTotal = parseFloat(total) || 0;
  const parsedPartialPaid = Math.max(0, Math.min(parsedTotal, parseFloat(paidAmount) || 0));
  const previewDue = payment === 'Partial' ? Math.max(0, parsedTotal - parsedPartialPaid) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeTotal = Math.max(0, parseFloat(total) || 0);
    let safePaid = safeTotal;
    let derivedStatus: PaymentStatus = payment;
    if (payment === 'Pending') {
      safePaid = 0;
      derivedStatus = 'Pending';
    } else if (payment === 'Partial') {
      safePaid = Math.max(0, Math.min(safeTotal, parseFloat(paidAmount) || 0));
      derivedStatus = derivePaymentStatus(safeTotal, safePaid);
    }

    onAdd({
      id: Date.now(),
      date,
      pond: pond.trim(),
      customer: customer.trim(),
      contact: contact.trim(),
      species: species.trim(),
      quantity: parseFloat(quantity) || 0,
      unit,
      price: parseFloat(price) || 0,
      total: safeTotal,
      payment: derivedStatus,
      paidAmount: safePaid,
      notes: notes.trim(),
    });
    setDate(getTodayISO());
    setPond('');
    setCustomer('');
    setContact('');
    setSpecies('');
    setQuantity('');
    setUnit('kg');
    setPrice('');
    setTotal('');
    setPayment('Paid');
    setPaidAmount('');
    setNotes('');
    onNotify(t.toasts.saleAdded);
  };

  const openCollectModal = (sale: SaleRecord) => {
    const { due } = getPaidAndDue(sale.total, sale.paidAmount, sale.payment);
    setCollecting(sale);
    setCollectInput(due.toFixed(2));
  };

  const handleConfirmCollect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!collecting) return;
    const { total: saleTotal, paid: currentPaid, due } = getPaidAndDue(
      collecting.total,
      collecting.paidAmount,
      collecting.payment
    );
    const amount = parseFloat(collectInput);
    if (!Number.isFinite(amount) || amount <= 0 || amount > due + 0.005) {
      onNotify(t.toasts.invalidPaymentAmount, 'danger');
      return;
    }
    const nextPaid = Math.min(saleTotal, currentPaid + amount);
    const nextStatus = derivePaymentStatus(saleTotal, nextPaid);
    onUpdate({
      ...collecting,
      paidAmount: nextPaid,
      payment: nextStatus,
    });
    setCollecting(null);
    setCollectInput('');
    onNotify(t.toasts.paymentCollected);
  };

  const editPaidInitial = editing
    ? getPaidAndDue(editing.total, editing.paidAmount, editing.payment).paid
    : 0;

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: t.common.date, name: 'date', type: 'date', value: editing.date },
        {
          label: t.common.pondTank,
          name: 'pond',
          type: 'select',
          value: editing.pond ?? '',
          options: pondSelectOptions,
        },
        { label: t.sales.customerName, name: 'customer', type: 'text', value: editing.customer },
        { label: t.sales.customerContact, name: 'contact', type: 'text', value: editing.contact },
        { label: t.common.species, name: 'species', type: 'text', value: editing.species },
        { label: t.sales.quantity, name: 'quantity', type: 'number', value: editing.quantity, step: '0.1' },
        { label: t.sales.unit, name: 'unit', type: 'select', value: editing.unit, options: ['kg', 'count'] },
        { label: t.sales.pricePerUnit, name: 'price', type: 'number', value: editing.price },
        { label: t.sales.totalAmount, name: 'total', type: 'number', value: editing.total },
        {
          label: t.sales.paymentStatus,
          name: 'payment',
          type: 'select',
          value: editing.payment,
          options: ['Paid', 'Pending', 'Partial'],
        },
        { label: t.sales.paidAmount, name: 'paidAmount', type: 'number', value: editPaidInitial },
        { label: t.common.notes, name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const headers = [
      'Date',
      'Pond',
      'Customer',
      'Contact',
      'Species',
      'Quantity',
      'Total (BDT)',
      'Paid (BDT)',
      'Due (BDT)',
      'Payment',
      'Notes',
    ];
    const rows = filtered.map((r) => {
      const { paid, due } = getPaidAndDue(r.total, r.paidAmount, r.payment);
      return [
        r.date,
        r.pond || '-',
        r.customer,
        r.contact || '-',
        r.species,
        `${r.quantity} ${r.unit}`,
        r.total.toFixed(2),
        paid.toFixed(2),
        due.toFixed(2),
        r.payment,
        r.notes || '-',
      ];
    });
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Sales_Records', headers, rows);
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Sales_Records', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  const collectingMeta = collecting
    ? getPaidAndDue(collecting.total, collecting.paidAmount, collecting.payment)
    : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label={t.sales.totalSales} value={formatBDT(totals.total)} />
        <StatCard label={t.sales.totalPaid} value={formatBDT(totals.paid)} tone="positive" />
        <StatCard
          label={t.sales.totalDue}
          value={formatBDT(totals.due)}
          tone={totals.due > 0 ? 'warning' : 'default'}
        />
      </div>

      {customerDues.length > 0 && (
        <SectionPanel title={t.sales.customerDueTitle}>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                  <th className="px-3 py-2.5">{t.sales.customerName}</th>
                  <th className="px-3 py-2.5 text-right">{t.sales.colPendingCount}</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.sales.colTotal}</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.sales.colPaid}</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.sales.colDue}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5ece9]">
                {customerDues.map((row) => (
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

      <SectionPanel title={t.sales.addTitle}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>{t.common.date}</label>
              <input type="date" required className={fieldInputClass} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.common.pondTank}</label>
              <select className={fieldInputClass} value={pond} onChange={(e) => setPond(e.target.value)}>
                <option value="">{t.common.selectPondOpt}</option>
                {uniquePonds.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>{t.sales.customerName}</label>
              <input type="text" required className={fieldInputClass} value={customer} onChange={(e) => setCustomer(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.sales.customerContact}</label>
              <input type="text" className={fieldInputClass} value={contact} onChange={(e) => setContact(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.common.species}</label>
              <input type="text" required className={fieldInputClass} value={species} onChange={(e) => setSpecies(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.sales.quantity}</label>
              <input
                type="number"
                step="0.1"
                required
                className={fieldInputClass}
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  syncTotal(e.target.value, price);
                }}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.sales.unit}</label>
              <select className={fieldInputClass} value={unit} onChange={(e) => setUnit(e.target.value as SaleUnit)}>
                <option value="kg">{t.sales.unitKg}</option>
                <option value="count">{t.sales.unitCount}</option>
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>{t.sales.pricePerUnit}</label>
              <input
                type="number"
                step="0.01"
                required
                className={fieldInputClass}
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  syncTotal(quantity, e.target.value);
                }}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.sales.totalAmount}</label>
              <input type="number" step="0.01" required className={fieldInputClass} value={total} onChange={(e) => setTotal(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.sales.paymentStatus}</label>
              <select className={fieldInputClass} value={payment} onChange={(e) => setPayment(e.target.value as PaymentStatus)}>
                <option value="Paid">{tStatus('Paid')}</option>
                <option value="Pending">{tStatus('Pending')}</option>
                <option value="Partial">{tStatus('Partial')}</option>
              </select>
            </div>
            {payment === 'Partial' && (
              <div>
                <label className={fieldLabelClass}>{t.sales.paidAmount}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max={parsedTotal || undefined}
                  required
                  className={fieldInputClass}
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                />
                {parsedTotal > 0 && (
                  <p className="mt-1 text-xs font-medium text-amber-700 tabular-nums">
                    {t.sales.dueHint(formatBDT(previewDue))}
                  </p>
                )}
              </div>
            )}
          </div>
          <div>
            <label className={fieldLabelClass}>{t.common.notes}</label>
            <textarea rows={2} className={fieldInputClass} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t.sales.notesPh} />
          </div>
          <button type="submit" className={primaryBtnClass}>{t.sales.submit}</button>
        </form>
      </SectionPanel>

      <SectionPanel title={t.sales.recordsTitle}>
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder={t.sales.searchPh}
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5 whitespace-nowrap">{t.common.date}</th>
                <th className="px-3 py-2.5">{t.common.pondTank}</th>
                <th className="px-3 py-2.5">{t.sales.customerName}</th>
                <th className="px-3 py-2.5">{t.common.species}</th>
                <th className="px-3 py-2.5 text-right">{t.sales.quantity}</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.sales.colTotal}</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.sales.colPaid}</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.sales.colDue}</th>
                <th className="px-3 py-2.5">{t.sales.colPayment}</th>
                <th className="px-3 py-2.5 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece9]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-sm text-slate-500">
                    {t.sales.empty}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const { paid, due } = getPaidAndDue(item.total, item.paidAmount, item.payment);
                  return (
                    <tr key={item.id} className="hover:bg-[#f2f6f4]">
                      <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{item.date}</td>
                      <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{item.pond || '-'}</td>
                      <td className="px-3 py-2.5">
                        <div className="font-medium text-slate-900">{item.customer}</div>
                        {item.contact && <div className="text-xs text-slate-500">{item.contact}</div>}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">{item.species}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                        {item.quantity} {tStatus(item.unit)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                        {formatBDT(item.total)}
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
                      <td className="px-3 py-2.5 whitespace-nowrap"><StatusText status={item.payment} /></td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1.5">
                          {due > 0 && (
                            <button
                              type="button"
                              onClick={() => openCollectModal(item)}
                              className="rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
                            >
                              {t.sales.collectBtn}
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
        open={collecting !== null}
        title={t.sales.collectTitle}
        onClose={() => setCollecting(null)}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button type="button" onClick={() => setCollecting(null)} className={secondaryBtnClass}>
              {t.common.cancel}
            </button>
            <button type="submit" form="collect-due-form" className={primaryBtnClass}>
              {t.common.confirm}
            </button>
          </>
        }
      >
        {collecting && collectingMeta && (
          <form id="collect-due-form" onSubmit={handleConfirmCollect} className="space-y-4">
            <div className="rounded-lg border border-[#d5deda] bg-[#f3f7f5] p-3 text-xs text-slate-700 space-y-1">
              <div className="flex justify-between">
                <span>{t.sales.customerName}</span>
                <span className="font-semibold text-slate-900">{collecting.customer}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.sales.colTotal}</span>
                <span className="font-mono tabular-nums">{formatBDT(collectingMeta.total)}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.sales.colPaid}</span>
                <span className="font-mono text-emerald-700 tabular-nums">{formatBDT(collectingMeta.paid)}</span>
              </div>
              <div className="flex justify-between border-t border-[#d5deda] pt-1 font-semibold">
                <span>{t.sales.dueAmount}</span>
                <span className="font-mono text-amber-700 tabular-nums">{formatBDT(collectingMeta.due)}</span>
              </div>
            </div>
            <div>
              <label htmlFor="collect-amount-input" className={fieldLabelClass}>
                {t.sales.collectAmount}
              </label>
              <input
                id="collect-amount-input"
                type="number"
                step="0.01"
                min="0.01"
                max={collectingMeta.due}
                required
                className={fieldInputClass}
                value={collectInput}
                onChange={(e) => setCollectInput(e.target.value)}
              />
            </div>
          </form>
        )}
      </Modal>

      <EditRecordModal
        open={editing !== null}
        title={t.sales.editTitle}
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          const nextTotal = Math.max(0, parseFloat(vals.total) || 0);
          const requestedStatus = vals.payment as PaymentStatus;
          let nextPaid = Math.max(0, Math.min(nextTotal, parseFloat(vals.paidAmount) || 0));
          let nextStatus = requestedStatus;
          if (requestedStatus === 'Paid' && vals.payment !== editing.payment) {
            nextPaid = nextTotal;
          } else if (requestedStatus === 'Pending' && vals.payment !== editing.payment) {
            nextPaid = 0;
          } else {
            nextStatus = derivePaymentStatus(nextTotal, nextPaid);
          }

          onUpdate({
            ...editing,
            date: vals.date,
            pond: (vals.pond ?? '').trim(),
            customer: vals.customer.trim(),
            contact: vals.contact.trim(),
            species: vals.species.trim(),
            quantity: parseFloat(vals.quantity) || 0,
            unit: vals.unit as SaleUnit,
            price: parseFloat(vals.price) || 0,
            total: nextTotal,
            payment: nextStatus,
            paidAmount: nextPaid,
            notes: vals.notes.trim(),
          });
          setEditing(null);
          onNotify(t.toasts.saleUpdated);
        }}
      />
    </div>
  );
}
