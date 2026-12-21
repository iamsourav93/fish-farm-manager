import { useMemo, useState } from 'react';
import type { FeedingRecord } from '../../types/farm';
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

interface FeedingViewProps {
  records: FeedingRecord[];
  onAdd: (record: FeedingRecord) => void;
  onUpdate: (record: FeedingRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function FeedingView({ records, onAdd, onUpdate, onDelete, onNotify }: FeedingViewProps) {
  const [date, setDate] = useState(getTodayISO());
  const [pond, setPond] = useState('');
  const [type, setType] = useState('');
  const [amount, setAmount] = useState('');
  const [cost, setCost] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<FeedingRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter((r) => {
        if (!q) return true;
        return [r.date, r.pond, r.type, r.time, r.notes].join(' ').toLowerCase().includes(q);
      });
  }, [records, search]);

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
    onNotify('Feeding record added successfully.');
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: 'Date', name: 'date', type: 'date', value: editing.date },
        { label: 'Pond / Tank', name: 'pond', type: 'text', value: editing.pond },
        { label: 'Feed Type', name: 'type', type: 'text', value: editing.type },
        { label: 'Amount (kg)', name: 'amount', type: 'number', value: editing.amount, step: '0.1' },
        { label: 'Cost (BDT)', name: 'cost', type: 'number', value: editing.cost ?? '' },
        { label: 'Time', name: 'time', type: 'time', value: editing.time },
        { label: 'Notes', name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify('No feeding records to export.', 'danger');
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
      onNotify('File ready. Open it and print to PDF (Ctrl+P).');
    } else {
      exportRowsAsExcel('Feeding_History', headers, rows);
      onNotify('Excel file downloaded successfully.');
    }
  };

  return (
    <div className="space-y-6">
      <SectionPanel title="Record Feeding">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>Date</label>
              <input type="date" required className={fieldInputClass} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Pond / Tank</label>
              <input type="text" required className={fieldInputClass} value={pond} onChange={(e) => setPond(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Feed Type</label>
              <input
                type="text"
                className={fieldInputClass}
                value={type}
                onChange={(e) => setType(e.target.value)}
                placeholder="e.g., Pellets, Natural"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Amount (kg)</label>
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
              <label className={fieldLabelClass}>Cost (BDT)</label>
              <input
                type="number"
                step="0.01"
                className={fieldInputClass}
                value={cost}
                onChange={(e) => setCost(e.target.value)}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Time of Day</label>
              <input type="time" className={fieldInputClass} value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>Notes</label>
            <textarea
              rows={2}
              className={fieldInputClass}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Fish appetite, behavior, etc."
            />
          </div>
          <button type="submit" className={primaryBtnClass}>Record Feeding</button>
        </form>
      </SectionPanel>

      <SectionPanel title="Feeding History">
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search feeding records..."
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5">Date</th>
                <th className="px-3 py-2.5">Pond</th>
                <th className="px-3 py-2.5">Feed Type</th>
                <th className="px-3 py-2.5 text-right">Amount (kg)</th>
                <th className="px-3 py-2.5 text-right">Cost</th>
                <th className="px-3 py-2.5">Time</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    No feeding records yet.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{item.date}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{item.pond}</td>
                    <td className="px-3 py-2.5 text-slate-600">{item.type || '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{item.amount}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {item.cost !== null ? formatBDT(item.cost) : '-'}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums">{item.time || '-'}</td>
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
        title="Edit Feeding Record"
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
          onNotify('Feeding updated successfully.');
        }}
      />
    </div>
  );
}
