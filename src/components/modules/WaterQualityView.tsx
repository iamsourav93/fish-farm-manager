import { useMemo, useState } from 'react';
import type { WaterQualityRecord } from '../../types/farm';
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

interface WaterQualityViewProps {
  records: WaterQualityRecord[];
  onAdd: (record: WaterQualityRecord) => void;
  onUpdate: (record: WaterQualityRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

const optNum = (val: string) => (val === '' ? null : parseFloat(val));

export function WaterQualityView({ records, onAdd, onUpdate, onDelete, onNotify }: WaterQualityViewProps) {
  const [date, setDate] = useState(getTodayISO());
  const [ph, setPh] = useState('');
  const [temp, setTemp] = useState('');
  const [oxygen, setOxygen] = useState('');
  const [ammonia, setAmmonia] = useState('');
  const [tds, setTds] = useState('');
  const [transparency, setTransparency] = useState('');
  const [alkalinity, setAlkalinity] = useState('');
  const [ec, setEc] = useState('');
  const [salinity, setSalinity] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<WaterQualityRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter((r) => {
        if (!q) return true;
        return [r.date, r.ph, r.temp, r.oxygen, r.ammonia, r.tds, r.notes]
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
      ph: optNum(ph),
      temp: optNum(temp),
      oxygen: optNum(oxygen),
      ammonia: optNum(ammonia),
      tds: optNum(tds),
      transparency: optNum(transparency),
      alkalinity: optNum(alkalinity),
      ec: optNum(ec),
      salinity: optNum(salinity),
      notes: notes.trim(),
    });
    setDate(getTodayISO());
    setPh('');
    setTemp('');
    setOxygen('');
    setAmmonia('');
    setTds('');
    setTransparency('');
    setAlkalinity('');
    setEc('');
    setSalinity('');
    setNotes('');
    onNotify('Water quality record added successfully.');
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: 'Date', name: 'date', type: 'date', value: editing.date },
        { label: 'pH Level', name: 'ph', type: 'number', value: editing.ph ?? '', step: '0.1' },
        { label: 'Temperature (°C)', name: 'temp', type: 'number', value: editing.temp ?? '', step: '0.1' },
        { label: 'Dissolved Oxygen (mg/L)', name: 'oxygen', type: 'number', value: editing.oxygen ?? '', step: '0.1' },
        { label: 'Ammonia (mg/L)', name: 'ammonia', type: 'number', value: editing.ammonia ?? '', step: '0.01' },
        { label: 'TDS (mg/L)', name: 'tds', type: 'number', value: editing.tds ?? '', step: '0.1' },
        { label: 'Transparency (cm)', name: 'transparency', type: 'number', value: editing.transparency ?? '', step: '0.1' },
        { label: 'Alkalinity (mg/L)', name: 'alkalinity', type: 'number', value: editing.alkalinity ?? '', step: '0.1' },
        { label: 'EC (μS/cm)', name: 'ec', type: 'number', value: editing.ec ?? '', step: '0.01' },
        { label: 'Salinity (ppt)', name: 'salinity', type: 'number', value: editing.salinity ?? '', step: '0.01' },
        { label: 'Notes', name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify('No water quality records to export.', 'danger');
      return;
    }
    const headers = ['Date', 'pH', 'Temp (°C)', 'DO (mg/L)', 'Ammonia', 'TDS', 'Transparency', 'Alkalinity', 'EC', 'Salinity', 'Notes'];
    const rows = filtered.map((r) => [
      r.date,
      r.ph ?? '-',
      r.temp ?? '-',
      r.oxygen ?? '-',
      r.ammonia ?? '-',
      r.tds ?? '-',
      r.transparency ?? '-',
      r.alkalinity ?? '-',
      r.ec ?? '-',
      r.salinity ?? '-',
      r.notes || '-',
    ]);
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Water_Quality_Records', headers, rows);
      onNotify('File ready. Open it and print to PDF (Ctrl+P).');
    } else {
      exportRowsAsExcel('Water_Quality_Records', headers, rows);
      onNotify('Excel file downloaded successfully.');
    }
  };

  return (
    <div className="space-y-6">
      <SectionPanel title="Record Water Quality">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className={fieldLabelClass}>Date</label>
              <input type="date" required className={fieldInputClass} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>pH Level</label>
              <input type="number" step="0.1" className={fieldInputClass} value={ph} onChange={(e) => setPh(e.target.value)} placeholder="6.5 - 8.5" />
            </div>
            <div>
              <label className={fieldLabelClass}>Temperature (°C)</label>
              <input type="number" step="0.1" className={fieldInputClass} value={temp} onChange={(e) => setTemp(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Dissolved Oxygen (mg/L)</label>
              <input type="number" step="0.1" className={fieldInputClass} value={oxygen} onChange={(e) => setOxygen(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Ammonia (mg/L)</label>
              <input type="number" step="0.01" className={fieldInputClass} value={ammonia} onChange={(e) => setAmmonia(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>TDS (mg/L)</label>
              <input type="number" step="0.1" className={fieldInputClass} value={tds} onChange={(e) => setTds(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Transparency (cm)</label>
              <input type="number" step="0.1" className={fieldInputClass} value={transparency} onChange={(e) => setTransparency(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Alkalinity (mg/L)</label>
              <input type="number" step="0.1" className={fieldInputClass} value={alkalinity} onChange={(e) => setAlkalinity(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>EC (μS/cm)</label>
              <input type="number" step="0.01" className={fieldInputClass} value={ec} onChange={(e) => setEc(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Salinity (ppt)</label>
              <input type="number" step="0.01" className={fieldInputClass} value={salinity} onChange={(e) => setSalinity(e.target.value)} />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>Notes</label>
            <textarea
              rows={2}
              className={fieldInputClass}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Water clarity, smell, any treatments applied..."
            />
          </div>
          <button type="submit" className={primaryBtnClass}>Record Water Quality</button>
        </form>
      </SectionPanel>

      <SectionPanel title="Water Quality Records">
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search water records..."
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5 whitespace-nowrap">Date</th>
                <th className="px-3 py-2.5 text-right">pH</th>
                <th className="px-3 py-2.5 text-right">Temp (°C)</th>
                <th className="px-3 py-2.5 text-right">DO (mg/L)</th>
                <th className="px-3 py-2.5 text-right">Ammonia</th>
                <th className="px-3 py-2.5 text-right">TDS</th>
                <th className="px-3 py-2.5 text-right">Transp.</th>
                <th className="px-3 py-2.5 text-right">Alkalinity</th>
                <th className="px-3 py-2.5 text-right">EC</th>
                <th className="px-3 py-2.5 text-right">Salinity</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-10 text-center text-sm text-slate-500">
                    No water quality records yet.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{item.date}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{item.ph ?? '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{item.temp ?? '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{item.oxygen ?? '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{item.ammonia ?? '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{item.tds ?? '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{item.transparency ?? '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{item.alkalinity ?? '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{item.ec ?? '-'}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{item.salinity ?? '-'}</td>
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
        title="Edit Water Quality"
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          onUpdate({
            ...editing,
            date: vals.date,
            ph: optNum(vals.ph),
            temp: optNum(vals.temp),
            oxygen: optNum(vals.oxygen),
            ammonia: optNum(vals.ammonia),
            tds: optNum(vals.tds),
            transparency: optNum(vals.transparency),
            alkalinity: optNum(vals.alkalinity),
            ec: optNum(vals.ec),
            salinity: optNum(vals.salinity),
            notes: vals.notes.trim(),
          });
          setEditing(null);
          onNotify('Water Quality updated successfully.');
        }}
      />
    </div>
  );
}
