import { useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import type { PondRecord, PondStatus } from '../../types/farm';
import { exportRowsAsExcel, exportRowsAsPrintableHTML } from '../../utils/export';
import { EditRecordModal, type EditFieldConfig } from '../ui/EditRecordModal';
import {
  fieldInputClass,
  fieldLabelClass,
  primaryBtnClass,
  secondaryBtnClass,
  SectionPanel,
  smallDeleteBtnClass,
  smallEditBtnClass,
  StatusText,
} from '../ui/FormPrimitives';

interface PondsViewProps {
  records: PondRecord[];
  onSavePond: (pond: PondRecord) => void;
  onUpdate: (pond: PondRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function PondsView({ records, onSavePond, onUpdate, onDelete, onNotify }: PondsViewProps) {
  const [name, setName] = useState('');
  const [size, setSize] = useState('');
  const [depth, setDepth] = useState('');
  const [species, setSpecies] = useState('');
  const [count, setCount] = useState('');
  const [status, setStatus] = useState<PondStatus>('Active');
  const [notes, setNotes] = useState('');
  const [editing, setEditing] = useState<PondRecord | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const existing = records.find((p) => p.name.toLowerCase() === trimmedName.toLowerCase());

    onSavePond({
      id: existing ? existing.id : Date.now(),
      name: trimmedName,
      size: size === '' ? null : parseFloat(size),
      depth: depth === '' ? null : parseFloat(depth),
      species: species.trim(),
      count: count === '' ? null : parseInt(count, 10),
      status,
      notes: notes.trim(),
    });

    setName('');
    setSize('');
    setDepth('');
    setSpecies('');
    setCount('');
    setStatus('Active');
    setNotes('');
    onNotify(existing ? 'Pond updated successfully.' : 'Pond added successfully.');
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: 'Pond Name', name: 'name', type: 'text', value: editing.name },
        { label: 'Size (m²)', name: 'size', type: 'number', value: editing.size ?? '' },
        { label: 'Depth (m)', name: 'depth', type: 'number', value: editing.depth ?? '', step: '0.1' },
        { label: 'Species', name: 'species', type: 'text', value: editing.species },
        { label: 'Fish Count', name: 'count', type: 'number', value: editing.count ?? '', step: '1' },
        {
          label: 'Status',
          name: 'status',
          type: 'select',
          value: editing.status,
          options: ['Active', 'Maintenance', 'Empty'],
        },
        { label: 'Notes', name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify('No ponds data to export.', 'danger');
      return;
    }
    const headers = ['Pond Name', 'Size (m²)', 'Depth (m)', 'Species', 'Fish Count', 'Status', 'Notes'];
    const rows = records.map((p) => [
      p.name,
      p.size ?? '-',
      p.depth ?? '-',
      p.species || '-',
      p.count ?? '-',
      p.status,
      p.notes || '-',
    ]);
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Ponds_Overview', headers, rows);
      onNotify('File ready. Open it and print to PDF (Ctrl+P).');
    } else {
      exportRowsAsExcel('Ponds_Overview', headers, rows);
      onNotify('Excel file downloaded successfully.');
    }
  };

  return (
    <div className="space-y-6">
      <SectionPanel
        title="Add / Update Pond"
        description="Entering an existing pond name updates its specs automatically."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>Pond Name / ID</label>
              <input type="text" required className={fieldInputClass} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Size (m²)</label>
              <input type="number" step="0.1" className={fieldInputClass} value={size} onChange={(e) => setSize(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Depth (m)</label>
              <input type="number" step="0.1" className={fieldInputClass} value={depth} onChange={(e) => setDepth(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Current Species</label>
              <input type="text" className={fieldInputClass} value={species} onChange={(e) => setSpecies(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Fish Count</label>
              <input type="number" step="1" className={fieldInputClass} value={count} onChange={(e) => setCount(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Status</label>
              <select className={fieldInputClass} value={status} onChange={(e) => setStatus(e.target.value as PondStatus)}>
                <option value="Active">Active</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Empty">Empty</option>
              </select>
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>Notes</label>
            <textarea
              rows={2}
              className={fieldInputClass}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Equipment, location, any issues..."
            />
          </div>
          <button type="submit" className={primaryBtnClass}>Save Pond</button>
        </form>
      </SectionPanel>

      <SectionPanel
        title="Pond Overview"
        actions={
          <>
            <button type="button" onClick={() => handleExport('pdf')} className={secondaryBtnClass}>
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </button>
            <button type="button" onClick={() => handleExport('excel')} className={secondaryBtnClass}>
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Download Excel
            </button>
          </>
        }
      >
        {records.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            No ponds added yet. Add your first pond above.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {records.map((pond) => (
              <div
                key={pond.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/50 p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-base font-semibold text-slate-900">{pond.name}</h4>
                    <StatusText status={pond.status} />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:grid-cols-4">
                    <div>
                      <span className="text-slate-500">Size</span>
                      <p className="font-mono font-semibold text-slate-900 tabular-nums">
                        {pond.size !== null ? `${pond.size} m²` : '-'}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Depth</span>
                      <p className="font-mono font-semibold text-slate-900 tabular-nums">
                        {pond.depth !== null ? `${pond.depth} m` : '-'}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Species</span>
                      <p className="font-medium text-slate-900">{pond.species || '-'}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Fish Count</span>
                      <p className="font-mono font-semibold text-slate-900 tabular-nums">
                        {pond.count !== null ? pond.count : '-'}
                      </p>
                    </div>
                  </div>
                  {pond.notes && (
                    <p className="mt-3 border-t border-slate-200 pt-2.5 text-xs text-slate-600">
                      {pond.notes}
                    </p>
                  )}
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <button type="button" onClick={() => setEditing(pond)} className={smallEditBtnClass}>
                    Edit
                  </button>
                  <button type="button" onClick={() => onDelete(pond.id)} className={smallDeleteBtnClass}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionPanel>

      <EditRecordModal
        open={editing !== null}
        title="Edit Pond"
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          onUpdate({
            ...editing,
            name: vals.name.trim(),
            size: vals.size === '' ? null : parseFloat(vals.size),
            depth: vals.depth === '' ? null : parseFloat(vals.depth),
            species: vals.species.trim(),
            count: vals.count === '' ? null : parseInt(vals.count, 10),
            status: vals.status as PondStatus,
            notes: vals.notes.trim(),
          });
          setEditing(null);
          onNotify('Pond updated successfully.');
        }}
      />
    </div>
  );
}
