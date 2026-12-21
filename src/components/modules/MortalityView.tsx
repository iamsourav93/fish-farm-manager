import { useMemo, useState } from 'react';
import type { FarmData, MortalityRecord } from '../../types/farm';
import { formatBDT, getInventoryTotals } from '../../utils/calculations';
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
  TableToolbar,
} from '../ui/FormPrimitives';

interface MortalityViewProps {
  data: FarmData;
  onAdd: (record: MortalityRecord) => void;
  onUpdate: (record: MortalityRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function MortalityView({ data, onAdd, onUpdate, onDelete, onNotify }: MortalityViewProps) {
  const [date, setDate] = useState(getTodayISO());
  const [count, setCount] = useState('');
  const [weight, setWeight] = useState('');
  const [species, setSpecies] = useState('');
  const [cost, setCost] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<MortalityRecord | null>(null);

  const totals = getInventoryTotals(data);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.mortality]
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter((r) => {
        if (!q) return true;
        return [r.date, r.species, r.notes].join(' ').toLowerCase().includes(q);
      });
  }, [data.mortality, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: Date.now(),
      date,
      count: parseInt(count, 10) || 0,
      weight: parseFloat(weight) || 0,
      species: species.trim(),
      cost: parseFloat(cost) || 0,
      notes: notes.trim(),
    });
    setDate(getTodayISO());
    setCount('');
    setWeight('');
    setSpecies('');
    setCost('');
    setNotes('');
    onNotify('Mortality record added successfully.');
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: 'Date', name: 'date', type: 'date', value: editing.date },
        { label: 'Number of Dead Fish', name: 'count', type: 'number', value: editing.count, step: '1' },
        { label: 'Weight (kg)', name: 'weight', type: 'number', value: editing.weight, step: '0.01' },
        { label: 'Species', name: 'species', type: 'text', value: editing.species },
        { label: 'Cost (BDT)', name: 'cost', type: 'number', value: editing.cost },
        { label: 'Cause / Notes', name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (data.mortality.length === 0) {
      onNotify('No mortality records to export.', 'danger');
      return;
    }
    const headers = ['Date', 'Dead Fish Count', 'Weight (kg)', 'Species', 'Cost (BDT)', 'Cause/Notes'];
    const rows = filtered.map((r) => [
      r.date,
      r.count,
      r.weight.toFixed(2),
      r.species || '-',
      r.cost > 0 ? r.cost.toFixed(2) : '-',
      r.notes || '-',
    ]);
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Fish_Mortality_Records', headers, rows);
      onNotify('File ready. Open it and print to PDF (Ctrl+P).');
    } else {
      exportRowsAsExcel('Fish_Mortality_Records', headers, rows);
      onNotify('Excel file downloaded successfully.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Dead Fish (Count)"
          value={totals.totalDeadCount}
          tone="negative"
        />
        <StatCard
          label="Total Dead Fish (Weight)"
          value={`${totals.totalDeadWeight.toFixed(2)} kg`}
          tone="warning"
        />
        <StatCard
          label="Mortality Rate"
          value={`${totals.mortalityRate.toFixed(2)}%`}
          subtext={`Based on ${totals.totalFishPieces.toFixed(0)} initial pieces`}
        />
      </div>

      <SectionPanel title="Record Fish Mortality">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>Date of Entry</label>
              <input type="date" required className={fieldInputClass} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Number of Dead Fish</label>
              <input
                type="number"
                step="1"
                required
                className={fieldInputClass}
                value={count}
                onChange={(e) => setCount(e.target.value)}
                placeholder="e.g., 10"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Total Weight of Dead Fish (kg)</label>
              <input
                type="number"
                step="0.01"
                required
                className={fieldInputClass}
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="e.g., 5.5"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Species (Optional)</label>
              <input
                type="text"
                className={fieldInputClass}
                value={species}
                onChange={(e) => setSpecies(e.target.value)}
                placeholder="e.g., Tilapia, Catfish"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Cost - BDT (Optional)</label>
              <input
                type="number"
                step="0.01"
                className={fieldInputClass}
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder="Treatment, disposal, or loss recovery"
              />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>Cause / Notes</label>
            <textarea
              rows={2}
              className={fieldInputClass}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Cause of death, observations, actions taken..."
            />
          </div>
          <button type="submit" className={primaryBtnClass}>Record Mortality</button>
        </form>
      </SectionPanel>

      <SectionPanel title="Mortality Records">
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search mortality records..."
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5">Date</th>
                <th className="px-3 py-2.5 text-right">Dead Count</th>
                <th className="px-3 py-2.5 text-right">Weight (kg)</th>
                <th className="px-3 py-2.5">Species</th>
                <th className="px-3 py-2.5 text-right">Cost (BDT)</th>
                <th className="px-3 py-2.5">Cause / Notes</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    No mortality records yet.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{item.date}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-red-700 tabular-nums">
                      {item.count}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-amber-700 tabular-nums">
                      {item.weight.toFixed(2)} kg
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{item.species || '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {item.cost > 0 ? formatBDT(item.cost) : '-'}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 max-w-[240px] truncate">{item.notes || '-'}</td>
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
        title="Edit Mortality Record"
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          onUpdate({
            ...editing,
            date: vals.date,
            count: parseInt(vals.count, 10) || 0,
            weight: parseFloat(vals.weight) || 0,
            species: vals.species.trim(),
            cost: parseFloat(vals.cost) || 0,
            notes: vals.notes.trim(),
          });
          setEditing(null);
          onNotify('Mortality updated successfully.');
        }}
      />
    </div>
  );
}
