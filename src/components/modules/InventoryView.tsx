import { useMemo, useState } from 'react';
import type { InventoryRecord } from '../../types/farm';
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
  onAdd: (record: InventoryRecord) => void;
  onUpdate: (record: InventoryRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function InventoryView({ records, onAdd, onUpdate, onDelete, onNotify }: InventoryViewProps) {
  const [date, setDate] = useState(getTodayISO());
  const [species, setSpecies] = useState('');
  const [quantityKg, setQuantityKg] = useState('');
  const [quantityPc, setQuantityPc] = useState('');
  const [price, setPrice] = useState('');
  const [vendor, setVendor] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<InventoryRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter((r) => {
        if (!q) return true;
        return [r.date, r.species, r.vendor, r.notes].join(' ').toLowerCase().includes(q);
      });
  }, [records, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: Date.now(),
      date,
      species: species.trim(),
      quantityKg: parseFloat(quantityKg) || 0,
      quantityPc: parseFloat(quantityPc) || 0,
      price: parseFloat(price) || 0,
      vendor: vendor.trim(),
      notes: notes.trim(),
    });
    setDate(getTodayISO());
    setSpecies('');
    setQuantityKg('');
    setQuantityPc('');
    setPrice('');
    setVendor('');
    setNotes('');
    onNotify('Fish inventory added successfully.');
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: 'Date', name: 'date', type: 'date', value: editing.date },
        { label: 'Species', name: 'species', type: 'text', value: editing.species },
        { label: 'Quantity - Kg', name: 'quantityKg', type: 'number', value: editing.quantityKg },
        { label: 'Quantity - Pc', name: 'quantityPc', type: 'number', value: editing.quantityPc, step: '1' },
        { label: 'Purchase Price (BDT)', name: 'price', type: 'number', value: editing.price },
        { label: 'Vendor Name', name: 'vendor', type: 'text', value: editing.vendor },
        { label: 'Notes', name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (type: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify('No inventory records to export.', 'danger');
      return;
    }
    const headers = ['Date', 'Species', 'Quantity (Kg)', 'Quantity (Pc)', 'Price (BDT)', 'Vendor', 'Notes'];
    const rows = filtered.map((r) => [
      r.date,
      r.species,
      r.quantityKg > 0 ? r.quantityKg.toFixed(2) : '-',
      r.quantityPc > 0 ? r.quantityPc.toFixed(0) : '-',
      r.price > 0 ? r.price.toFixed(2) : '-',
      r.vendor || '-',
      r.notes || '-',
    ]);
    if (type === 'pdf') {
      exportRowsAsPrintableHTML('Fish_Inventory', headers, rows);
      onNotify('File ready. Open it and print to PDF (Ctrl+P).');
    } else {
      exportRowsAsExcel('Fish_Inventory', headers, rows);
      onNotify('Excel file downloaded successfully.');
    }
  };

  return (
    <div className="space-y-6">
      <SectionPanel title="Add New Fish Stock">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>Date</label>
              <input type="date" required className={fieldInputClass} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Species</label>
              <input
                type="text"
                required
                className={fieldInputClass}
                value={species}
                onChange={(e) => setSpecies(e.target.value)}
                placeholder="e.g., Tilapia, Rui, Catfish"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Quantity (Kg)</label>
              <input
                type="number"
                step="0.01"
                className={fieldInputClass}
                value={quantityKg}
                onChange={(e) => setQuantityKg(e.target.value)}
                placeholder="Weight in kg"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Quantity (Pc)</label>
              <input
                type="number"
                step="1"
                className={fieldInputClass}
                value={quantityPc}
                onChange={(e) => setQuantityPc(e.target.value)}
                placeholder="Number of pieces"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Purchase Price Total (BDT)</label>
              <input
                type="number"
                step="0.01"
                className={fieldInputClass}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Total cost in BDT"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Vendor Name (Optional)</label>
              <input
                type="text"
                className={fieldInputClass}
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
                placeholder="Supplier or vendor name"
              />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>Notes</label>
            <textarea
              rows={2}
              className={fieldInputClass}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional information..."
            />
          </div>
          <button type="submit" className={primaryBtnClass}>Add to Inventory</button>
        </form>
      </SectionPanel>

      <SectionPanel title="Current Inventory">
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search inventory..."
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5">Date</th>
                <th className="px-3 py-2.5">Species</th>
                <th className="px-3 py-2.5 text-right">Quantity (Kg)</th>
                <th className="px-3 py-2.5 text-right">Quantity (Pc)</th>
                <th className="px-3 py-2.5 text-right">Price</th>
                <th className="px-3 py-2.5">Vendor</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    No inventory records yet.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{item.date}</td>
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
                          Edit
                        </button>
                        <button type="button" onClick={() => onDelete(item.id)} className={smallDeleteBtnClass}>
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
        title="Edit Inventory"
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          onUpdate({
            ...editing,
            date: vals.date,
            species: vals.species.trim(),
            quantityKg: parseFloat(vals.quantityKg) || 0,
            quantityPc: parseFloat(vals.quantityPc) || 0,
            price: parseFloat(vals.price) || 0,
            vendor: vals.vendor.trim(),
            notes: vals.notes.trim(),
          });
          setEditing(null);
          onNotify('Inventory updated successfully.');
        }}
      />
    </div>
  );
}
