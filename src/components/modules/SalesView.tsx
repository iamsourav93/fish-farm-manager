import { useMemo, useState } from 'react';
import type { PaymentStatus, SaleRecord, SaleUnit } from '../../types/farm';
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

interface SalesViewProps {
  records: SaleRecord[];
  onAdd: (record: SaleRecord) => void;
  onUpdate: (record: SaleRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function SalesView({ records, onAdd, onUpdate, onDelete, onNotify }: SalesViewProps) {
  const [date, setDate] = useState(getTodayISO());
  const [customer, setCustomer] = useState('');
  const [contact, setContact] = useState('');
  const [species, setSpecies] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<SaleUnit>('kg');
  const [price, setPrice] = useState('');
  const [total, setTotal] = useState('');
  const [payment, setPayment] = useState<PaymentStatus>('Paid');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<SaleRecord | null>(null);

  const syncTotal = (nextQty: string, nextPrice: string) => {
    const q = parseFloat(nextQty);
    const p = parseFloat(nextPrice);
    if (Number.isFinite(q) && Number.isFinite(p)) {
      setTotal((q * p).toFixed(2));
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter((r) => {
        if (!q) return true;
        return [r.date, r.customer, r.contact, r.species, r.payment, r.notes]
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
      customer: customer.trim(),
      contact: contact.trim(),
      species: species.trim(),
      quantity: parseFloat(quantity) || 0,
      unit,
      price: parseFloat(price) || 0,
      total: parseFloat(total) || 0,
      payment,
      notes: notes.trim(),
    });
    setDate(getTodayISO());
    setCustomer('');
    setContact('');
    setSpecies('');
    setQuantity('');
    setUnit('kg');
    setPrice('');
    setTotal('');
    setPayment('Paid');
    setNotes('');
    onNotify('Sale recorded successfully.');
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: 'Date', name: 'date', type: 'date', value: editing.date },
        { label: 'Customer Name', name: 'customer', type: 'text', value: editing.customer },
        { label: 'Customer Contact', name: 'contact', type: 'text', value: editing.contact },
        { label: 'Species', name: 'species', type: 'text', value: editing.species },
        { label: 'Quantity', name: 'quantity', type: 'number', value: editing.quantity, step: '0.1' },
        {
          label: 'Unit',
          name: 'unit',
          type: 'select',
          value: editing.unit,
          options: ['kg', 'count'],
        },
        { label: 'Price per Unit (BDT)', name: 'price', type: 'number', value: editing.price },
        { label: 'Total Amount (BDT)', name: 'total', type: 'number', value: editing.total },
        {
          label: 'Payment Status',
          name: 'payment',
          type: 'select',
          value: editing.payment,
          options: ['Paid', 'Pending', 'Partial'],
        },
        { label: 'Notes', name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify('No sales records to export.', 'danger');
      return;
    }
    const headers = ['Date', 'Customer', 'Contact', 'Species', 'Quantity', 'Total (BDT)', 'Payment', 'Notes'];
    const rows = filtered.map((r) => [
      r.date,
      r.customer,
      r.contact || '-',
      r.species,
      `${r.quantity} ${r.unit}`,
      r.total.toFixed(2),
      r.payment,
      r.notes || '-',
    ]);
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Sales_Records', headers, rows);
      onNotify('File ready. Open it and print to PDF (Ctrl+P).');
    } else {
      exportRowsAsExcel('Sales_Records', headers, rows);
      onNotify('Excel file downloaded successfully.');
    }
  };

  return (
    <div className="space-y-6">
      <SectionPanel title="Record Sale">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={fieldLabelClass}>Date</label>
              <input type="date" required className={fieldInputClass} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Customer Name</label>
              <input type="text" required className={fieldInputClass} value={customer} onChange={(e) => setCustomer(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Customer Contact</label>
              <input type="text" className={fieldInputClass} value={contact} onChange={(e) => setContact(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Species</label>
              <input type="text" required className={fieldInputClass} value={species} onChange={(e) => setSpecies(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelClass}>Quantity</label>
              <input
                type="number"
                step="0.1"
                required
                className={fieldInputClass}
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  syncTotal(e.target.value, price);
                }}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Unit</label>
              <select className={fieldInputClass} value={unit} onChange={(e) => setUnit(e.target.value as SaleUnit)}>
                <option value="kg">Kilograms</option>
                <option value="count">Count (pieces)</option>
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>Price per Unit (BDT)</label>
              <input
                type="number"
                step="0.01"
                required
                className={fieldInputClass}
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  syncTotal(quantity, e.target.value);
                }}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Total Amount (BDT)</label>
              <input
                type="number"
                step="0.01"
                required
                className={fieldInputClass}
                value={total}
                onChange={(e) => setTotal(e.target.value)}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Payment Status</label>
              <select
                className={fieldInputClass}
                value={payment}
                onChange={(e) => setPayment(e.target.value as PaymentStatus)}
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Partial">Partial</option>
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
              placeholder="Delivery details, special requests..."
            />
          </div>
          <button type="submit" className={primaryBtnClass}>Record Sale</button>
        </form>
      </SectionPanel>

      <SectionPanel title="Sales Records">
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search sales..."
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5 whitespace-nowrap">Date</th>
                <th className="px-3 py-2.5">Customer</th>
                <th className="px-3 py-2.5">Contact</th>
                <th className="px-3 py-2.5">Species</th>
                <th className="px-3 py-2.5 text-right">Quantity</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Total</th>
                <th className="px-3 py-2.5">Payment</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm text-slate-500">
                    No sales records yet.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">{item.date}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{item.customer}</td>
                    <td className="px-3 py-2.5 text-slate-600">{item.contact || '-'}</td>
                    <td className="px-3 py-2.5 text-slate-700">{item.species}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                      {formatBDT(item.total)}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <StatusText status={item.payment} />
                    </td>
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
        title="Edit Sale"
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          onUpdate({
            ...editing,
            date: vals.date,
            customer: vals.customer.trim(),
            contact: vals.contact.trim(),
            species: vals.species.trim(),
            quantity: parseFloat(vals.quantity) || 0,
            unit: vals.unit as SaleUnit,
            price: parseFloat(vals.price) || 0,
            total: parseFloat(vals.total) || 0,
            payment: vals.payment as PaymentStatus,
            notes: vals.notes.trim(),
          });
          setEditing(null);
          onNotify('Sale updated successfully.');
        }}
      />
    </div>
  );
}
