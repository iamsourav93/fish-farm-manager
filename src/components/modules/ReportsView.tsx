import { useState } from 'react';
import { Download, Printer, Upload } from 'lucide-react';
import type { FarmData } from '../../types/farm';
import {
  formatBDT,
  getFinancialSummary,
  getSpeciesInventorySummary,
} from '../../utils/calculations';
import { StatCard } from '../ui/StatCard';
import { primaryBtnClass, secondaryBtnClass, SectionPanel } from '../ui/FormPrimitives';

interface ReportsViewProps {
  data: FarmData;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

export function ReportsView({ data, onExportJSON, onImportJSON, onNotify }: ReportsViewProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const finance = getFinancialSummary(data);
  const speciesSummary = getSpeciesInventorySummary(data);

  const handleImportClick = () => {
    if (!selectedFile) {
      onNotify('Please select a JSON backup file to import.', 'danger');
      return;
    }
    onImportJSON(selectedFile);
    setSelectedFile(null);
  };

  return (
    <div className="space-y-6">
      <SectionPanel
        title="Export & Backup Data"
        description="Download all farm records as a JSON backup or print the current report view."
        actions={
          <>
            <button type="button" onClick={onExportJSON} className={primaryBtnClass}>
              <Download className="h-4 w-4" />
              Export All Data (JSON)
            </button>
            <button type="button" onClick={() => window.print()} className={secondaryBtnClass}>
              <Printer className="h-4 w-4" />
              Print Current View
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          All records are saved automatically in your browser for offline use. Keep periodic JSON
          backups to transfer data across browsers or devices safely.
        </p>
      </SectionPanel>

      <SectionPanel title="Financial Summary">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Total Revenue" value={formatBDT(finance.salesIncome)} />
          <StatCard
            label="Total Expenses"
            value={formatBDT(finance.totalOperatingExpenses)}
            tone="negative"
          />
          <StatCard
            label="Net Profit"
            value={formatBDT(finance.netProfit)}
            tone={finance.netProfit >= 0 ? 'positive' : 'negative'}
          />
        </div>

        <div className="mt-6">
          <h4 className="mb-3 text-sm font-semibold text-slate-900">Expense Breakdown</h4>
          <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {[
              { label: 'Fish Purchase', value: formatBDT(finance.inventoryCost), recovery: false },
              { label: 'Feed Cost', value: formatBDT(finance.feedingCost), recovery: false },
              { label: 'Health / Treatment', value: formatBDT(finance.healthCost), recovery: false },
              {
                label: 'Mortality Cost (Recovery)',
                value: `-${formatBDT(finance.mortalityCost)}`,
                recovery: true,
              },
              { label: 'Equipment', value: formatBDT(finance.equipmentCost), recovery: false },
              { label: 'Current Expenses', value: formatBDT(finance.otherExpenses), recovery: false },
            ].map((row) => (
              <div
                key={row.label}
                className={`flex items-center justify-between px-4 py-2.5 text-sm ${
                  row.recovery ? 'bg-red-50/60' : 'bg-white'
                }`}
              >
                <span className={row.recovery ? 'text-red-800' : 'text-slate-700'}>
                  {row.label}
                </span>
                <span
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    row.recovery ? 'text-red-700' : 'text-slate-900'
                  }`}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </SectionPanel>

      <SectionPanel title="Inventory Summary by Species">
        {speciesSummary.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No inventory data yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="px-3 py-2.5">Species</th>
                  <th className="px-3 py-2.5 text-right">Total Weight (Kg)</th>
                  <th className="px-3 py-2.5 text-right">Total Pieces (Pc)</th>
                  <th className="px-3 py-2.5 text-right">Total Purchase Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {speciesSummary.map((item) => (
                  <tr key={item.species} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-medium text-slate-900">{item.species}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                      {item.totalKg.toFixed(2)} kg
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                      {item.totalPc.toFixed(0)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-medium tabular-nums">
                      {formatBDT(item.totalCost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionPanel>

      <SectionPanel
        title="Restore / Import Data"
        description="Restore a previously exported Fish Farm Manager JSON backup file."
      >
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            accept=".json"
            onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
            className="text-sm text-slate-600 file:mr-3 file:rounded-lg file:border file:border-slate-300 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-50"
          />
          <button type="button" onClick={handleImportClick} className={primaryBtnClass}>
            <Upload className="h-4 w-4" />
            Import Data
          </button>
        </div>
      </SectionPanel>
    </div>
  );
}
