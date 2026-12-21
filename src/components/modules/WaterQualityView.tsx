import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CategoryScale,
  Chart,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  type ChartDataset,
} from 'chart.js';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { WaterQualityRecord } from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
import { exportRowsAsExcel, exportRowsAsPrintableHTML } from '../../utils/export';
import { getTodayISO } from '../../utils/storage';
import {
  evaluateWaterMetric,
  getLatestWaterRecord,
  getWaterRecordAlerts,
  WATER_METRIC_RULES,
  type WaterMetricKey,
} from '../../utils/waterQuality';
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

Chart.register(
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip
);

interface WaterQualityViewProps {
  records: WaterQualityRecord[];
  onAdd: (record: WaterQualityRecord) => void;
  onUpdate: (record: WaterQualityRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

const optNum = (val: string) => (val === '' ? null : parseFloat(val));

interface TrendChartProps {
  records: WaterQualityRecord[];
  metric: WaterMetricKey;
  metricLabel: string;
}

function WaterTrendChart({ records, metric, metricLabel }: TrendChartProps) {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  const series = useMemo(() => {
    return [...records]
      .sort((a, b) => {
        const d = a.date.localeCompare(b.date);
        return d !== 0 ? d : a.id - b.id;
      })
      .filter((r) => {
        const v = r[metric];
        return v !== null && v !== undefined && Number.isFinite(v);
      })
      .map((r) => ({
        date: r.date,
        value: r[metric] as number,
      }));
  }, [records, metric]);

  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }
    if (!canvasRef.current || series.length === 0) return;

    const rule = WATER_METRIC_RULES[metric];
    const labels = series.map((pt) => pt.date);
    const values = series.map((pt) => pt.value);
    const pointColors = values.map((val) => {
      const ev = evaluateWaterMetric(metric, val);
      if (ev.status === 'danger') return '#dc2626';
      if (ev.status === 'warning') return '#d97706';
      return '#059669';
    });

    const datasets: ChartDataset<'line', number[]>[] = [
      {
        label: metricLabel,
        data: values,
        borderColor: '#0f766e',
        backgroundColor: 'rgba(15, 118, 110, 0.09)',
        pointBackgroundColor: pointColors,
        pointBorderColor: pointColors,
        pointRadius: 4.5,
        pointHoverRadius: 6,
        tension: 0.25,
        fill: true,
      },
    ];

    if (rule.safeMax !== null) {
      datasets.push({
        label: `${t.water.upperLimitLabel} (${rule.safeMax})`,
        data: values.map(() => rule.safeMax as number),
        borderColor: '#dc2626',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        borderWidth: 1.5,
        pointRadius: 0,
        pointHoverRadius: 0,
        fill: false,
      });
    }

    if (rule.safeMin !== null) {
      datasets.push({
        label: `${t.water.lowerLimitLabel} (${rule.safeMin})`,
        data: values.map(() => rule.safeMin as number),
        borderColor: '#d97706',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        borderWidth: 1.5,
        pointRadius: 0,
        pointHoverRadius: 0,
        fill: false,
      });
    }

    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'bottom' },
        },
        scales: {
          y: {
            beginAtZero: metric === 'ammonia' || metric === 'oxygen',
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
  }, [series, metric, metricLabel, t.water.lowerLimitLabel, t.water.upperLimitLabel]);

  if (series.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-md border border-dashed border-[#d5deda] bg-[#f3f7f5] px-4 text-center text-xs text-slate-500">
        {t.water.trendEmpty}
      </div>
    );
  }

  return (
    <div className="relative h-64 w-full sm:h-72">
      <canvas ref={canvasRef} />
    </div>
  );
}

