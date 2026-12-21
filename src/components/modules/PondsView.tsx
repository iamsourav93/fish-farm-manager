import { useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import type { PondRecord, PondStatus } from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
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
  const { t, tStatus } = useLanguage();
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
    onNotify(existing ? t.toasts.pondUpdated : t.toasts.pondAdded);
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: t.ponds.pondName, name: 'name', type: 'text', value: editing.name },
        { label: t.ponds.size, name: 'size', type: 'number', value: editing.size ?? '' },
        { label: t.ponds.depth, name: 'depth', type: 'number', value: editing.depth ?? '', step: '0.1' },
        { label: t.common.species, name: 'species', type: 'text', value: editing.species },
        { label: t.ponds.fishCount, name: 'count', type: 'number', value: editing.count ?? '', step: '1' },
        {
          label: t.common.status,
          name: 'status',
          type: 'select',
          value: editing.status,
          options: ['Active', 'Maintenance', 'Empty'],
        },
        { label: t.common.notes, name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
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
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Ponds_Overview', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  return (
    <div className="space-y-6">
      <SectionPanel title={t.ponds.addTitle} description={t.ponds.addDesc}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>{t.ponds.pondName}</label>
              <input type="text" required className={fieldInputClass} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.ponds.size}</label>
              <input type="number" step="0.1" className={fieldInputClass} value={size} onChange={(e) => setSize(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.ponds.depth}</label>
              <input type="number" step="0.1" className={fieldInputClass} value={depth} onChange={(e) => setDepth(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.ponds.currentSpecies}</label>
              <input type="text" className={fieldInputClass} value={species} onChange={(e) => setSpecies(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.ponds.fishCount}</label>
              <input type="number" step="1" className={fieldInputClass} value={count} onChange={(e) => setCount(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.common.status}</label>
              <select className={fieldInputClass} value={status} onChange={(e) => setStatus(e.target.value as PondStatus)}>
                <option value="Active">{tStatus('Active')}</option>
                <option value="Maintenance">{tStatus('Maintenance')}</option>
                <option value="Empty">{tStatus('Empty')}</option>
              </select>
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>{t.common.notes}</label>
            <textarea
              rows={2}
              className={fieldInputClass}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.ponds.notesPh}
            />
          </div>
          <button type="submit" className={primaryBtnClass}>{t.ponds.submit}</button>
        </form>
      </SectionPanel>

      <SectionPanel
        title={t.ponds.overviewTitle}
        actions={
          <>
            <button type="button" onClick={() => handleExport('pdf')} className={secondaryBtnClass}>
              <Download className="h-3.5 w-3.5" />
              {t.common.downloadPdf}
            </button>
            <button type="button" onClick={() => handleExport('excel')} className={secondaryBtnClass}>
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {t.common.downloadExcel}
            </button>
          </>
        }
      >
        {records.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">{t.ponds.empty}</p>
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
                      <span className="text-slate-500">{t.ponds.size}</span>
                      <p className="font-mono font-semibold text-slate-900 tabular-nums">
                        {pond.size !== null ? `${pond.size} m²` : '-'}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.ponds.depth}</span>
                      <p className="font-mono font-semibold text-slate-900 tabular-nums">
                        {pond.depth !== null ? `${pond.depth} m` : '-'}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.common.species}</span>
                      <p className="font-medium text-slate-900">{pond.species || '-'}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.ponds.fishCount}</span>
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
                    {t.common.edit}
                  </button>
                  <button type="button" onClick={() => onDelete(pond.id)} className={smallDeleteBtnClass}>
                    {t.common.delete}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionPanel>

      <EditRecordModal
        open={editing !== null}
        title={t.ponds.editTitle}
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
          onNotify(t.toasts.pondUpdated);
        }}
      />
    </div>
  );
}
