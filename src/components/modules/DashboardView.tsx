import type { FarmData, TabId } from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  formatBDT,
  getFinancialSummary,
  getInventoryTotals,
  getRecentActivities,
} from '../../utils/calculations';
import { FarmCharts } from '../charts/FarmCharts';
import { ReminderBanner } from '../ui/ReminderBanner';
import { StatCard } from '../ui/StatCard';
import { SectionPanel } from '../ui/FormPrimitives';

interface DashboardViewProps {
  data: FarmData;
  onNavigateTab?: (tab: TabId) => void;
}

export function DashboardView({ data, onNavigateTab }: DashboardViewProps) {
  const { t, tStatus } = useLanguage();
  const inventory = getInventoryTotals(data);
  const finance = getFinancialSummary(data);
  const activities = getRecentActivities(data, 10);

  return (
    <div className="space-y-6">
      <ReminderBanner data={data} onNavigateTab={onNavigateTab} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label={t.dashboard.stockPieces}
          value={inventory.liveFishPieces.toFixed(0)}
          subtext={t.dashboard.initialDeadSub(
            inventory.totalFishPieces.toFixed(0),
            String(inventory.totalDeadCount)
          )}
        />
        <StatCard
          label={t.dashboard.stockKg}
          value={`${inventory.liveFishKg.toFixed(2)} ${tStatus('kg')}`}
          subtext={t.dashboard.initialDeadSub(
            `${inventory.totalFishKg.toFixed(2)} ${tStatus('kg')}`,
            `${inventory.totalDeadWeight.toFixed(2)} ${tStatus('kg')}`
          )}
        />
        <StatCard label={t.dashboard.totalLeaseCost} value={formatBDT(finance.leaseCost)} />
        <StatCard
          label={t.dashboard.totalInvestment}
          value={formatBDT(finance.investmentReceived)}
        />
        <StatCard
          label={t.dashboard.totalSales}
          value={formatBDT(finance.salesIncome)}
          tone="positive"
        />
        <StatCard
          label={t.dashboard.totalExpenses}
          value={formatBDT(finance.totalOperatingExpenses)}
          tone="negative"
          subtext={
            finance.mortalityCost > 0
              ? t.dashboard.mortalityRecoverySub(formatBDT(finance.mortalityCost))
              : undefined
          }
        />
      </div>

      <FarmCharts data={data} />

      <SectionPanel
        title={t.dashboard.recentActivity}
        description={t.dashboard.recentActivityDesc}
      >
        {activities.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            {t.dashboard.noRecentActivity}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-4">{t.common.date}</th>
                  <th className="py-2.5 pr-4">{t.dashboard.colModule}</th>
                  <th className="py-2.5">{t.dashboard.colDescription}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activities.map((act, idx) => (
                  <tr key={`${act.type}-${act.date}-${idx}`} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {act.date || '-'}
                    </td>
                    <td className="py-2.5 pr-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                      {tStatus(act.type)}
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
