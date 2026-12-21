import { useMemo, useState } from 'react';
import type { HealthRecord, HealthRecordType } from '../../types/farm';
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
  StatusText,
  TableToolbar,
} from '../ui/FormPrimitives';

interface HealthViewProps {
  records: HealthRecord[];
  pondNames?: string[];
  onAdd: (record: HealthRecord) => void;
  onUpdate: (record: HealthRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function HealthView({
  records,
  pondNames = [],
  onAdd,
  onUpdate,
  onDelete,
  onNotify,
}: HealthViewProps) {
  const { t, tStatus } = useLanguage();
  const uniquePonds = useMemo(() => {
    const set = new Set<string>(pondNames.map((p) => p.trim()).filter(Boolean));
    records.forEach((r) => {
      if (r.pond?.trim()) set.add(r.pond.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [pondNames, records]);
  const [date, setDate] = useState(getTodayISO());
  const [pond, setPond] = useState('');
  const [type, setType] = useState<HealthRecordType>('Routine Check');
  const [count, setCount] = useState('');
  const [treatment, setTreatment] = useState('');
  const [cost, setCost] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<HealthRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter((r) => {
        if (!q) return true;
        return [r.date, r.pond, r.type, r.treatment, r.notes].join(' ').toLowerCase().includes(q);
      });
  }, [records, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: Date.now(),
      date,
      pond: pond.trim(),
      type,
      count: count === '' ? null : parseInt(count, 10),
      treatment: treatment.trim(),
      cost: cost === '' ? null : parseFloat(cost),
      notes: notes.trim(),
    });
    setDate(getTodayISO());
    setPond('');
    setType('Routine Check');
    setCount('');
    setTreatment('');
    setCost('');
    setNotes('');
    onNotify(t.toasts.healthAdded);
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: t.common.date, name: 'date', type: 'date', value: editing.date },
        { label: t.common.pondTank, name: 'pond', type: 'text', value: editing.pond },
        {
          label: t.health.type,
          name: 'type',
          type: 'select',
          value: editing.type,
          options: ['Routine Check', 'Disease', 'Mortality', 'Treatment'],
        },
        { label: t.health.affectedCount, name: 'count', type: 'number', value: editing.count ?? '', step: '1' },
        { label: t.health.treatment, name: 'treatment', type: 'text', value: editing.treatment },
        { label: t.common.costBdt, name: 'cost', type: 'number', value: editing.cost ?? '' },
        { label: t.health.symptomsNotes, name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const headers = ['Date', 'Pond', 'Type', 'Affected', 'Treatment', 'Cost (BDT)', 'Notes'];
    const rows = filtered.map((r) => [
      r.date,
      r.pond,
      r.type,
      r.count ?? '-',
      r.treatment || '-',
      r.cost !== null ? r.cost.toFixed(2) : '-',
      r.notes || '-',
    ]);
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Health_Records', headers, rows);
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Health_Records', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  return (
    <div className="space-y-6">
      <SectionPanel title={t.health.addTitle}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>{t.common.date}</label>
              <input type="date" required className={fieldInputClass} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.common.pondTank}</label>
              <input
                type="text"
                list="health-pond-names"
                required
                className={fieldInputClass}
                value={pond}
                onChange={(e) => setPond(e.target.value)}
              />
              <datalist id="health-pond-names">
                {uniquePonds.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </div>
            <div>
              <label className={fieldLabelClass}>{t.health.type}</label>
              <select className={fieldInputClass} value={type} onChange={(e) => setType(e.target.value as HealthRecordType)}>
                <option value="Routine Check">{tStatus('Routine Check')}</option>
                <option value="Disease">{tStatus('Disease')}</option>
                <option value="Mortality">{tStatus('Mortality')}</option>
                <option value="Treatment">{tStatus('Treatment')}</option>
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>{t.health.affectedCount}</label>
              <input type="number" step="1" className={fieldInputClass} value={count} onChange={(e) => setCount(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.health.treatment}</label>
              <input type="text" className={fieldInputClass} value={treatment} onChange={(e) => setTreatment(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.common.costBdt}</label>
              <input type="number" step="0.01" className={fieldInputClass} value={cost} onChange={(e) => setCost(e.target.value)} />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>{t.health.symptomsNotes}</label>
            <textarea
              rows={2}
              required
              className={fieldInputClass}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.health.notesPh}
            />
          </div>
          <button type="submit" className={primaryBtnClass}>{t.health.submit}</button>
        </form>
      </SectionPanel>

      <SectionPanel title={t.health.recordsTitle}>
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder={t.health.searchPh}
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5">{t.common.date}</th>
                <th className="px-3 py-2.5">{t.common.pondTank}</th>
                <th className="px-3 py-2.5">{t.health.type}</th>
                <th className="px-3 py-2.5 text-right">{t.health.colAffected}</th>
                <th className="px-3 py-2.5">{t.health.treatment}</th>
                <th className="px-3 py-2.5 text-right">{t.health.colCost}</th>
                <th className="px-3 py-2.5 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece9]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    {t.health.empty}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#f2f6f4]">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{item.date}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{item.pond}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap"><StatusText status={item.type} /></td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{item.count ?? '-'}</td>
                    <td className="px-3 py-2.5 text-slate-600">{item.treatment || '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {item.cost !== null ? formatBDT(item.cost) : '-'}
                    </td>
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
        title={t.health.editTitle}
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          onUpdate({
            ...editing,
            date: vals.date,
            pond: vals.pond.trim(),
            type: vals.type as HealthRecordType,
            count: vals.count === '' ? null : parseInt(vals.count, 10),
            treatment: vals.treatment.trim(),
            cost: vals.cost === '' ? null : parseFloat(vals.cost),
            notes: vals.notes.trim(),
          });
          setEditing(null);
          onNotify(t.toasts.healthUpdated);
        }}
      />
    </div>
  );
}
