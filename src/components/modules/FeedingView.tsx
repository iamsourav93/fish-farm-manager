import { useMemo, useState } from 'react';
import { AlertTriangle, Download, FileSpreadsheet, PackagePlus } from 'lucide-react';
import type { FarmData, FeedingRecord, FeedStockPurchaseRecord } from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatBDT, getFeedStockSummary } from '../../utils/calculations';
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
  TableToolbar,
} from '../ui/FormPrimitives';

interface FeedingViewProps {
  data: FarmData;
  onAdd: (record: FeedingRecord) => void;
  onUpdate: (record: FeedingRecord) => void;
  onDelete: (id: number) => void;
  onAddPurchase: (record: FeedStockPurchaseRecord) => void;
  onUpdatePurchase: (record: FeedStockPurchaseRecord) => void;
  onDeletePurchase: (id: number) => void;
  onUpdateThreshold: (thresholdKg: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function FeedingView({
  data,
  onAdd,
  onUpdate,
  onDelete,
  onAddPurchase,
  onUpdatePurchase,
  onDeletePurchase,
  onUpdateThreshold,
  onNotify,
}: FeedingViewProps) {
  const { t, tStatus } = useLanguage();
  const records = data.feeding;
  const purchases = data.feedPurchases;

  // Daily feeding form state
  const [date, setDate] = useState(getTodayISO());
  const [pond, setPond] = useState('');
  const [type, setType] = useState('');
  const [amount, setAmount] = useState('');
  const [cost, setCost] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<FeedingRecord | null>(null);

  // Feed purchase (Godown stock in) state
  const [pDate, setPDate] = useState(getTodayISO());
  const [pType, setPType] = useState('');
  const [pQty, setPQty] = useState('');
  const [pCost, setPCost] = useState('');
  const [pSupplier, setPSupplier] = useState('');
  const [pNotes, setPNotes] = useState('');
  const [editingPurchase, setEditingPurchase] = useState<FeedStockPurchaseRecord | null>(null);

  const stock = useMemo(() => getFeedStockSummary(data), [data]);
  const lowOrOutItems = useMemo(
    () => stock.items.filter((i) => i.purchasedKg > 0 && (i.status === 'low' || i.status === 'out')),
    [stock.items]
  );

  const knownFeedTypes = useMemo(() => stock.items.map((i) => i.feedType), [stock.items]);
  const knownPonds = useMemo(() => data.ponds.map((p) => p.name), [data.ponds]);

  const selectedTypeStock = useMemo(() => {
    const key = type.trim().toLowerCase();
    if (!key) return null;
    return stock.items.find((i) => i.key === key && i.purchasedKg > 0) ?? null;
  }, [stock.items, type]);

  const feedingAmountNum = parseFloat(amount) || 0;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter((r) => {
        if (!q) return true;
        return [r.date, r.pond, r.type, r.time, r.notes].join(' ').toLowerCase().includes(q);
      });
  }, [records, search]);