export function WaterQualityView({
  records,
  onAdd,
  onUpdate,
  onDelete,
  onNotify,
}: WaterQualityViewProps) {
  const { t } = useLanguage();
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
  const [selectedMetric, setSelectedMetric] = useState<WaterMetricKey>('ph');
  const [editing, setEditing] = useState<WaterQualityRecord | null>(null);

  const latestRecord = useMemo(() => getLatestWaterRecord(records), [records]);
  const latestAlerts = useMemo(
    () => (latestRecord ? getWaterRecordAlerts(latestRecord) : []),
    [latestRecord]
  );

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

  const metricLabel = (key: WaterMetricKey) => {
    switch (key) {
      case 'ph':
        return t.water.metricPh;
      case 'oxygen':
        return t.water.metricOxygen;
      case 'ammonia':
        return t.water.metricAmmonia;
      case 'temp':
        return t.water.metricTemp;
    }
  };

  const getMetricTone = (
    key: WaterMetricKey,
    val: number | null | undefined
  ): 'default' | 'positive' | 'warning' | 'negative' => {
    if (val === null || val === undefined || !Number.isFinite(val)) return 'default';
    const ev = evaluateWaterMetric(key, val);
    if (ev.status === 'danger') return 'negative';
    if (ev.status === 'warning') return 'warning';
    return 'positive';
  };

  const getCellClass = (key: WaterMetricKey, val: number | null | undefined): string => {
    const ev = evaluateWaterMetric(key, val);
    if (ev.status === 'danger') return 'font-semibold text-red-700';
    if (ev.status === 'warning') return 'font-semibold text-amber-700';
    return 'text-slate-900';
  };

  const liveFormEval = (key: WaterMetricKey, raw: string) => {
    if (raw.trim() === '') return null;
    const num = parseFloat(raw);
    if (!Number.isFinite(num)) return null;
    const ev = evaluateWaterMetric(key, num);
    if (ev.status === 'ok') return null;
    return { status: ev.status, range: WATER_METRIC_RULES[key].rangeLabel };
  };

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
    onNotify(t.toasts.waterAdded);
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: t.common.date, name: 'date', type: 'date', value: editing.date },
        { label: t.water.ph, name: 'ph', type: 'number', value: editing.ph ?? '', step: '0.1' },
        { label: t.water.temp, name: 'temp', type: 'number', value: editing.temp ?? '', step: '0.1' },
        {
          label: t.water.oxygen,
          name: 'oxygen',
          type: 'number',
          value: editing.oxygen ?? '',
          step: '0.1',
        },
        {
          label: t.water.ammonia,
          name: 'ammonia',
          type: 'number',
          value: editing.ammonia ?? '',
          step: '0.01',
        },
        { label: t.water.tds, name: 'tds', type: 'number', value: editing.tds ?? '', step: '0.1' },
        {
          label: t.water.transparency,
          name: 'transparency',
          type: 'number',
          value: editing.transparency ?? '',
          step: '0.1',
        },
        {
          label: t.water.alkalinity,
          name: 'alkalinity',
          type: 'number',
          value: editing.alkalinity ?? '',
          step: '0.1',
        },
        { label: t.water.ec, name: 'ec', type: 'number', value: editing.ec ?? '', step: '0.01' },
        {
          label: t.water.salinity,
          name: 'salinity',
          type: 'number',
          value: editing.salinity ?? '',
          step: '0.01',
        },
        { label: t.common.notes, name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (records.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const headers = [
      'Date',
      'pH',
      'Temp (°C)',
      'DO (mg/L)',
      'Ammonia',
      'TDS',
      'Transparency',
      'Alkalinity',
      'EC',
      'Salinity',
      'Status',
      'Notes',
    ];
    const rows = filtered.map((r) => {
      const alerts = getWaterRecordAlerts(r);
      return [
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
        alerts.length > 0 ? t.water.statusWarning(alerts.length) : t.water.statusSafe,
        r.notes || '-',
      ];
    });
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Water_Quality_Records', headers, rows);
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Water_Quality_Records', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  const hasDangerAlert = latestAlerts.some((a) => a.severity === 'danger');
  const phLiveWarn = liveFormEval('ph', ph);
  const tempLiveWarn = liveFormEval('temp', temp);
  const doLiveWarn = liveFormEval('oxygen', oxygen);
  const nh3LiveWarn = liveFormEval('ammonia', ammonia);

  const metricTabs: WaterMetricKey[] = ['ph', 'oxygen', 'ammonia', 'temp'];

  return (
    <div className="space-y-6">
      {latestRecord &&
        (latestAlerts.length > 0 ? (
          <div
            role="alert"
            className={`rounded-lg border px-4 py-3.5 sm:px-5 ${
              hasDangerAlert
                ? 'border-red-200 bg-red-50/80'
                : 'border-amber-200 bg-amber-50/80'
            }`}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle
                className={`h-4 w-4 shrink-0 ${
                  hasDangerAlert ? 'text-red-700' : 'text-amber-700'
                }`}
              />
              <h3
                className={`text-sm font-semibold ${
                  hasDangerAlert ? 'text-red-900' : 'text-amber-900'
                }`}
              >
                {t.water.warningTitle(latestAlerts.length, latestRecord.date)}
              </h3>
            </div>
            <ul className="mt-2 divide-y divide-slate-900/5 text-xs sm:text-sm">
              {latestAlerts.map((alert) => (
                <li
                  key={alert.key}
                  className="flex flex-wrap items-center justify-between gap-2 py-1.5"
                >
                  <span className="font-medium text-slate-900">
                    {metricLabel(alert.key)}:{' '}
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        alert.severity === 'danger' ? 'text-red-700' : 'text-amber-700'
                      }`}
                    >
                      {alert.value}
                      {alert.unit ? ` ${alert.unit}` : ''}
                    </span>{' '}
                    <span className="text-slate-600">
                      ({alert.direction === 'low' ? t.water.lowLabel : t.water.highLabel})
                    </span>
                  </span>
                  <span className="text-xs text-slate-600 tabular-nums">
                    {t.water.safeRangeLabel(alert.rangeLabel)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs font-medium text-emerald-900 sm:text-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{t.water.allSafeTitle(latestRecord.date)}</span>
          </div>
        ))}

      {latestRecord && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label={`${t.water.metricPh} (${t.water.latestLabel})`}
            value={latestRecord.ph !== null ? String(latestRecord.ph) : '—'}
            subtext={
              latestRecord.ph !== null
                ? t.water.safeRangeLabel(WATER_METRIC_RULES.ph.rangeLabel)
                : t.water.noValue
            }
            tone={getMetricTone('ph', latestRecord.ph)}
          />
          <StatCard
            label={`${t.water.metricOxygen} (${t.water.latestLabel})`}
            value={latestRecord.oxygen !== null ? `${latestRecord.oxygen} mg/L` : '—'}
            subtext={
              latestRecord.oxygen !== null
                ? t.water.safeRangeLabel(WATER_METRIC_RULES.oxygen.rangeLabel)
                : t.water.noValue
            }
            tone={getMetricTone('oxygen', latestRecord.oxygen)}
          />
          <StatCard
            label={`${t.water.metricAmmonia} (${t.water.latestLabel})`}
            value={latestRecord.ammonia !== null ? `${latestRecord.ammonia} mg/L` : '—'}
            subtext={
              latestRecord.ammonia !== null
                ? t.water.safeRangeLabel(WATER_METRIC_RULES.ammonia.rangeLabel)
                : t.water.noValue
            }
            tone={getMetricTone('ammonia', latestRecord.ammonia)}
          />
          <StatCard
            label={`${t.water.metricTemp} (${t.water.latestLabel})`}
            value={latestRecord.temp !== null ? `${latestRecord.temp} °C` : '—'}
            subtext={
              latestRecord.temp !== null
                ? t.water.safeRangeLabel(WATER_METRIC_RULES.temp.rangeLabel)
                : t.water.noValue
            }
            tone={getMetricTone('temp', latestRecord.temp)}
          />
        </div>
      )}

      <SectionPanel
        title={t.water.trendTitle}
        description={t.water.trendDesc}
        actions={
          <div
            className="inline-flex flex-wrap items-center rounded-lg bg-slate-100 p-0.5"
            role="group"
            aria-label={t.water.trendTitle}
          >
            {metricTabs.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedMetric(key)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedMetric === key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {metricLabel(key)}
              </button>
            ))}
          </div>
        }
      >
        <WaterTrendChart
          records={records}
          metric={selectedMetric}
          metricLabel={metricLabel(selectedMetric)}
        />
      </SectionPanel>

      <SectionPanel title={t.water.addTitle}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className={fieldLabelClass}>{t.common.date}</label>
              <input
                type="date"
                required
                className={fieldInputClass}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.water.ph}</label>
              <input
                type="number"
                step="0.1"
                className={fieldInputClass}
                value={ph}
                onChange={(e) => setPh(e.target.value)}
                placeholder="6.5 - 8.5"
              />
              {phLiveWarn && (
                <p
                  className={`mt-1 text-xs font-medium ${
                    phLiveWarn.status === 'danger' ? 'text-red-700' : 'text-amber-700'
                  }`}
                >
                  {t.water.formWarningHint(phLiveWarn.range)}
                </p>
              )}
            </div>
            <div>
              <label className={fieldLabelClass}>{t.water.temp}</label>
              <input
                type="number"
                step="0.1"
                className={fieldInputClass}
                value={temp}
                onChange={(e) => setTemp(e.target.value)}
                placeholder="24 - 32"
              />
              {tempLiveWarn && (
                <p
                  className={`mt-1 text-xs font-medium ${
                    tempLiveWarn.status === 'danger' ? 'text-red-700' : 'text-amber-700'
                  }`}
                >
                  {t.water.formWarningHint(tempLiveWarn.range)}
                </p>
              )}
            </div>
            <div>
              <label className={fieldLabelClass}>{t.water.oxygen}</label>
              <input
                type="number"
                step="0.1"
                className={fieldInputClass}
                value={oxygen}
                onChange={(e) => setOxygen(e.target.value)}
                placeholder="≥ 5.0"
              />
              {doLiveWarn && (
                <p
                  className={`mt-1 text-xs font-medium ${
                    doLiveWarn.status === 'danger' ? 'text-red-700' : 'text-amber-700'
                  }`}
                >
                  {t.water.formWarningHint(doLiveWarn.range)}
                </p>
              )}
            </div>
            <div>
              <label className={fieldLabelClass}>{t.water.ammonia}</label>
              <input
                type="number"
                step="0.01"
                className={fieldInputClass}
                value={ammonia}
                onChange={(e) => setAmmonia(e.target.value)}
                placeholder="≤ 0.05"
              />
              {nh3LiveWarn && (
                <p
                  className={`mt-1 text-xs font-medium ${
                    nh3LiveWarn.status === 'danger' ? 'text-red-700' : 'text-amber-700'
                  }`}
                >
                  {t.water.formWarningHint(nh3LiveWarn.range)}
                </p>
              )}
            </div>
            <div>
              <label className={fieldLabelClass}>{t.water.tds}</label>
              <input
                type="number"
                step="0.1"
                className={fieldInputClass}
                value={tds}
                onChange={(e) => setTds(e.target.value)}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.water.transparency}</label>
              <input
                type="number"
                step="0.1"
                className={fieldInputClass}
                value={transparency}
                onChange={(e) => setTransparency(e.target.value)}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.water.alkalinity}</label>
              <input
                type="number"
                step="0.1"
                className={fieldInputClass}
                value={alkalinity}
                onChange={(e) => setAlkalinity(e.target.value)}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.water.ec}</label>
              <input
                type="number"
                step="0.01"
                className={fieldInputClass}
                value={ec}
                onChange={(e) => setEc(e.target.value)}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.water.salinity}</label>
              <input
                type="number"
                step="0.01"
                className={fieldInputClass}
                value={salinity}
                onChange={(e) => setSalinity(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>{t.common.notes}</label>
            <textarea
              rows={2}
              className={fieldInputClass}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.water.notesPh}
            />
          </div>
          <button type="submit" className={primaryBtnClass}>
            {t.water.submit}
          </button>
        </form>
      </SectionPanel>

      <SectionPanel title={t.water.recordsTitle}>
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder={t.water.searchPh}
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5 whitespace-nowrap">{t.common.date}</th>
                <th className="px-3 py-2.5 text-right">pH</th>
                <th className="px-3 py-2.5 text-right">Temp (°C)</th>
                <th className="px-3 py-2.5 text-right">DO (mg/L)</th>
                <th className="px-3 py-2.5 text-right">Ammonia</th>
                <th className="px-3 py-2.5 text-right">TDS</th>
                <th className="px-3 py-2.5 text-right">Transp.</th>
                <th className="px-3 py-2.5 text-right">Alkalinity</th>
                <th className="px-3 py-2.5 text-right">EC</th>
                <th className="px-3 py-2.5 text-right">Salinity</th>
                <th className="px-3 py-2.5 whitespace-nowrap">{t.water.colStatus}</th>
                <th className="px-3 py-2.5 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece9]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-10 text-center text-sm text-slate-500">
                    {t.water.empty}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const rowAlerts = getWaterRecordAlerts(item);
                  const rowDanger = rowAlerts.some((a) => a.severity === 'danger');
                  return (
                    <tr key={item.id} className="hover:bg-[#f2f6f4]">
                      <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">
                        {item.date}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-mono text-xs tabular-nums ${getCellClass(
                          'ph',
                          item.ph
                        )}`}
                      >
                        {item.ph ?? '-'}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-mono text-xs tabular-nums ${getCellClass(
                          'temp',
                          item.temp
                        )}`}
                      >
                        {item.temp ?? '-'}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-mono text-xs tabular-nums ${getCellClass(
                          'oxygen',
                          item.oxygen
                        )}`}
                      >
                        {item.oxygen ?? '-'}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-mono text-xs tabular-nums ${getCellClass(
                          'ammonia',
                          item.ammonia
                        )}`}
                      >
                        {item.ammonia ?? '-'}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                        {item.tds ?? '-'}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                        {item.transparency ?? '-'}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                        {item.alkalinity ?? '-'}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                        {item.ec ?? '-'}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                        {item.salinity ?? '-'}
                      </td>
                      <td className="px-3 py-2.5 text-xs whitespace-nowrap">
                        {rowAlerts.length === 0 ? (
                          <span className="font-semibold text-emerald-700">
                            {t.water.statusSafe}
                          </span>
                        ) : (
                          <span
                            className={`font-semibold ${
                              rowDanger ? 'text-red-700' : 'text-amber-700'
                            }`}
                          >
                            {t.water.statusWarning(rowAlerts.length)}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditing(item)}
                            className={smallEditBtnClass}
                          >
                            {t.common.edit}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(item.id)}
                            className={smallDeleteBtnClass}
                          >
                            {t.common.delete}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </SectionPanel>

      <EditRecordModal
        open={editing !== null}
        title={t.water.editTitle}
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
          onNotify(t.toasts.waterUpdated);
        }}
      />
    </div>
  );
}
