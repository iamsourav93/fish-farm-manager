import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { LeaseRecord, PaymentStatus } from '../../types/farm';
import { formatBDT } from '../../utils/calculations';
import { exportRowsAsExcel, exportRowsAsPrintableHTML } from '../../utils/export';
import { getTodayISO } from '../../utils/storage';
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
  TableToolbar,
} from '../ui/FormPrimitives';

interface LeaseViewProps {
  records: LeaseRecord[];
  onAdd: (record: LeaseRecord) => void;
  onUpdate: (record: LeaseRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function LeaseView({ records, onAdd, onUpdate, onDelete, onNotify }: LeaseViewProps) {
  const [pondName, setPondName] = useState('');
  const [pondArea, setPondArea] = useState('');
  const [contractPeriod, setContractPeriod] = useState('');
  const [cost, setCost] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Paid');
  const [startDate, setStartDate] = useState(getTodayISO());
  const [endDate, setEndDate] = useState(getTodayISO());
  const [leasors, setLeasors] = useState<string[]>(['']);
  const [leasees, setLeasees] = useState<string[]>(['']);
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<LeaseRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .filter((r) => {
        if (!q) return true;
        return [
          r.startDate,
          r.endDate,
          r.pondName,
          r.pondArea,
          r.contractPeriod,
          r.paymentStatus,
          r.leasorNames.join(' '),
          r.leaseeNames.join(' '),
          r.notes,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [records, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validLeasors = leasors.map((s) => s.trim()).filter(Boolean);
    const validLeasees = leasees.map((s) => s.trim()).filter(Boolean);

    if (validLeasors.length === 0) {
      onNotify('Please add at least one Leasor name.', 'danger');
      return;
    }
    if (validLeasees.length === 0) {
      onNotify('Please add at least one Leasee name.', 'danger');
      return;
    }

    onAdd({
      id: Date.now(),
      startDate,
      endDate,
      pondName: pondName.trim(),
      pondArea: pondArea.trim(),
      contractPeriod: contractPeriod.trim(),
      cost: parseFloat(cost) || 0,
      paymentStatus,
      leasorNames: validLeasors,
      leaseeNames: validLeasees,
      notes: notes.trim(),
    });

    setPondName('');
    setPondArea('');
    setContractPeriod('');
    setCost('');
    setPaymentStatus('Paid');
    setStartDate(getTodayISO());
    setEndDate(getTodayISO());
    setLeasors(['']);
    setLeasees(['']);
    setNotes('');
    onNotify('Lease record added successfully.');
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: 'Start Date', name: 'startDate', type: 'date', value: editing.startDate },
        { label: 'End Date', name: 'endDate', type: 'date', value: editing.endDate },
        { label: 'Leasing Pond Name', name: 'pondName', type: 'text', value: editing.pondName },
        { label: 'Leasing Pond Area', name: 'pondArea', type: 'text', value: editing.pondArea },
        { label: 'Lease Contract Period', name: 'contractPeriod', type: 'text', value: editing.contractPeriod },
        { label: 'Leasing Cost (BDT)', name: 'cost', type: 'number', value: editing.cost },
        {
          label: 'Payment Status',
          name: 'paymentStatus',
          type: 'select',
          value: editing.paymentStatus,
          options: ['Paid', 'Pending', 'Partial'],
        },
        {
          label: 'Leasor Names (comma-separated)',
          name: 'leasorNamesText',
          type: 'text',
          value: editing.leasorNames.join(', '),
        },
        {
          label: 'Leasee Names (comma-separated)',
          name: 'leaseeNamesText',
          type: 'text',
          value: editing.leaseeNames.join(', '),
        },
        { label: 'Notes', name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (type: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify('No lease records to export.', 'danger');
      return;
    }
    const headers = [
      'Start Date',
      'End Date',
      'Pond Name',
      'Pond Area',
      'Contract Period',
      'Leasing Cost',
      'Payment Status',
      'Leasors',
      'Leasees',
      'Notes',
    ];
    const rows = filtered.map((r) => [
      r.startDate,
      r.endDate || '-',
      r.pondName,
      r.pondArea,
      r.contractPeriod,
      r.cost.toFixed(2),
      r.paymentStatus,
      r.leasorNames.join(', '),
      r.leaseeNames.join(', '),
      r.notes || '-',
    ]);
    if (type === 'pdf') {
      exportRowsAsPrintableHTML('Lease_Records', headers, rows);
      onNotify('File ready. Open it and print to PDF (Ctrl+P).');
    } else {
      exportRowsAsExcel('Lease_Records', headers, rows);
      onNotify('Excel file downloaded successfully.');
    }
  };

  return (
    <div className="space-y-6">
      <SectionPanel title="Add Lease Information">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>Leasing Pond Name</label>
              <input
                type="text"
                required
                className={fieldInputClass}
                value={pondName}
                onChange={(e) => setPondName(e.target.value)}
                placeholder="e.g., Pond A, North Pond"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Leasing Pond Area</label>
              <input
                type="text"
                required
                className={fieldInputClass}
                value={pondArea}
                onChange={(e) => setPondArea(e.target.value)}
                placeholder="e.g., 5 Bigha, 2 Acres"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Lease Contract Period</label>
              <input
                type="text"
                required
                className={fieldInputClass}
                value={contractPeriod}
                onChange={(e) => setContractPeriod(e.target.value)}
                placeholder="e.g., 1 Year, 6 Months"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Leasing Cost (BDT)</label>
              <input
                type="number"
                step="0.01"
                required
                className={fieldInputClass}
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder="Total lease amount"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Payment Status</label>
              <select
                className={fieldInputClass}
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Partial">Partial</option>
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>Start Date</label>
              <input
                type="date"
                required
                className={fieldInputClass}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>End Date</label>
              <input
                type="date"
                required
                className={fieldInputClass}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-5 md:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">
                  Leasor Names (Property Owners)
                </span>
                <button
                  type="button"
                  onClick={() => setLeasors((prev) => [...prev, ''])}
                  className={secondaryBtnClass}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Leasor
                </button>
              </div>
              <div className="space-y-2">
                {leasors.map((name, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      className={fieldInputClass}
                      value={name}
                      placeholder={`Leasor ${idx + 1} name`}
                      onChange={(e) =>
                        setLeasors((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                      }
                    />
                    {leasors.length > 1 && (
                      <button
                        type="button"
                        aria-label="Remove leasor"
                        onClick={() => setLeasors((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">
                  Leasee Names (Tenants / Renters)
                </span>
                <button
                  type="button"
                  onClick={() => setLeasees((prev) => [...prev, ''])}
                  className={secondaryBtnClass}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Leasee
                </button>
              </div>
              <div className="space-y-2">
                {leasees.map((name, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      className={fieldInputClass}
                      value={name}
                      placeholder={`Leasee ${idx + 1} name`}
                      onChange={(e) =>
                        setLeasees((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                      }
                    />
                    {leasees.length > 1 && (
                      <button
                        type="button"
                        aria-label="Remove leasee"
                        onClick={() => setLeasees((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className={fieldLabelClass}>Notes</label>
            <textarea
              rows={2}
              className={fieldInputClass}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional terms, conditions, or remarks..."
            />
          </div>

          <button type="submit" className={primaryBtnClass}>
            Add Lease Record
          </button>
        </form>
      </SectionPanel>

      <SectionPanel title="Lease Records">
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search lease records..."
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5 whitespace-nowrap">Start Date</th>
                <th className="px-3 py-2.5 whitespace-nowrap">End Date</th>
                <th className="px-3 py-2.5">Pond</th>
                <th className="px-3 py-2.5">Area</th>
                <th className="px-3 py-2.5">Period</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Cost</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Leasors</th>
                <th className="px-3 py-2.5">Leasees</th>
                <th className="px-3 py-2.5">Notes</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-10 text-center text-sm text-slate-500">
                    No lease records found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">
                      {item.startDate}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">
                      {item.endDate || '-'}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{item.pondName}</td>
                    <td className="px-3 py-2.5 text-slate-600">{item.pondArea}</td>
                    <td className="px-3 py-2.5 text-slate-600">{item.contractPeriod}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-medium tabular-nums whitespace-nowrap">
                      {formatBDT(item.cost)}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <StatusText status={item.paymentStatus} />
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{item.leasorNames.join(', ') || '-'}</td>
                    <td className="px-3 py-2.5 text-slate-600">{item.leaseeNames.join(', ') || '-'}</td>
                    <td className="px-3 py-2.5 text-slate-500 max-w-[180px] truncate">{item.notes || '-'}</td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditing(item)}
                          className={smallEditBtnClass}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item.id)}
                          className={smallDeleteBtnClass}
                        >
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
        title="Edit Lease Record"
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          onUpdate({
            ...editing,
            startDate: vals.startDate,
            endDate: vals.endDate,
            pondName: vals.pondName.trim(),
            pondArea: vals.pondArea.trim(),
            contractPeriod: vals.contractPeriod.trim(),
            cost: parseFloat(vals.cost) || 0,
            paymentStatus: vals.paymentStatus as PaymentStatus,
            leasorNames: vals.leasorNamesText
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
            leaseeNames: vals.leaseeNamesText
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
            notes: vals.notes.trim(),
          });
          setEditing(null);
          onNotify('Lease updated successfully.');
        }}
      />
    </div>
  );
}
