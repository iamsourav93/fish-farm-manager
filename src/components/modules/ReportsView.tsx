import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { CalendarRange, Download, FileSpreadsheet, Printer, RotateCcw, Upload } from 'lucide-react';
import type { FarmData, TabId } from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  countDateScopedRecords,
  filterFarmDataByDateRange,
  formatBDT,
  getFinancialSummary,
  getPeriodFinancialSummary,
  getPondWiseProfitReport,
  getSpeciesInventorySummary,
  type PeriodSummaryRow,
  type PondProfitRow,
  type SummaryGranularity,
} from '../../utils/calculations';
import { exportRowsAsExcel, exportRowsAsPrintableHTML } from '../../utils/export';
import { ReminderBanner } from '../ui/ReminderBanner';
import { StatCard } from '../ui/StatCard';
import {
  fieldInputClass,
  fieldLabelClass,
  primaryBtnClass,
  secondaryBtnClass,
  SectionPanel,
} from '../ui/FormPrimitives';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

interface ReportsViewProps {
  data: FarmData;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
  onNavigateTab?: (tab: TabId) => void;
}

type DatePreset = 'all' | 'thisMonth' | 'last30' | 'thisYear' | 'lastYear' | 'custom';

function formatLocalISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getPresetRange(preset: Exclude<DatePreset, 'custom'>): { from: string; to: string } {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  switch (preset) {
    case 'all':
      return { from: '', to: '' };
    case 'thisMonth': {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      return { from: formatLocalISO(start), to: formatLocalISO(end) };
    }
    case 'last30': {
      const start = new Date(today);
      start.setDate(start.getDate() - 29);
      return { from: formatLocalISO(start), to: formatLocalISO(today) };
    }
    case 'thisYear': {
      const start = new Date(today.getFullYear(), 0, 1);
      const end = new Date(today.getFullYear(), 11, 31);
      return { from: formatLocalISO(start), to: formatLocalISO(end) };
    }
    case 'lastYear': {
      const y = today.getFullYear() - 1;
      return { from: `${y}-01-01`, to: `${y}-12-31` };
    }
  }
}

interface PeriodChartProps {
  rows: PeriodSummaryRow[];
  title: string;
}

