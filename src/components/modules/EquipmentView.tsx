import { useMemo, useState } from 'react';
import type { EquipmentAction, EquipmentRecord, EquipmentType } from '../../types/farm';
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

interface EquipmentViewProps {
  records: EquipmentRecord[];
  onAdd: (record: EquipmentRecord) => void;
  onUpdate: (record: EquipmentRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function EquipmentView({ records, onAdd, onUpdate, onDelete, onNotify }: EquipmentViewProps) {
  const { t, tStatus } = useLanguage();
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
        return [r.date, r.name, r.type, r.action, r.location, r.notes].join(' ').toLowerCase().includes(q);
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
    onNotify(t.toasts.equipmentAdded);
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: t.common.date, name: 'date', type: 'date', value: editing.date },
        { label: t.equipment.name, name: 'name', type: 'text', value: editing.name },
        {
          label: t.equipment.type,
          name: 'type',
          type: 'select',
          value: editing.type,
          options: ['Aerator', 'Pump', 'Filter', 'Feeder', 'Net', 'Other'],
        },
        {
          label: t.equipment.action,
          name: 'action',
          type: 'select',
          value: editing.action,
          options: ['Purchase', 'Maintenance', 'Repair', 'Replacement'],
        },
        { label: t.common.costBdt, name: 'cost', type: 'number', value: editing.cost ?? '' },
        { label: t.equipment.location, name: 'location', type: 'text', value: editing.location },
        { label: t.common.notes, name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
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
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Equipment_Records', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  return (
    <div className="space-y-6">
      <SectionPanel title={t.equipment.addTitle}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>{t.common.date}</label>
              <input type="date" required className={fieldInputClass} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.equipment.name}</label>
              <input type="text" required className={fieldInputClass} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.equipment.type}</label>
              <select className={fieldInputClass} value={type} onChange={(e) => setType(e.target.value as EquipmentType)}>
                <option value="Aerator">{tStatus('Aerator')}</option>
                <option value="Pump">{tStatus('Pump')}</option>
                <option value="Filter">{tStatus('Filter')}</option>
                <option value="Feeder">{tStatus('Feeder')}</option>
                <option value="Net">{tStatus('Net')}</option>
                <option value="Other">{tStatus('Other')}</option>
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>{t.equipment.action}</label>
              <select className={fieldInputClass} value={action} onChange={(e) => setAction(e.target.value as EquipmentAction)}>
                <option value="Purchase">{tStatus('Purchase')}</option>
                <option value="Maintenance">{tStatus('Maintenance')}</option>
                <option value="Repair">{tStatus('Repair')}</option>
                <option value="Replacement">{tStatus('Replacement')}</option>
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>{t.common.costBdt}</label>
              <input type="number" step="0.01" className={fieldInputClass} value={cost} onChange={(e) => setCost(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.equipment.location}</label>
              <input type="text" className={fieldInputClass} value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>{t.common.notes}</label>
            <textarea rows={2} className={fieldInputClass} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t.equipment.notesPh} />
          </div>
          <button type="submit" className={primaryBtnClass}>{t.equipment.submit}</button>
        </form>
      </SectionPanel>

      <SectionPanel title={t.equipment.recordsTitle}>
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder={t.equipment.searchPh}
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5 whitespace-nowrap">{t.common.date}</th>
                <th className="px-3 py-2.5">{t.equipment.colEquipment}</th>
                <th className="px-3 py-2.5">{t.equipment.type}</th>
                <th className="px-3 py-2.5">{t.equipment.action}</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.equipment.colCost}</th>
                <th className="px-3 py-2.5">{t.equipment.location}</th>
                <th className="px-3 py-2.5 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece9]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    {t.equipment.empty}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#f2f6f4]">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{item.date}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{item.name}</td>
                    <td className="px-3 py-2.5 text-slate-600">{tStatus(item.type)}</td>
                    <td className="px-3 py-2.5 text-slate-600">{tStatus(item.action)}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {item.cost !== null ? formatBDT(item.cost) : '-'}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{item.location || '-'}</td>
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
        title={t.equipment.editTitle}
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
          onNotify(t.toasts.equipmentUpdated);
        }}
      />
    </div>
  );
}
