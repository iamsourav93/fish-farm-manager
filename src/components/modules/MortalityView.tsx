import { useMemo, useState } from 'react';
import type { FarmData, MortalityRecord } from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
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
  const { t, tStatus } = useLanguage();
  const [date, setDate] = useState(getTodayISO());
  const [pond, setPond] = useState('');
  const [count, setCount] = useState('');
  const [weight, setWeight] = useState('');
  const [species, setSpecies] = useState('');
  const [cost, setCost] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<MortalityRecord | null>(null);

  const totals = getInventoryTotals(data);

  const uniquePonds = useMemo(() => {
    const set = new Set<string>();
    data.ponds.forEach((p) => {
      if (p.name.trim()) set.add(p.name.trim());
    });
    data.mortality.forEach((m) => {
      if (m.pond?.trim()) set.add(m.pond.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [data.ponds, data.mortality]);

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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.mortality]
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter((r) => {
        if (!q) return true;
        return [r.date, r.pond ?? '', r.species, r.notes].join(' ').toLowerCase().includes(q);
      });
  }, [data.mortality, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: Date.now(),
      date,
      pond: pond.trim(),
      count: parseInt(count, 10) || 0,
      weight: parseFloat(weight) || 0,
      species: species.trim(),
      cost: parseFloat(cost) || 0,
      notes: notes.trim(),
    });
    setDate(getTodayISO());
    setPond('');
    setCount('');
    setWeight('');
    setSpecies('');
    setCost('');
    setNotes('');
    onNotify(t.toasts.mortalityAdded);
  };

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
        { label: t.mortality.deadCount, name: 'count', type: 'number', value: editing.count, step: '1' },
        { label: t.mortality.colWeight, name: 'weight', type: 'number', value: editing.weight, step: '0.01' },
        { label: t.common.species, name: 'species', type: 'text', value: editing.species },
        { label: t.common.costBdt, name: 'cost', type: 'number', value: editing.cost },
        { label: t.mortality.causeNotes, name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (data.mortality.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const headers = ['Date', 'Pond', 'Dead Fish Count', 'Weight (kg)', 'Species', 'Cost (BDT)', 'Cause/Notes'];
    const rows = filtered.map((r) => [
      r.date,
      r.pond || '-',
      r.count,
      r.weight.toFixed(2),
      r.species || '-',
      r.cost > 0 ? r.cost.toFixed(2) : '-',
      r.notes || '-',
    ]);
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Fish_Mortality_Records', headers, rows);
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Fish_Mortality_Records', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label={t.mortality.totalDeadCount} value={totals.totalDeadCount} tone="negative" />
        <StatCard
          label={t.mortality.totalDeadWeight}
          value={`${totals.totalDeadWeight.toFixed(2)} ${tStatus('kg')}`}
          tone="warning"
        />
        <StatCard
          label={t.mortality.mortalityRate}
          value={`${totals.mortalityRate.toFixed(2)}%`}
          subtext={t.mortality.mortalityRateSub(totals.totalFishPieces.toFixed(0))}
        />
      </div>

      <SectionPanel title={t.mortality.addTitle}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>{t.mortality.dateOfEntry}</label>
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
              <label className={fieldLabelClass}>{t.mortality.deadCount}</label>
              <input type="number" step="1" required className={fieldInputClass} value={count} onChange={(e) => setCount(e.target.value)} placeholder="10" />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.mortality.deadWeight}</label>
              <input type="number" step="0.01" required className={fieldInputClass} value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="5.5" />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.mortality.speciesOpt}</label>
              <input type="text" className={fieldInputClass} value={species} onChange={(e) => setSpecies(e.target.value)} placeholder={t.inventory.speciesPh} />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.mortality.costOpt}</label>
              <input type="number" step="0.01" className={fieldInputClass} value={cost} onChange={(e) => setCost(e.target.value)} placeholder={t.mortality.costPh} />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>{t.mortality.causeNotes}</label>
            <textarea rows={2} className={fieldInputClass} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t.mortality.notesPh} />
          </div>
          <button type="submit" className={primaryBtnClass}>{t.mortality.submit}</button>
        </form>
      </SectionPanel>

      <SectionPanel title={t.mortality.recordsTitle}>
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder={t.mortality.searchPh}
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5">{t.common.date}</th>
                <th className="px-3 py-2.5">{t.common.pondTank}</th>
                <th className="px-3 py-2.5 text-right">{t.mortality.colDeadCount}</th>
                <th className="px-3 py-2.5 text-right">{t.mortality.colWeight}</th>
                <th className="px-3 py-2.5">{t.common.species}</th>
                <th className="px-3 py-2.5 text-right">{t.common.costBdt}</th>
                <th className="px-3 py-2.5">{t.mortality.causeNotes}</th>
                <th className="px-3 py-2.5 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece9]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm text-slate-500">
                    {t.mortality.empty}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#f2f6f4]">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{item.date}</td>
                    <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{item.pond || '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-red-700 tabular-nums">{item.count}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-amber-700 tabular-nums">
                      {item.weight.toFixed(2)} {tStatus('kg')}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{item.species || '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {item.cost > 0 ? formatBDT(item.cost) : '-'}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 max-w-[240px] truncate">{item.notes || '-'}</td>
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
        title={t.mortality.editTitle}
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          onUpdate({
            ...editing,
            date: vals.date,
            pond: (vals.pond ?? '').trim(),
            count: parseInt(vals.count, 10) || 0,
            weight: parseFloat(vals.weight) || 0,
            species: vals.species.trim(),
            cost: parseFloat(vals.cost) || 0,
            notes: vals.notes.trim(),
          });
          setEditing(null);
          onNotify(t.toasts.mortalityUpdated);
        }}
      />
    </div>
  );
}
