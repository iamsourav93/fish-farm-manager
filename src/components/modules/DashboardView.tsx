import type { FarmData } from '../../types/farm';
import {
  formatBDT,
  getFinancialSummary,
  getInventoryTotals,
  getRecentActivities,
} from '../../utils/calculations';
import { FarmCharts } from '../charts/FarmCharts';
import { StatCard } from '../ui/StatCard';
import { SectionPanel } from '../ui/FormPrimitives';

interface DashboardViewProps {
  data: FarmData;
}

export function DashboardView({ data }: DashboardViewProps) {
  const inventory = getInventoryTotals(data);
  const finance = getFinancialSummary(data);
  const activities = getRecentActivities(data, 10);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Stock Fish (Pieces)"
          value={inventory.liveFishPieces.toFixed(0)}
          subtext={`Initial: ${inventory.totalFishPieces.toFixed(0)} · Dead: ${inventory.totalDeadCount}`}
        />
        <StatCard
          label="Total Stock Fish (kg)"
          value={`${inventory.liveFishKg.toFixed(2)} kg`}
          subtext={`Initial: ${inventory.totalFishKg.toFixed(2)} kg · Dead: ${inventory.totalDeadWeight.toFixed(2)} kg`}
        />
        <StatCard label="Total Lease Cost" value={formatBDT(finance.leaseCost)} />
        <StatCard
          label="Total Investment"
          value={formatBDT(finance.investmentReceived)}
          tone="default"
        />
        <StatCard
          label="Total Sales"
          value={formatBDT(finance.salesIncome)}
          tone="positive"
        />
        <StatCard
          label="Total Expenses"
          value={formatBDT(finance.totalOperatingExpenses)}
          tone="negative"
          subtext={
            finance.mortalityCost > 0
              ? `Includes -${formatBDT(finance.mortalityCost)} mortality recovery`
              : undefined
          }
        />
      </div>

      <FarmCharts data={data} />

      <SectionPanel title="Recent Activity" description="Latest 10 records across leases, inventory, investments, sales, and health">
        {activities.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No recent activity yet. Add records in any module to populate this feed.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Module</th>
                  <th className="py-2.5">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activities.map((act, idx) => (
                  <tr key={`${act.type}-${act.date}-${idx}`} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {act.date || '-'}
                    </td>
                    <td className="py-2.5 pr-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                      {act.type}
                    </td>
                    <td className="py-2.5 text-slate-700">{act.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionPanel>
    </div>
  );
}
