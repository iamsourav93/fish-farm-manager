import { ArrowUpRight, Droplets, ShoppingBag, TrendingUp, Utensils } from 'lucide-react';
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

  const quickActions: { tab: TabId; label: string; icon: typeof ShoppingBag }[] = [
    { tab: 'sales', label: t.nav.sales, icon: ShoppingBag },
    { tab: 'feeding', label: t.nav.feeding, icon: Utensils },
    { tab: 'water', label: t.nav.water, icon: Droplets },
    { tab: 'growth', label: t.nav.growth, icon: TrendingUp },
  ];

  const dueParts = [
    finance.salesDueTotal > 0 ? `${t.sales.colDue}: ${formatBDT(finance.salesDueTotal)}` : '',
    finance.leaseDueTotal > 0 ? `${t.lease.colDue}: ${formatBDT(finance.leaseDueTotal)}` : '',
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <section className="hero-aquaculture-surface overflow-hidden rounded-2xl border border-[#143d37] text-white">
        <div className="grid grid-cols-1 gap-6 px-6 py-6 sm:px-7 sm:py-7 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-teal-200/80">{t.accounts.cashInHand}</p>
            <p
              className={`mt-2 font-mono text-3xl font-semibold leading-none tracking-tight tabular-nums sm:text-4xl ${
                finance.currentCashBalance >= 0 ? 'text-white' : 'text-red-300'
              }`}
            >
              {formatBDT(finance.currentCashBalance)}
            </p>
            {dueParts.length > 0 && (
              <p className="mt-2.5 text-xs text-amber-200/90 tabular-nums">
                {dueParts.join(' · ')}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-5 sm:grid-cols-3 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
            <div>
              <p className="text-xs font-medium text-teal-100/65">{t.reports.netProfit}</p>
              <p
                className={`mt-1.5 font-mono text-lg font-semibold tabular-nums sm:text-xl ${
                  finance.netProfit >= 0 ? 'text-emerald-300' : 'text-red-300'
                }`}
              >
                {formatBDT(finance.netProfit)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-teal-100/65">{t.dashboard.totalSales}</p>
              <p className="mt-1.5 font-mono text-lg font-semibold text-white tabular-nums sm:text-xl">
                {formatBDT(finance.salesIncome)}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs font-medium text-teal-100/65">{t.dashboard.stockKg}</p>
              <p className="mt-1.5 font-mono text-lg font-semibold text-white tabular-nums sm:text-xl">
                {inventory.liveFishKg.toFixed(1)} {tStatus('kg')}
              </p>
            </div>
          </div>
        </div>

        {onNavigateTab && (
          <div className="flex flex-wrap items-center gap-2 border-t border-white/10 bg-black/15 px-6 py-3 sm:px-7">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.tab}
                  type="button"
                  onClick={() => onNavigateTab(action.tab)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-teal-50 transition-colors hover:bg-white/[0.14] whitespace-nowrap"
                >
                  <Icon className="h-3.5 w-3.5 text-teal-300" />
                  <span>{action.label}</span>
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </button>
              );
            })}
          </div>
        )}
      </section>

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
          <p className="py-8 text-center text-sm text-[#5b706a]">
            {t.dashboard.noRecentActivity}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e4ebe8] text-xs font-medium text-[#586d67]">
                  <th className="py-2.5 pr-4">{t.common.date}</th>
                  <th className="py-2.5 pr-4">{t.dashboard.colModule}</th>
                  <th className="py-2.5">{t.dashboard.colDescription}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f0]">
                {activities.map((act, idx) => (
                  <tr key={`${act.type}-${act.date}-${idx}`} className="transition-colors hover:bg-[#f5f8f6]">
                    <td className="py-2.5 pr-4 font-mono text-xs text-[#4b605a] tabular-nums whitespace-nowrap">
                      {act.date || '-'}
                    </td>
                    <td className="py-2.5 pr-4 text-xs font-semibold text-teal-800 whitespace-nowrap">
                      {tStatus(act.type)}
                    </td>
                    <td className="py-2.5 text-[#1f332f]">{act.desc}</td>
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
