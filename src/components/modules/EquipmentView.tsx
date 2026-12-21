import { useMemo, useState } from 'react';
import type { EquipmentAction, EquipmentRecord, EquipmentType } from '../../types/farm';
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

interface EquipmentViewProps {
  records: EquipmentRecord[];
  onAdd: (record: EquipmentRecord) => void;
  onUpdate: (record: EquipmentRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function EquipmentView({ records, onAdd, onUpdate, onDelete, onNotify }: EquipmentViewProps) {
  const [date, setDate] = useState(getTodayISO());
  const [name, setName] = useState('');
  const [type, setType] = useState<EquipmentType>('Aerator');
  const [action, setAction] = useState<EquipmentAction>('Purchase');
  const [cost, setCost] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<EquipmentRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter((r) => {
        if (!q) return true;
        return [r.date, r.name, r.type, r.action, r.location, r.notes]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [records, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: Date.now(),
      date,
      name: name.trim(),
      type,
      action,
      cost: cost === '' ? null : parseFloat(cost),
      location: location.trim(),
      notes: notes.trim(),
    });
    setDate(getTodayISO());
    setName('');
    setType('Aerator');
    setAction('Purchase');
    setCost('');
    setLocation('');
    setNotes('');
    onNotify('Equipment record added successfully.');
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: 'Date', name: 'date', type: 'date', value: editing.date },
        { label: 'Equipment Name', name: 'name', type: 'text', value: editing.name },
        {
          label: 'Type',
          name: 'type',
          type: 'select',
          value: editing.type,
          options: ['Aerator', 'Pump', 'Filter', 'Feeder', 'Net', 'Other'],
        },
        {
          label: 'Action',
          name: 'action',
          type: 'select',
          value: editing.action,
          options: ['Purchase', 'Maintenance', 'Repair', 'Replacement'],
        },
        { label: 'Cost (BDT)', name: 'cost', type: 'number', value: editing.cost ?? '' },
        { label: 'Location / Pond', name: 'location', type: 'text', value: editing.location },
        { label: 'Notes', name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify('No equipment records to export.', 'danger');
      return;
    }
    const headers = ['Date', 'Equipment', 'Type', 'Action', 'Cost (BDT)', 'Location', 'Notes'];
    const rows = filtered.map((r) => [
      r.date,
      r.name,
      r.type,
      r.action,
      r.cost !== null ? r.cost.toFixed(2) : '-',
      r.location || '-',
      r.notes || '-',
    ]);
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Equipment_Records', headers, rows);
      onNotify('File ready. Open it and print to PDF (Ctrl+P).');
    } else {
      exportRowsAsExcel('Equipment_Records', headers, rows);
      onNotify('Excel file downloaded successfully.');
    }
  };

  return (
    <div className="space-y-6">
      <SectionPanel title="Add Equipment / Maintenance">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>Date</label>
              <input type="date" required className={fieldInputClass} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Equipment Name</label>
              <input type="text" required className={fieldInputClass} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Type</label>
              <select className={fieldInputClass} value={type} onChange={(e) => setType(e.target.value as EquipmentType)}>
                <option value="Aerator">Aerator</option>
                <option value="Pump">Pump</option>
                <option value="Filter">Filter</option>
                <option value="Feeder">Feeder</option>
                <option value="Net">Net</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>Action</label>
              <select className={fieldInputClass} value={action} onChange={(e) => setAction(e.target.value as EquipmentAction)}>
                <option value="Purchase">Purchase</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Repair">Repair</option>
                <option value="Replacement">Replacement</option>
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>Cost (BDT)</label>
              <input type="number" step="0.01" className={fieldInputClass} value={cost} onChange={(e) => setCost(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Location / Pond</label>
              <input type="text" className={fieldInputClass} value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>Notes</label>
            <textarea
              rows={2}
              className={fieldInputClass}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Details, warranty, supplier info..."
            />
          </div>
          <button type="submit" className={primaryBtnClass}>Save Equipment Record</button>
        </form>
      </SectionPanel>

      <SectionPanel title="Equipment Records">
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search equipment..."
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5 whitespace-nowrap">Date</th>
                <th className="px-3 py-2.5">Equipment</th>
                <th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5">Action</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Cost</th>
                <th className="px-3 py-2.5">Location</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    No equipment records yet.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{item.date}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{item.name}</td>
                    <td className="px-3 py-2.5 text-slate-600">{item.type}</td>
                    <td className="px-3 py-2.5 text-slate-600">{item.action}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {item.cost !== null ? formatBDT(item.cost) : '-'}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{item.location || '-'}</td>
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
        title="Edit Equipment Record"
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          onUpdate({
            ...editing,
            date: vals.date,
            name: vals.name.trim(),
            type: vals.type as EquipmentType,
            action: vals.action as EquipmentAction,
            cost: vals.cost === '' ? null : parseFloat(vals.cost),
            location: vals.location.trim(),
            notes: vals.notes.trim(),
          });
          setEditing(null);
          onNotify('Equipment updated successfully.');
        }}
      />
    </div>
  );
}
