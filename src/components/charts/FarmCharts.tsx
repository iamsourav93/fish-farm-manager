import { useEffect, useRef } from 'react';
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PieController,
  PointElement,
  Tooltip,
  type ChartConfiguration,
} from 'chart.js';
import type { FarmData } from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  getInventoryTotals,
  getInvestorTotals,
  getMonthlyFinancialSeries,
} from '../../utils/calculations';

Chart.register(
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  DoughnutController,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PieController,
  PointElement,
  Tooltip
);

interface ChartCardProps {
  title: string;
  config: ChartConfiguration | null;
  emptyMessage: string;
  heightClass?: string;
}

function ChartCard({ title, config, emptyMessage, heightClass = 'h-64' }: ChartCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    if (!config || !canvasRef.current) return;

    chartRef.current = new Chart(canvasRef.current, {
      ...config,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        ...config.options,
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [config]);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <h3 className="mb-4 text-sm font-semibold text-slate-900">{title}</h3>
      {config ? (
        <div className={`relative w-full ${heightClass}`}>
          <canvas ref={canvasRef} />
        </div>
      ) : (
        <div
          className={`flex ${heightClass} items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-50 px-4 text-center text-xs text-slate-500`}
        >
          {emptyMessage}
        </div>
      )}
    </div>
  );
}

interface FarmChartsProps {
  data: FarmData;
}

export function FarmCharts({ data }: FarmChartsProps) {
  const { t } = useLanguage();
  const { totalFishPieces, totalDeadCount, liveFishPieces } = getInventoryTotals(data);
  const monthly = getMonthlyFinancialSeries(data);
  const { totals: investorTotals } = getInvestorTotals(data);

  const liveDeadConfig: ChartConfiguration | null =
    totalFishPieces > 0 || totalDeadCount > 0
      ? {
          type: 'doughnut',
          data: {
            labels: [t.dashboard.chartLiveFish, t.dashboard.chartDeadFish],
            datasets: [
              {
                data: [liveFishPieces, totalDeadCount],
                backgroundColor: ['#059669', '#dc2626'],
                borderWidth: 0,
              },
            ],
          },
          options: {
            plugins: {
              legend: { position: 'bottom' },
              tooltip: {
                callbacks: {
                  label: (ctx) => {
                    const value = Number(ctx.parsed) || 0;
                    const pct = totalFishPieces > 0 ? ((value / totalFishPieces) * 100).toFixed(1) : '0.0';
                    return `${ctx.label}: ${value} (${pct}%)`;
                  },
                },
              },
            },
          },
        }
      : null;

  const salesExpenseConfig: ChartConfiguration | null =
    monthly.months.length > 0
      ? {
          type: 'line',
          data: {
            labels: monthly.months,
            datasets: [
              {
                label: t.dashboard.legendSales,
                data: monthly.sales,
                borderColor: '#059669',
                backgroundColor: 'rgba(5, 150, 105, 0.1)',
                tension: 0.35,
                fill: true,
              },
              {
                label: t.dashboard.legendExpenses,
                data: monthly.expenses,
                borderColor: '#dc2626',
                backgroundColor: 'rgba(220, 38, 38, 0.08)',
                tension: 0.35,
                fill: true,
              },
            ],
          },
          options: {
            plugins: { legend: { position: 'bottom' } },
          },
        }
      : null;

  const speciesMap: Record<string, number> = {};
  data.inventory.forEach((item) => {
    const kg = item.quantityKg || 0;
    if (kg > 0) {
      speciesMap[item.species] = (speciesMap[item.species] || 0) + kg;
    }
  });
  const speciesKeys = Object.keys(speciesMap);
  const inventoryConfig: ChartConfiguration | null =
    speciesKeys.length > 0
      ? {
          type: 'doughnut',
          data: {
            labels: speciesKeys,
            datasets: [
              {
                data: Object.values(speciesMap),
                backgroundColor: ['#0284c7', '#059669', '#d97706', '#dc2626', '#4f46e5', '#0d9488'],
                borderWidth: 0,
              },
            ],
          },
          options: { plugins: { legend: { position: 'bottom' } } },
        }
      : null;

  const invEntries = data.investors
    .map((inv) => ({ name: inv.name, total: investorTotals[inv.id] || 0 }))
    .filter((entry) => entry.total > 0);
  const investmentConfig: ChartConfiguration | null =
    invEntries.length > 0
      ? {
          type: 'pie',
          data: {
            labels: invEntries.map((e) => e.name),
            datasets: [
              {
                data: invEntries.map((e) => e.total),
                backgroundColor: ['#0284c7', '#059669', '#d97706', '#dc2626', '#4f46e5', '#0d9488'],
                borderWidth: 0,
              },
            ],
          },
          options: { plugins: { legend: { position: 'bottom' } } },
        }
      : null;

  const categoryTotals: Record<string, number> = {};
  data.expenses.forEach((exp) => {
    categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
  });
  const categoryKeys = Object.keys(categoryTotals);
  const expenseCategoryConfig: ChartConfiguration | null =
    categoryKeys.length > 0
      ? {
          type: 'bar',
          data: {
            labels: categoryKeys,
            datasets: [
              {
                label: t.common.amountBdt,
                data: Object.values(categoryTotals),
                backgroundColor: '#0284c7',
                borderRadius: 4,
              },
            ],
          },
          options: {
            indexAxis: 'y',
            plugins: { legend: { display: false } },
          },
        }
      : null;

  const financialOverviewConfig: ChartConfiguration | null =
    monthly.months.length > 0
      ? {
          type: 'bar',
          data: {
            labels: monthly.months,
            datasets: [
              {
                label: t.dashboard.legendRevenue,
                data: monthly.sales,
                backgroundColor: '#059669',
                borderRadius: 3,
              },
              {
                label: t.dashboard.legendExpenses,
                data: monthly.expenses,
                backgroundColor: '#dc2626',
                borderRadius: 3,
              },
              {
                label: t.dashboard.legendProfit,
                data: monthly.profit,
                backgroundColor: '#0284c7',
                borderRadius: 3,
              },
            ],
          },
          options: {
            plugins: { legend: { position: 'bottom' } },
          },
        }
      : null;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <ChartCard
        title={t.dashboard.chartLiveDead}
        config={liveDeadConfig}
        emptyMessage={t.dashboard.chartLiveDeadEmpty}
      />
      <ChartCard
        title={t.dashboard.chartSalesExpenses}
        config={salesExpenseConfig}
        emptyMessage={t.dashboard.chartSalesExpensesEmpty}
      />
      <ChartCard
        title={t.dashboard.chartInventoryDist}
        config={inventoryConfig}
        emptyMessage={t.dashboard.chartInventoryDistEmpty}
      />
      <ChartCard
        title={t.dashboard.chartInvestmentDist}
        config={investmentConfig}
        emptyMessage={t.dashboard.chartInvestmentDistEmpty}
      />
      <ChartCard
        title={t.dashboard.chartExpenseCat}
        config={expenseCategoryConfig}
        emptyMessage={t.dashboard.chartExpenseCatEmpty}
      />
      <ChartCard
        title={t.dashboard.chartFinancialOverview}
        config={financialOverviewConfig}
        emptyMessage={t.dashboard.chartFinancialOverviewEmpty}
      />
    </div>
  );
}
