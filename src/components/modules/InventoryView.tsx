import { useMemo, useState } from 'react';
import type { InventoryRecord } from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatBDT } from '../../utils/calculations';
import { exportRowsAsExcel, exportRowsAsPrintableHTML } from '../../utils/export';
import { getTodayISO } from '../../utils/storage';
import { EditRecordModal, type EditFieldConfig } from '../ui/EditRecordModal';
import {
  fieldInputClass,
  fieldLabelClass,
  primaryBtnClass,
  SectionPanel,
  smallDeleteBtnClass,
  smallEditBtnClass,
  TableToolbar,
} from '../ui/FormPrimitives';

interface InventoryViewProps {
  records: InventoryRecord[];
  pondNames?: string[];
  onAdd: (record: InventoryRecord) => void;
  onUpdate: (record: InventoryRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function InventoryView({
  records,
  pondNames = [],
  onAdd,
  onUpdate,
  onDelete,
  onNotify,
}: InventoryViewProps) {
  const { t } = useLanguage();
  const [date, setDate] = useState(getTodayISO());
  const [pond, setPond] = useState('');
  const [species, setSpecies] = useState('');
  const [quantityKg, setQuantityKg] = useState('');
  const [quantityPc, setQuantityPc] = useState('');
  const [price, setPrice] = useState('');
  const [vendor, setVendor] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<InventoryRecord | null>(null);

  const uniquePonds = useMemo(() => {
    const set = new Set<string>(pondNames.map((p) => p.trim()).filter(Boolean));
    records.forEach((r) => {
      if (r.pond?.trim()) set.add(r.pond.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [pondNames, records]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter((r) => {
        if (!q) return true;
        return [r.date, r.pond ?? '', r.species, r.vendor, r.notes].join(' ').toLowerCase().includes(q);
      });
  }, [records, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: Date.now(),
      date,
      pond: pond.trim(),
      species: species.trim(),
      quantityKg: parseFloat(quantityKg) || 0,
      quantityPc: parseFloat(quantityPc) || 0,
      price: parseFloat(price) || 0,
      vendor: vendor.trim(),
      notes: notes.trim(),
    });
    setDate(getTodayISO());
    setPond('');
    setSpecies('');
    setQuantityKg('');
    setQuantityPc('');
    setPrice('');
    setVendor('');
    setNotes('');
    onNotify(t.toasts.inventoryAdded);
  };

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
        { label: t.common.species, name: 'species', type: 'text', value: editing.species },
        { label: t.inventory.qtyKg, name: 'quantityKg', type: 'number', value: editing.quantityKg },
        { label: t.inventory.qtyPc, name: 'quantityPc', type: 'number', value: editing.quantityPc, step: '1' },
        { label: t.inventory.purchasePrice, name: 'price', type: 'number', value: editing.price },
        { label: t.inventory.vendor, name: 'vendor', type: 'text', value: editing.vendor },
        { label: t.common.notes, name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (type: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const headers = ['Date', 'Pond', 'Species', 'Quantity (Kg)', 'Quantity (Pc)', 'Price (BDT)', 'Vendor', 'Notes'];
    const rows = filtered.map((r) => [
      r.date,
      r.pond || '-',
      r.species,
      r.quantityKg > 0 ? r.quantityKg.toFixed(2) : '-',
      r.quantityPc > 0 ? r.quantityPc.toFixed(0) : '-',
      r.price > 0 ? r.price.toFixed(2) : '-',
      r.vendor || '-',
      r.notes || '-',
    ]);
    if (type === 'pdf') {
      exportRowsAsPrintableHTML('Fish_Inventory', headers, rows);
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Fish_Inventory', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  return (
    <div className="space-y-6">
      <SectionPanel title={t.inventory.addTitle}>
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
              <label className={fieldLabelClass}>{t.common.species}</label>
              <input
                type="text"
                required
                className={fieldInputClass}
                value={species}
                onChange={(e) => setSpecies(e.target.value)}
                placeholder={t.inventory.speciesPh}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.inventory.qtyKg}</label>
              <input
                type="number"
                step="0.01"
                className={fieldInputClass}
                value={quantityKg}
                onChange={(e) => setQuantityKg(e.target.value)}
                placeholder={t.inventory.qtyKgPh}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.inventory.qtyPc}</label>
              <input
                type="number"
                step="1"
                className={fieldInputClass}
                value={quantityPc}
                onChange={(e) => setQuantityPc(e.target.value)}
                placeholder={t.inventory.qtyPcPh}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.inventory.purchasePrice}</label>
              <input
                type="number"
                step="0.01"
                className={fieldInputClass}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={t.inventory.purchasePricePh}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.inventory.vendor}</label>
              <input
                type="text"
                className={fieldInputClass}
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
                placeholder={t.inventory.vendorPh}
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
              placeholder={t.inventory.notesPh}
            />
          </div>
          <button type="submit" className={primaryBtnClass}>{t.inventory.submit}</button>
        </form>
      </SectionPanel>

      <SectionPanel title={t.inventory.recordsTitle}>
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder={t.inventory.searchPh}
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5">{t.common.date}</th>
                <th className="px-3 py-2.5">{t.common.pondTank}</th>
                <th className="px-3 py-2.5">{t.common.species}</th>
                <th className="px-3 py-2.5 text-right">{t.inventory.qtyKg}</th>
                <th className="px-3 py-2.5 text-right">{t.inventory.qtyPc}</th>
                <th className="px-3 py-2.5 text-right">{t.inventory.colPrice}</th>
                <th className="px-3 py-2.5">{t.inventory.vendor}</th>
                <th className="px-3 py-2.5 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece9]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm text-slate-500">
                    {t.inventory.empty}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#f2f6f4]">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{item.date}</td>
                    <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{item.pond || '-'}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{item.species}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                      {item.quantityKg > 0 ? item.quantityKg.toFixed(2) : '-'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                      {item.quantityPc > 0 ? item.quantityPc.toFixed(0) : '-'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {item.price > 0 ? formatBDT(item.price) : '-'}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{item.vendor || '-'}</td>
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

      <EditRecordModal
        open={editing !== null}
        title={t.inventory.editTitle}
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          onUpdate({
            ...editing,
            date: vals.date,
            pond: (vals.pond ?? '').trim(),
            species: vals.species.trim(),
            quantityKg: parseFloat(vals.quantityKg) || 0,
            quantityPc: parseFloat(vals.quantityPc) || 0,
            price: parseFloat(vals.price) || 0,
            vendor: vals.vendor.trim(),
            notes: vals.notes.trim(),
          });
          setEditing(null);
          onNotify(t.toasts.inventoryUpdated);
        }}
      />
    </div>
  );
}