function PeriodSummaryChart({ rows, title }: PeriodChartProps) {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }
    if (!canvasRef.current || rows.length === 0) return;

    chartRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: rows.map((r) => r.period),
        datasets: [
          {
            label: t.dashboard.legendRevenue,
            data: rows.map((r) => r.sales),
            backgroundColor: '#059669',
            borderRadius: 3,
          },
          {
            label: t.dashboard.legendExpenses,
            data: rows.map((r) => r.operatingExpenses),
            backgroundColor: '#dc2626',
            borderRadius: 3,
          },
          {
            label: t.dashboard.legendProfit,
            data: rows.map((r) => r.profit),
            backgroundColor: '#0f766e',
            borderRadius: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' },
        },
        scales: {
          y: {
            ticks: {
              callback: (value) => `৳${Number(value).toLocaleString('en-US')}`,
            },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [rows, t.dashboard.legendExpenses, t.dashboard.legendProfit, t.dashboard.legendRevenue]);

  if (rows.length === 0) return null;

  return (
    <div className="mb-6 rounded-xl border border-[#d5deda] bg-[#f6f9f7] p-4">
      <h4 className="mb-3 text-xs font-semibold text-slate-700">{title}</h4>
      <div className="relative h-64 w-full">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}

interface PondProfitChartProps {
  rows: PondProfitRow[];
  title: string;
  unassignedLabel: string;
}

function PondProfitChart({ rows, title, unassignedLabel }: PondProfitChartProps) {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }
    if (!canvasRef.current || rows.length === 0) return;

    chartRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: rows.map((r) => (r.isUnassigned ? unassignedLabel : r.pondName)),
        datasets: [
          {
            label: t.dashboard.legendRevenue,
            data: rows.map((r) => r.salesRevenue),
            backgroundColor: '#059669',
            borderRadius: 3,
          },
          {
            label: t.dashboard.legendExpenses,
            data: rows.map((r) => r.operatingExpenses),
            backgroundColor: '#dc2626',
            borderRadius: 3,
          },
          {
            label: t.dashboard.legendProfit,
            data: rows.map((r) => r.netProfit),
            backgroundColor: '#0f766e',
            borderRadius: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' },
        },
        scales: {
          y: {
            ticks: {
              callback: (value) => `৳${Number(value).toLocaleString('en-US')}`,
            },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [rows, unassignedLabel, t.dashboard.legendExpenses, t.dashboard.legendProfit, t.dashboard.legendRevenue]);

  if (rows.length === 0) return null;

  return (
    <div className="mb-6 rounded-lg border border-[#d5deda] bg-[#f6f9f7] p-4">
      <h4 className="mb-3 text-xs font-semibold text-slate-700">{title}</h4>
      <div className="relative h-64 w-full">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}

export function ReportsView({
  data,
  onExportJSON,
  onImportJSON,
  onNotify,
  onNavigateTab,
}: ReportsViewProps) {
  const { t, tStatus } = useLanguage();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [activePreset, setActivePreset] = useState<DatePreset>('all');
  const [granularity, setGranularity] = useState<SummaryGranularity>('monthly');

  const isInvalidRange = Boolean(fromDate && toDate && fromDate > toDate);
  const effectiveFrom = isInvalidRange ? '' : fromDate;
  const effectiveTo = isInvalidRange ? '' : toDate;

  const filteredData = useMemo(
    () => filterFarmDataByDateRange(data, effectiveFrom, effectiveTo),
    [data, effectiveFrom, effectiveTo]
  );

  const matchedCount = useMemo(() => countDateScopedRecords(filteredData), [filteredData]);
  const finance = useMemo(() => getFinancialSummary(filteredData), [filteredData]);
  const speciesSummary = useMemo(() => getSpeciesInventorySummary(filteredData), [filteredData]);
  const periodRows = useMemo(
    () => getPeriodFinancialSummary(filteredData, granularity),
    [filteredData, granularity]
  );
  const pondRows = useMemo(() => getPondWiseProfitReport(filteredData), [filteredData]);
  const pondTotals = useMemo(
    () =>
      pondRows.reduce(
        (acc, r) => ({
          livePc: acc.livePc + r.livePc,
          liveKg: acc.liveKg + r.liveKg,
          salesRevenue: acc.salesRevenue + r.salesRevenue,
          inventoryCost: acc.inventoryCost + r.inventoryCost,
          feedingCost: acc.feedingCost + r.feedingCost,
          healthCost: acc.healthCost + r.healthCost,
          leaseCost: acc.leaseCost + r.leaseCost,
          operatingExpenses: acc.operatingExpenses + r.operatingExpenses,
          netProfit: acc.netProfit + r.netProfit,
        }),
        {
          livePc: 0,
          liveKg: 0,
          salesRevenue: 0,
          inventoryCost: 0,
          feedingCost: 0,
          healthCost: 0,
          leaseCost: 0,
          operatingExpenses: 0,
          netProfit: 0,
        }
      ),
    [pondRows]
  );

  const periodTotals = useMemo(
    () =>
      periodRows.reduce(
        (acc, row) => ({
          sales: acc.sales + row.sales,
          operatingExpenses: acc.operatingExpenses + row.operatingExpenses,
          profit: acc.profit + row.profit,
          investment: acc.investment + row.investment,
          leaseCost: acc.leaseCost + row.leaseCost,
          netCashFlow: acc.netCashFlow + row.netCashFlow,
        }),
        { sales: 0, operatingExpenses: 0, profit: 0, investment: 0, leaseCost: 0, netCashFlow: 0 }
      ),
    [periodRows]
  );

  const netCashFlow = finance.totalCashIn - finance.totalCashOut;

  const applyPreset = (preset: Exclude<DatePreset, 'custom'>) => {
    const range = getPresetRange(preset);
    setFromDate(range.from);
    setToDate(range.to);
    setActivePreset(preset);
  };

  const handleImportClick = () => {
    if (!selectedFile) {
      onNotify(t.toasts.selectBackupFile, 'danger');
      return;
    }
    onImportJSON(selectedFile);
    setSelectedFile(null);
  };

  const buildPeriodExportPayload = () => {
    const rangeTag =
      effectiveFrom || effectiveTo ? `${effectiveFrom || 'start'}_to_${effectiveTo || 'today'}` : 'All_Time';
    const label = granularity === 'yearly' ? 'Yearly' : 'Monthly';
    const title = `Fish_Farm_${label}_Summary_${rangeTag}`;
    const headers = [
      t.reports.colPeriod,
      t.reports.colSales,
      t.reports.colExpenses,
      t.reports.colProfit,
      t.reports.colInvestment,
      t.reports.colLease,
      t.reports.colCashFlow,
    ];
    const rows: (string | number)[][] = [
      ...periodRows.map((r) => [
        r.period,
        r.sales.toFixed(2),
        r.operatingExpenses.toFixed(2),
        r.profit.toFixed(2),
        r.investment.toFixed(2),
        r.leaseCost.toFixed(2),
        r.netCashFlow.toFixed(2),
      ]),
      [
        t.common.total,
        periodTotals.sales.toFixed(2),
        periodTotals.operatingExpenses.toFixed(2),
        periodTotals.profit.toFixed(2),
        periodTotals.investment.toFixed(2),
        periodTotals.leaseCost.toFixed(2),
        periodTotals.netCashFlow.toFixed(2),
      ],
    ];
    return { title, headers, rows };
  };

  const handleExportPeriodPDF = () => {
    if (periodRows.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const { title, headers, rows } = buildPeriodExportPayload();
    exportRowsAsPrintableHTML(title, headers, rows);
    onNotify(t.toasts.pdfReady);
  };

  const handleExportPeriodExcel = () => {
    if (periodRows.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const { title, headers, rows } = buildPeriodExportPayload();
    exportRowsAsExcel(title, headers, rows);
    onNotify(t.toasts.excelReady);
  };

  const buildPondExportPayload = () => {
    const rangeTag =
      effectiveFrom || effectiveTo ? `${effectiveFrom || 'start'}_to_${effectiveTo || 'today'}` : 'All_Time';
    const title = `Fish_Farm_Pond_Profit_Report_${rangeTag}`;
    const headers = [
      t.reports.colPond,
      t.reports.colLiveFish,
      t.reports.colSales,
      t.reports.colInvCost,
      t.reports.colFeedCost,
      t.reports.colHealthCost,
      t.reports.colLeaseCost,
      t.reports.colTotalCostPond,
      t.reports.colNetProfitLoss,
    ];
    const rows: (string | number)[][] = [
      ...pondRows.map((r) => [
        r.isUnassigned ? t.common.unassignedPond : r.pondName,
        `${r.livePc.toFixed(0)} / ${r.liveKg.toFixed(2)}`,
        r.salesRevenue.toFixed(2),
        r.inventoryCost.toFixed(2),
        r.feedingCost.toFixed(2),
        r.healthCost.toFixed(2),
        r.leaseCost.toFixed(2),
        r.operatingExpenses.toFixed(2),
        r.netProfit.toFixed(2),
      ]),
      [
        t.common.total,
        `${pondTotals.livePc.toFixed(0)} / ${pondTotals.liveKg.toFixed(2)}`,
        pondTotals.salesRevenue.toFixed(2),
        pondTotals.inventoryCost.toFixed(2),
        pondTotals.feedingCost.toFixed(2),
        pondTotals.healthCost.toFixed(2),
        pondTotals.leaseCost.toFixed(2),
        pondTotals.operatingExpenses.toFixed(2),
        pondTotals.netProfit.toFixed(2),
      ],
    ];
    return { title, headers, rows };
  };

  const handleExportPondPDF = () => {
    if (pondRows.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const { title, headers, rows } = buildPondExportPayload();
    exportRowsAsPrintableHTML(title, headers, rows);
    onNotify(t.toasts.pdfReady);
  };

  const handleExportPondExcel = () => {
    if (pondRows.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const { title, headers, rows } = buildPondExportPayload();
    exportRowsAsExcel(title, headers, rows);
    onNotify(t.toasts.excelReady);
  };

  const presetItems: { id: Exclude<DatePreset, 'custom'>; label: string }[] = [
    { id: 'all', label: t.reports.presetAll },
    { id: 'thisMonth', label: t.reports.presetThisMonth },
    { id: 'last30', label: t.reports.presetLast30 },
    { id: 'thisYear', label: t.reports.presetThisYear },
    { id: 'lastYear', label: t.reports.presetLastYear },
  ];

  const rangeSummaryText =
    effectiveFrom || effectiveTo
      ? t.reports.activeRange(effectiveFrom, effectiveTo, matchedCount)
      : t.reports.allTimeSummary(matchedCount);

  return (
    <div className="space-y-6">
      <ReminderBanner data={data} onNavigateTab={onNavigateTab} />

      <div className="hidden border-b border-[#ccd7d2] pb-3 print:block">
        <h2 className="text-lg font-bold text-slate-900">{t.titles.reports}</h2>
        <p className="text-xs text-slate-600">{rangeSummaryText}</p>
      </div>

      <div className="no-print">
        <SectionPanel
          title={t.reports.exportTitle}
          description={t.reports.exportDesc}
          actions={
            <>
              <button type="button" onClick={onExportJSON} className={primaryBtnClass}>
                <Download className="h-4 w-4" />
                {t.reports.exportJsonBtn}
              </button>
              <button type="button" onClick={() => window.print()} className={secondaryBtnClass}>
                <Printer className="h-4 w-4" />
                {t.reports.printBtn}
              </button>
            </>
          }
        >
          <p className="text-sm text-slate-600">{t.reports.offlineNote}</p>
        </SectionPanel>
      </div>

      <div className="no-print">
        <SectionPanel
          title={t.reports.filterTitle}
          description={t.reports.filterDesc}
          actions={
            <button
              type="button"
              onClick={() => applyPreset('all')}
              className={secondaryBtnClass}
              disabled={!fromDate && !toDate}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.reports.clearFilter}
            </button>
          }
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-3">
              <label htmlFor="report-from-date" className={`block ${fieldLabelClass}`}>
                {t.reports.fromDate}
              </label>
              <input
                id="report-from-date"
                type="date"
                value={fromDate}
                max={toDate || undefined}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setActivePreset('custom');
                }}
                className={fieldInputClass}
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor="report-to-date" className={`block ${fieldLabelClass}`}>
                {t.reports.toDate}
              </label>
              <input
                id="report-to-date"
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setActivePreset('custom');
                }}
                className={fieldInputClass}
              />
            </div>

            <div className="md:col-span-6">
              <div className="flex flex-wrap gap-1.5">
                {presetItems.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      activePreset === preset.id
                        ? 'border-teal-700 bg-teal-50 text-teal-800'
                        : 'border-[#ccd7d2] bg-white text-[#354c46] hover:bg-[#f2f6f4]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <CalendarRange className="h-3.5 w-3.5 text-slate-500" />
            {isInvalidRange ? (
              <span className="font-medium text-red-700">{t.reports.invalidDateRange}</span>
            ) : (
              <span className="text-slate-600 tabular-nums">{rangeSummaryText}</span>
            )}
          </div>
        </SectionPanel>
      </div>

      <SectionPanel title={t.reports.financialSummary} description={rangeSummaryText}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label={t.reports.totalRevenue} value={formatBDT(finance.salesIncome)} />
          <StatCard
            label={t.reports.totalExpenses}
            value={formatBDT(finance.totalOperatingExpenses)}
            tone="negative"
          />
          <StatCard
            label={t.reports.netProfit}
            value={formatBDT(finance.netProfit)}
            tone={finance.netProfit >= 0 ? 'positive' : 'negative'}
          />
          <StatCard
            label={t.reports.totalInvestment}
            value={formatBDT(finance.investmentReceived)}
          />
          <StatCard label={t.reports.totalLease} value={formatBDT(finance.leaseCost)} />
          <StatCard
            label={t.reports.netCashFlow}
            value={formatBDT(netCashFlow)}
            tone={netCashFlow >= 0 ? 'positive' : 'negative'}
          />
        </div>

        <div className="mt-6">
          <h4 className="mb-3 text-sm font-semibold text-slate-900">{t.reports.expenseBreakdown}</h4>
          <div className="divide-y divide-[#e5ece9] rounded-lg border border-[#d5deda]">
            {[
              { label: t.reports.fishPurchase, value: formatBDT(finance.inventoryCost), recovery: false },
              { label: t.reports.feedCost, value: formatBDT(finance.feedingCost), recovery: false },
              { label: t.reports.healthTreatment, value: formatBDT(finance.healthCost), recovery: false },
              {
                label: t.reports.mortalityRecovery,
                value: `-${formatBDT(finance.mortalityCost)}`,
                recovery: true,
              },
              { label: t.reports.equipment, value: formatBDT(finance.equipmentCost), recovery: false },
              { label: t.reports.currentExpenses, value: formatBDT(finance.otherExpenses), recovery: false },
            ].map((row) => (
              <div
                key={row.label}
                className={`flex items-center justify-between px-4 py-2.5 text-sm ${
                  row.recovery ? 'bg-red-50/60' : 'bg-white'
                }`}
              >
                <span className={row.recovery ? 'text-red-800' : 'text-slate-700'}>{row.label}</span>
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

      <SectionPanel
        title={t.reports.periodSummaryTitle}
        description={t.reports.periodSummaryDesc}
        actions={
          <div className="no-print flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center rounded-lg bg-slate-100 p-0.5"
              role="group"
              aria-label={t.reports.periodSummaryTitle}
            >
              <button
                type="button"
                onClick={() => setGranularity('monthly')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  granularity === 'monthly'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.reports.monthly}
              </button>
              <button
                type="button"
                onClick={() => setGranularity('yearly')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  granularity === 'yearly'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.reports.yearly}
              </button>
            </div>
            <button type="button" onClick={handleExportPeriodPDF} className={secondaryBtnClass}>
              <Download className="h-3.5 w-3.5" />
              {t.common.downloadPdf}
            </button>
            <button type="button" onClick={handleExportPeriodExcel} className={secondaryBtnClass}>
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {t.common.downloadExcel}
            </button>
          </div>
        }
      >
        {periodRows.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">{t.reports.noPeriodData}</p>
        ) : (
          <>
            <PeriodSummaryChart
              rows={periodRows}
              title={t.reports.chartPeriodTitle(
                granularity === 'yearly' ? t.reports.yearly : t.reports.monthly
              )}
            />
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                    <th className="px-3 py-2.5 whitespace-nowrap">{t.reports.colPeriod}</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.reports.colSales}</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">
                      {t.reports.colExpenses}
                    </th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.reports.colProfit}</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">
                      {t.reports.colInvestment}
                    </th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.reports.colLease}</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">
                      {t.reports.colCashFlow}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5ece9]">
                  {periodRows.map((row) => (
                    <tr key={row.period} className="hover:bg-[#f2f6f4]">
                      <td className="px-3 py-2.5 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                        {row.period}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-emerald-700 whitespace-nowrap">
                        {formatBDT(row.sales)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-red-700 whitespace-nowrap">
                        {formatBDT(row.operatingExpenses)}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                          row.profit >= 0 ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {formatBDT(row.profit)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {formatBDT(row.investment)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {formatBDT(row.leaseCost)}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-mono text-xs font-medium tabular-nums whitespace-nowrap ${
                          row.netCashFlow >= 0 ? 'text-slate-900' : 'text-red-700'
                        }`}
                      >
                        {formatBDT(row.netCashFlow)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#d5deda] bg-[#f3f7f5] font-semibold">
                    <td className="px-3 py-2.5 text-xs text-slate-900">{t.common.total}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-emerald-700 whitespace-nowrap">
                      {formatBDT(periodTotals.sales)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-red-700 whitespace-nowrap">
                      {formatBDT(periodTotals.operatingExpenses)}
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap ${
                        periodTotals.profit >= 0 ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {formatBDT(periodTotals.profit)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-900 whitespace-nowrap">
                      {formatBDT(periodTotals.investment)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-900 whitespace-nowrap">
                      {formatBDT(periodTotals.leaseCost)}
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap ${
                        periodTotals.netCashFlow >= 0 ? 'text-slate-900' : 'text-red-700'
                      }`}
                    >
                      {formatBDT(periodTotals.netCashFlow)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </>
        )}
      </SectionPanel>

      <SectionPanel
        title={t.reports.pondReportTitle}
        description={t.reports.pondReportDesc}
        actions={
          <div className="no-print flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleExportPondPDF} className={secondaryBtnClass}>
              <Download className="h-3.5 w-3.5" />
              {t.common.downloadPdf}
            </button>
            <button type="button" onClick={handleExportPondExcel} className={secondaryBtnClass}>
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {t.common.downloadExcel}
            </button>
          </div>
        }
      >
        {pondRows.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">{t.reports.pondReportEmpty}</p>
        ) : (
          <>
            <PondProfitChart
              rows={pondRows}
              title={t.reports.pondChartTitle}
              unassignedLabel={t.common.unassignedPond}
            />
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                    <th className="px-3 py-2.5 whitespace-nowrap">{t.reports.colPond}</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.reports.colLiveFish}</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.reports.colSales}</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.reports.colInvCost}</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.reports.colFeedCost}</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.reports.colHealthCost}</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.reports.colLeaseCost}</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.reports.colTotalCostPond}</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.reports.colNetProfitLoss}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5ece9]">
                  {pondRows.map((row) => (
                    <tr key={row.key} className="hover:bg-[#f2f6f4]">
                      <td className="px-3 py-2.5 font-medium text-slate-900 whitespace-nowrap">
                        {row.isUnassigned ? (
                          <span className="text-slate-500 italic">{t.common.unassignedPond}</span>
                        ) : (
                          row.pondName
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {row.livePc.toFixed(0)} / {row.liveKg.toFixed(2)} {tStatus('kg')}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-emerald-700 whitespace-nowrap">
                        {formatBDT(row.salesRevenue)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {formatBDT(row.inventoryCost)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {formatBDT(row.feedingCost)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {formatBDT(row.healthCost)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                        {formatBDT(row.leaseCost)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-red-700 whitespace-nowrap">
                        {formatBDT(row.operatingExpenses)}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                          row.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {formatBDT(row.netProfit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#d5deda] bg-[#f3f7f5] font-semibold">
                    <td className="px-3 py-2.5 text-xs text-slate-900">{t.common.total}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-900 whitespace-nowrap">
                      {pondTotals.livePc.toFixed(0)} / {pondTotals.liveKg.toFixed(2)} {tStatus('kg')}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-emerald-700 whitespace-nowrap">
                      {formatBDT(pondTotals.salesRevenue)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-900 whitespace-nowrap">
                      {formatBDT(pondTotals.inventoryCost)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-900 whitespace-nowrap">
                      {formatBDT(pondTotals.feedingCost)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-900 whitespace-nowrap">
                      {formatBDT(pondTotals.healthCost)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-900 whitespace-nowrap">
                      {formatBDT(pondTotals.leaseCost)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-red-700 whitespace-nowrap">
                      {formatBDT(pondTotals.operatingExpenses)}
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap ${
                        pondTotals.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {formatBDT(pondTotals.netProfit)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </>
        )}
      </SectionPanel>

      <SectionPanel title={t.reports.inventorySummary}>
        {speciesSummary.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">{t.reports.inventoryEmpty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                  <th className="px-3 py-2.5">{t.common.species}</th>
                  <th className="px-3 py-2.5 text-right">{t.reports.colTotalWeight}</th>
                  <th className="px-3 py-2.5 text-right">{t.reports.colTotalPieces}</th>
                  <th className="px-3 py-2.5 text-right">{t.reports.colTotalCost}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5ece9]">
                {speciesSummary.map((item) => (
                  <tr key={item.species} className="hover:bg-[#f2f6f4]">
                    <td className="px-3 py-2.5 font-medium text-slate-900">{item.species}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                      {item.totalKg.toFixed(2)} {tStatus('kg')}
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

      <div className="no-print">
        <SectionPanel title={t.reports.importTitle} description={t.reports.importDesc}>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              accept=".json"
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              className="text-sm text-slate-600 file:mr-3 file:rounded-lg file:border file:border-[#ccd7d2] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-[#f3f7f5]"
            />
            <button type="button" onClick={handleImportClick} className={primaryBtnClass}>
              <Upload className="h-4 w-4" />
              {t.reports.importBtn}
            </button>
          </div>
        </SectionPanel>
      </div>
    </div>
  );
}