  const sortedPurchases = useMemo(
    () => [...purchases].sort((a, b) => b.date.localeCompare(a.date)),
    [purchases]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: Date.now(),
      date,
      pond: pond.trim(),
      type: type.trim(),
      amount: parseFloat(amount) || 0,
      cost: cost === '' ? null : parseFloat(cost),
      time,
      notes: notes.trim(),
    });
    setDate(getTodayISO());
    setPond('');
    setType('');
    setAmount('');
    setCost('');
    setTime('');
    setNotes('');
    onNotify(t.toasts.feedingAdded);
  };

  const handlePurchaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(pQty) || 0;
    if (qty <= 0) return;
    onAddPurchase({
      id: Date.now(),
      date: pDate,
      feedType: pType.trim(),
      quantityKg: qty,
      cost: parseFloat(pCost) || 0,
      supplier: pSupplier.trim(),
      notes: pNotes.trim(),
    });
    setPDate(getTodayISO());
    setPType('');
    setPQty('');
    setPCost('');
    setPSupplier('');
    setPNotes('');
    onNotify(t.toasts.feedPurchaseAdded);
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: t.common.date, name: 'date', type: 'date', value: editing.date },
        { label: t.common.pondTank, name: 'pond', type: 'text', value: editing.pond },
        { label: t.feeding.feedType, name: 'type', type: 'text', value: editing.type },
        {
          label: t.feeding.amountKg,
          name: 'amount',
          type: 'number',
          value: editing.amount,
          step: '0.1',
        },
        { label: t.common.costBdt, name: 'cost', type: 'number', value: editing.cost ?? '' },
        { label: t.feeding.colTime, name: 'time', type: 'time', value: editing.time },
        { label: t.common.notes, name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const purchaseEditFields: EditFieldConfig[] = editingPurchase
    ? [
        { label: t.common.date, name: 'date', type: 'date', value: editingPurchase.date },
        {
          label: t.feeding.feedType,
          name: 'feedType',
          type: 'text',
          value: editingPurchase.feedType,
        },
        {
          label: t.feeding.purchaseQtyKg,
          name: 'quantityKg',
          type: 'number',
          value: editingPurchase.quantityKg,
          step: '0.1',
        },
        {
          label: t.feeding.purchaseCost,
          name: 'cost',
          type: 'number',
          value: editingPurchase.cost,
          step: '0.01',
        },
        {
          label: t.feeding.supplier,
          name: 'supplier',
          type: 'text',
          value: editingPurchase.supplier,
        },
        { label: t.common.notes, name: 'notes', type: 'textarea', value: editingPurchase.notes },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const headers = ['Date', 'Pond', 'Feed Type', 'Amount (kg)', 'Cost (BDT)', 'Time', 'Notes'];
    const rows = filtered.map((r) => [
      r.date,
      r.pond,
      r.type || '-',
      r.amount,
      r.cost !== null ? r.cost.toFixed(2) : '-',
      r.time || '-',
      r.notes || '-',
    ]);
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Feeding_History', headers, rows);
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Feeding_History', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  const handleExportPurchases = (format: 'pdf' | 'excel') => {
    if (sortedPurchases.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const headers = [
      t.common.date,
      t.feeding.feedType,
      t.feeding.purchaseQtyKg,
      t.feeding.purchaseCost,
      t.feeding.supplier,
      t.common.notes,
    ];
    const rows = sortedPurchases.map((p) => [
      p.date,
      p.feedType,
      p.quantityKg.toFixed(2),
      p.cost.toFixed(2),
      p.supplier || '-',
      p.notes || '-',
    ]);
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Feed_Purchase_History', headers, rows);
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Feed_Purchase_History', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  return (
    <div className="space-y-6">
      <datalist id="godown-feed-types">
        {knownFeedTypes.map((ft) => (
          <option key={ft} value={ft} />
        ))}
      </datalist>
      <datalist id="farm-pond-names">
        {knownPonds.map((pn) => (
          <option key={pn} value={pn} />
        ))}
      </datalist>

      {lowOrOutItems.length > 0 && (
        <div
          role="alert"
          className={`rounded-lg border px-4 py-3.5 sm:px-5 ${
            stock.outOfStockCount > 0
              ? 'border-red-200 bg-red-50/80'
              : 'border-amber-200 bg-amber-50/80'
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle
              className={`h-4 w-4 shrink-0 ${
                stock.outOfStockCount > 0 ? 'text-red-700' : 'text-amber-700'
              }`}
            />
            <h3
              className={`text-sm font-semibold ${
                stock.outOfStockCount > 0 ? 'text-red-900' : 'text-amber-900'
              }`}
            >
              {t.feeding.lowStockBanner(lowOrOutItems.length)}
            </h3>
          </div>
          <ul className="mt-2 divide-y divide-slate-900/5 text-xs sm:text-sm">
            {lowOrOutItems.map((item) => (
              <li key={item.key} className="py-1.5 text-slate-800">
                {item.status === 'out'
                  ? t.feeding.outOfStockText(item.feedType)
                  : t.feeding.lowStockText(item.feedType, item.remainingKg.toFixed(1))}
              </li>
            ))}
          </ul>
        </div>
      )}

      <SectionPanel
        title={t.feeding.godownTitle}
        description={t.feeding.godownDesc}
        actions={
          <div className="flex items-center gap-2">
            <label htmlFor="feed-threshold" className="text-xs font-medium text-slate-600 whitespace-nowrap">
              {t.feeding.thresholdLabel}
            </label>
            <input
              id="feed-threshold"
              type="number"
              min="0"
              step="1"
              value={stock.thresholdKg}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (Number.isFinite(v) && v >= 0) onUpdateThreshold(v);
              }}
              className="w-20 rounded-xl border border-[#ccd7d2] bg-white px-2.5 py-1.5 text-xs font-mono tabular-nums text-[#13221f] focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
          </div>
        }
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label={t.feeding.totalPurchased}
              value={`${stock.totalPurchasedKg.toFixed(1)} ${tStatus('kg')}`}
              subtext={formatBDT(stock.totalPurchaseCost)}
            />
            <StatCard
              label={t.feeding.totalUsed}
              value={`${stock.totalUsedKg.toFixed(1)} ${tStatus('kg')}`}
            />
            <StatCard
              label={t.feeding.remainingStock}
              value={`${stock.totalRemainingKg.toFixed(1)} ${tStatus('kg')}`}
              tone={
                stock.totalPurchasedKg > 0
                  ? stock.totalRemainingKg <= 0
                    ? 'negative'
                    : stock.totalRemainingKg <= stock.thresholdKg
                      ? 'warning'
                      : 'positive'
                  : 'default'
              }
            />
          </div>

          {stock.items.length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-500">{t.feeding.stockEmpty}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                    <th className="px-3 py-2.5 whitespace-nowrap">{t.feeding.feedType}</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">
                      {t.feeding.colPurchased}
                    </th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">
                      {t.feeding.colUsed}
                    </th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">
                      {t.feeding.colRemaining}
                    </th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">
                      {t.feeding.colAvgPrice}
                    </th>
                    <th className="px-3 py-2.5 whitespace-nowrap">{t.feeding.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5ece9]">
                  {stock.items.map((item) => (
                    <tr key={item.key} className="hover:bg-[#f2f6f4]">
                      <td className="px-3 py-2.5 font-medium text-slate-900 whitespace-nowrap">
                        {item.feedType}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                        {item.purchasedKg.toFixed(1)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                        {item.usedKg.toFixed(1)}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                          item.status === 'out'
                            ? 'text-red-700'
                            : item.status === 'low'
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                        }`}
                      >
                        {item.remainingKg.toFixed(1)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                        {item.avgCostPerKg > 0 ? formatBDT(item.avgCostPerKg) : '-'}
                      </td>
                      <td className="px-3 py-2.5 text-xs whitespace-nowrap">
                        {item.status === 'out' ? (
                          <span className="font-semibold text-red-700">{t.feeding.statusOut}</span>
                        ) : item.status === 'low' ? (
                          <span className="font-semibold text-amber-700">{t.feeding.statusLow}</span>
                        ) : (
                          <span className="font-semibold text-emerald-700">{t.feeding.statusOk}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <form
            onSubmit={handlePurchaseSubmit}
            className="rounded-lg border border-[#d5deda] bg-[#f4f8f6] p-4 space-y-4"
          >
            <h4 className="text-sm font-semibold text-slate-900">{t.feeding.addPurchaseTitle}</h4>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className={fieldLabelClass}>{t.common.date}</label>
                <input
                  type="date"
                  required
                  className={fieldInputClass}
                  value={pDate}
                  onChange={(e) => setPDate(e.target.value)}
                />
              </div>
              <div>
                <label className={fieldLabelClass}>{t.feeding.feedType}</label>
                <input
                  type="text"
                  required
                  list="godown-feed-types"
                  className={fieldInputClass}
                  value={pType}
                  onChange={(e) => setPType(e.target.value)}
                  placeholder={t.feeding.feedTypePh}
                />
              </div>
              <div>
                <label className={fieldLabelClass}>{t.feeding.purchaseQtyKg}</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  className={fieldInputClass}
                  value={pQty}
                  onChange={(e) => setPQty(e.target.value)}
                  placeholder="0.0"
                />
              </div>
              <div>
                <label className={fieldLabelClass}>{t.feeding.purchaseCost}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  className={fieldInputClass}
                  value={pCost}
                  onChange={(e) => setPCost(e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className={fieldLabelClass}>{t.feeding.supplier}</label>
                <input
                  type="text"
                  className={fieldInputClass}
                  value={pSupplier}
                  onChange={(e) => setPSupplier(e.target.value)}
                  placeholder={t.feeding.supplierPh}
                />
              </div>
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-full max-w-md">
                <label className={fieldLabelClass}>{t.common.notes}</label>
                <input
                  type="text"
                  className={fieldInputClass}
                  value={pNotes}
                  onChange={(e) => setPNotes(e.target.value)}
                  placeholder={t.feeding.notesPh}
                />
              </div>
              <button type="submit" className={primaryBtnClass}>
                <PackagePlus className="h-4 w-4" />
                {t.feeding.savePurchaseBtn}
              </button>
            </div>
          </form>
        </div>
      </SectionPanel>

      <SectionPanel title={t.feeding.addTitle}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>{t.common.date}</label>
              <input
                type="date"
                required
                className={fieldInputClass}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.common.pondTank}</label>
              <input
                type="text"
                required
                list="farm-pond-names"
                className={fieldInputClass}
                value={pond}
                onChange={(e) => setPond(e.target.value)}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.feeding.feedType}</label>
              <input
                type="text"
                list="godown-feed-types"
                className={fieldInputClass}
                value={type}
                onChange={(e) => setType(e.target.value)}
                placeholder={t.feeding.feedTypePh}
              />
              {selectedTypeStock && (
                <p
                  className={`mt-1 text-xs font-medium tabular-nums ${
                    feedingAmountNum > selectedTypeStock.remainingKg
                      ? 'text-red-700'
                      : selectedTypeStock.status !== 'ok'
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                  }`}
                >
                  {feedingAmountNum > selectedTypeStock.remainingKg
                    ? t.feeding.exceedsStockHint(selectedTypeStock.remainingKg.toFixed(1))
                    : t.feeding.availableHint(selectedTypeStock.remainingKg.toFixed(1))}
                </p>
              )}
            </div>
            <div>
              <label className={fieldLabelClass}>{t.feeding.amountKg}</label>
              <input
                type="number"
                step="0.1"
                required
                className={fieldInputClass}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.common.costBdt}</label>
              <input
                type="number"
                step="0.01"
                className={fieldInputClass}
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder={t.feeding.costOptionalHint}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.feeding.timeOfDay}</label>
              <input
                type="time"
                className={fieldInputClass}
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>{t.common.notes}</label>
            <textarea
              rows={2}
              className={fieldInputClass}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.feeding.notesPh}
            />
          </div>
          <button type="submit" className={primaryBtnClass}>
            {t.feeding.submit}
          </button>
        </form>
      </SectionPanel>

      <SectionPanel title={t.feeding.recordsTitle}>
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder={t.feeding.searchPh}
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5">{t.common.date}</th>
                <th className="px-3 py-2.5">{t.feeding.colPond}</th>
                <th className="px-3 py-2.5">{t.feeding.feedType}</th>
                <th className="px-3 py-2.5 text-right">{t.feeding.amountKg}</th>
                <th className="px-3 py-2.5 text-right">{t.feeding.colCost}</th>
                <th className="px-3 py-2.5">{t.feeding.colTime}</th>
                <th className="px-3 py-2.5 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece9]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    {t.feeding.empty}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#f2f6f4]">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">
                      {item.date}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{item.pond}</td>
                    <td className="px-3 py-2.5 text-slate-600">{item.type || '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                      {item.amount}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {item.cost !== null ? formatBDT(item.cost) : '-'}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums">
                      {item.time || '-'}
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditing(item)}
                          className={smallEditBtnClass}
                        >
                          {t.common.edit}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item.id)}
                          className={smallDeleteBtnClass}
                        >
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

      <SectionPanel
        title={t.feeding.purchaseHistoryTitle}
        actions={
          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleExportPurchases('pdf')}
              className={secondaryBtnClass}
            >
              <Download className="h-3.5 w-3.5" />
              {t.common.downloadPdf}
            </button>
            <button
              type="button"
              onClick={() => handleExportPurchases('excel')}
              className={secondaryBtnClass}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {t.common.downloadExcel}
            </button>
          </div>
        }
      >
        {sortedPurchases.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">{t.feeding.purchaseEmpty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                  <th className="px-3 py-2.5 whitespace-nowrap">{t.common.date}</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">{t.feeding.feedType}</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    {t.feeding.purchaseQtyKg}
                  </th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    {t.feeding.purchaseCost}
                  </th>
                  <th className="px-3 py-2.5 whitespace-nowrap">{t.feeding.supplier}</th>
                  <th className="px-3 py-2.5">{t.common.notes}</th>
                  <th className="px-3 py-2.5 text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5ece9]">
                {sortedPurchases.map((p) => (
                  <tr key={p.id} className="hover:bg-[#f2f6f4]">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">
                      {p.date}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-900 whitespace-nowrap">
                      {p.feedType}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                      {p.quantityKg.toFixed(1)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-medium tabular-nums whitespace-nowrap">
                      {formatBDT(p.cost)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">
                      {p.supplier || '-'}
                    </td>
                    <td className="px-3 py-2.5 text-slate-500">{p.notes || '-'}</td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingPurchase(p)}
                          className={smallEditBtnClass}
                        >
                          {t.common.edit}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePurchase(p.id)}
                          className={smallDeleteBtnClass}
                        >
                          {t.common.delete}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionPanel>

      <EditRecordModal
        open={editing !== null}
        title={t.feeding.editTitle}
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          onUpdate({
            ...editing,
            date: vals.date,
            pond: vals.pond.trim(),
            type: vals.type.trim(),
            amount: parseFloat(vals.amount) || 0,
            cost: vals.cost === '' ? null : parseFloat(vals.cost),
            time: vals.time,
            notes: vals.notes.trim(),
          });
          setEditing(null);
          onNotify(t.toasts.feedingUpdated);
        }}
      />

      <EditRecordModal
        open={editingPurchase !== null}
        title={t.feeding.editPurchaseTitle}
        fields={purchaseEditFields}
        onClose={() => setEditingPurchase(null)}
        onSave={(vals) => {
          if (!editingPurchase) return;
          onUpdatePurchase({
            ...editingPurchase,
            date: vals.date,
            feedType: vals.feedType.trim(),
            quantityKg: parseFloat(vals.quantityKg) || 0,
            cost: parseFloat(vals.cost) || 0,
            supplier: (vals.supplier || '').trim(),
            notes: (vals.notes || '').trim(),
          });
          setEditingPurchase(null);
          onNotify(t.toasts.feedPurchaseUpdated);
        }}
      />
    </div>
  );
}
