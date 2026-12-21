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
} from 'chart.js';
import type { FarmData, GrowthSampleRecord } from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
import { getGrowthAndFcrSummary } from '../../utils/calculations';
import { exportRowsAsExcel, exportRowsAsPrintableHTML } from '../../utils/export';
import { getTodayISO } from '../../utils/storage';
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

interface GrowthFcrViewProps {
  data: FarmData;
  onAdd: (record: GrowthSampleRecord) => void;
  onUpdate: (record: GrowthSampleRecord) => void;
  onDelete: (id: number) => void;
  onNotify: (message: string, type?: 'success' | 'danger') => void;
}

function GrowthTrendChart({ samples }: { samples: GrowthSampleRecord[] }) {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  const sorted = useMemo(
    () =>
      [...samples].sort((a, b) => {
        const d = a.date.localeCompare(b.date);
        return d !== 0 ? d : a.id - b.id;
      }),
    [samples]
  );

  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }
    if (!canvasRef.current || sorted.length === 0) return;

    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels: sorted.map((s) => s.date),
        datasets: [
          {
            label: t.growth.avgWeightGrams,
            data: sorted.map((s) => s.avgWeightGrams),
            borderColor: '#0f766e',
            backgroundColor: 'rgba(15, 118, 110, 0.1)',
            pointBackgroundColor: '#0f766e',
            pointRadius: 4.5,
            pointHoverRadius: 6,
            tension: 0.3,
            fill: true,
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
          y: { beginAtZero: true },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [sorted, t.growth.avgWeightGrams]);

  if (sorted.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-md border border-dashed border-[#d5deda] bg-[#f3f7f5] px-4 text-center text-xs text-slate-500">
        {t.growth.trendEmpty}
      </div>
    );
  }

  return (
    <div className="relative h-64 w-full sm:h-72">
      <canvas ref={canvasRef} />
    </div>
  );
}

export function GrowthFcrView({ data, onAdd, onUpdate, onDelete, onNotify }: GrowthFcrViewProps) {
  const { t, tStatus } = useLanguage();
  const [pondFilter, setPondFilter] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [pond, setPond] = useState('');
  const [species, setSpecies] = useState('');
  const [sampleCount, setSampleCount] = useState('');
  const [avgWeightGrams, setAvgWeightGrams] = useState('');
  const [totalFishCount, setTotalFishCount] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [targetWeightGrams, setTargetWeightGrams] = useState('500');
  const [survivalPct, setSurvivalPct] = useState('90');
  const [editing, setEditing] = useState<GrowthSampleRecord | null>(null);

  const pondOptions = useMemo(() => {
    const names = new Set<string>();
    data.ponds.forEach((p) => p.name.trim() && names.add(p.name.trim()));
    data.growthSamples.forEach((g) => g.pond.trim() && names.add(g.pond.trim()));
    data.feeding.forEach((f) => f.pond.trim() && names.add(f.pond.trim()));
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [data.ponds, data.growthSamples, data.feeding]);

  const summary = useMemo(
    () => getGrowthAndFcrSummary(data, pondFilter),
    [data, pondFilter]
  );

  const pondFilteredSamples = useMemo(() => {
    const norm = pondFilter.trim().toLowerCase();
    return [...data.growthSamples]
      .filter((s) => !norm || s.pond.trim().toLowerCase() === norm)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [data.growthSamples, pondFilter]);

  const tableRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pondFilteredSamples.filter((s) => {
      if (!q) return true;
      return [s.date, s.pond, s.species, s.notes].join(' ').toLowerCase().includes(q);
    });
  }, [pondFilteredSamples, search]);

  const targetNum = parseFloat(targetWeightGrams) || 0;
  const survivalNum = Math.min(100, Math.max(1, parseFloat(survivalPct) || 100));
  const expectedHarvestKg =
    summary.fishCount > 0 && targetNum > 0
      ? (summary.fishCount * (survivalNum / 100) * targetNum) / 1000
      : null;

  const estDaysToTarget = (() => {
    if (
      summary.latestAvgGrams === null ||
      summary.adgGramsPerDay === null ||
      summary.adgGramsPerDay <= 0 ||
      targetNum <= 0
    ) {
      return null;
    }
    const diff = targetNum - summary.latestAvgGrams;
    if (diff <= 0) return 0;
    return Math.ceil(diff / summary.adgGramsPerDay);
  })();

  const sourceLabel = (src: typeof summary.fishCountSource) => {
    if (src === 'sample') return t.growth.sourceSample;
    if (src === 'pond') return t.growth.sourcePond;
    return t.growth.sourceInventory;
  };

  const fcrTone: 'default' | 'positive' | 'warning' | 'negative' =
    summary.fcrRating === 'excellent'
      ? 'positive'
      : summary.fcrRating === 'high'
        ? 'warning'
        : 'default';

  const fcrStatusText =
    summary.fcrRating === 'excellent'
      ? t.growth.fcrExcellent
      : summary.fcrRating === 'good'
        ? t.growth.fcrGood
        : summary.fcrRating === 'high'
          ? t.growth.fcrHigh
          : '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const avgG = parseFloat(avgWeightGrams) || 0;
    if (avgG <= 0) return;
    onAdd({
      id: Date.now(),
      date,
      pond: pond.trim(),
      species: species.trim(),
      sampleCount: parseInt(sampleCount, 10) || 1,
      avgWeightGrams: avgG,
      totalFishCount: totalFishCount === '' ? null : parseInt(totalFishCount, 10) || null,
      notes: notes.trim(),
    });
    setDate(getTodayISO());
    setPond(pondFilter || '');
    setSpecies('');
    setSampleCount('');
    setAvgWeightGrams('');
    setTotalFishCount('');
    setNotes('');
    onNotify(t.toasts.growthAdded);
  };

  const editFields: EditFieldConfig[] = editing
    ? [
        { label: t.common.date, name: 'date', type: 'date', value: editing.date },
        { label: t.common.pondTank, name: 'pond', type: 'text', value: editing.pond },
        { label: t.common.species, name: 'species', type: 'text', value: editing.species },
        {
          label: t.growth.sampleCount,
          name: 'sampleCount',
          type: 'number',
          value: editing.sampleCount,
          step: '1',
        },
        {
          label: t.growth.avgWeightGrams,
          name: 'avgWeightGrams',
          type: 'number',
          value: editing.avgWeightGrams,
          step: '0.1',
        },
        {
          label: t.growth.totalFishCountOpt,
          name: 'totalFishCount',
          type: 'number',
          value: editing.totalFishCount ?? '',
          step: '1',
        },
        { label: t.common.notes, name: 'notes', type: 'textarea', value: editing.notes },
      ]
    : [];

  const handleExport = (format: 'pdf' | 'excel') => {
    if (tableRows.length === 0) {
      onNotify(t.toasts.noDataExport, 'danger');
      return;
    }
    const headers = [
      t.common.date,
      t.common.pondTank,
      t.common.species,
      t.growth.colSampleQty,
      t.growth.colAvgGrams,
      t.growth.colAvgKg,
      t.growth.colEstBiomass,
      t.common.notes,
    ];
    const rows = tableRows.map((s) => {
      const fishCount = s.totalFishCount ?? (summary.fishCount > 0 ? summary.fishCount : null);
      const biomass = fishCount ? ((fishCount * s.avgWeightGrams) / 1000).toFixed(2) : '-';
      return [
        s.date,
        s.pond,
        s.species || '-',
        s.sampleCount,
        s.avgWeightGrams.toFixed(1),
        (s.avgWeightGrams / 1000).toFixed(3),
        biomass,
        s.notes || '-',
      ];
    });
    if (format === 'pdf') {
      exportRowsAsPrintableHTML('Fish_Growth_FCR_Records', headers, rows);
      onNotify(t.toasts.pdfReady);
    } else {
      exportRowsAsExcel('Fish_Growth_FCR_Records', headers, rows);
      onNotify(t.toasts.excelReady);
    }
  };

  return (
    <div className="space-y-6">
      <datalist id="growth-pond-names">
        {pondOptions.map((pn) => (
          <option key={pn} value={pn} />
        ))}
      </datalist>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d5deda] bg-white px-5 py-3.5">
        <label htmlFor="growth-pond-filter" className="text-sm font-medium text-[#13221f]">
          {t.growth.pondFilterLabel}
        </label>
        <select
          id="growth-pond-filter"
          value={pondFilter}
          onChange={(e) => setPondFilter(e.target.value)}
          className="w-full max-w-xs rounded-xl border border-[#ccd7d2] bg-white px-3 py-2 text-sm text-[#13221f] focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
        >
          <option value="">{t.growth.allPonds}</option>
          {pondOptions.map((pn) => (
            <option key={pn} value={pn}>
              {pn}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t.growth.kpiAvgWeight}
          value={
            summary.latestAvgGrams !== null
              ? `${summary.latestAvgGrams.toFixed(1)} g`
              : '—'
          }
          subtext={
            summary.latestAvgGrams !== null
              ? `${(summary.latestAvgGrams / 1000).toFixed(3)} ${tStatus('kg')}`
              : undefined
          }
        />
        <StatCard
          label={t.growth.kpiAdg}
          value={
            summary.adgGramsPerDay !== null
              ? `${summary.adgGramsPerDay.toFixed(2)} g/d`
              : '—'
          }
          subtext={summary.daysElapsed > 0 ? t.growth.kpiDaysSub(summary.daysElapsed) : undefined}
          tone={
            summary.adgGramsPerDay !== null && summary.adgGramsPerDay > 0
              ? 'positive'
              : summary.adgGramsPerDay !== null && summary.adgGramsPerDay < 0
                ? 'negative'
                : 'default'
          }
        />
        <StatCard
          label={t.growth.kpiBiomass}
          value={
            summary.currentBiomassKg !== null
              ? `${summary.currentBiomassKg.toFixed(1)} ${tStatus('kg')}`
              : '—'
          }
          subtext={
            summary.fishCount > 0
              ? t.growth.kpiFishSource(
                  summary.fishCount.toFixed(0),
                  sourceLabel(summary.fishCountSource)
                )
              : undefined
          }
        />
        <StatCard
          label={t.growth.kpiFcr}
          value={
            summary.fcr !== null
              ? `${summary.fcr.toFixed(2)}${fcrStatusText ? ` (${fcrStatusText})` : ''}`
              : '—'
          }
          subtext={
            summary.fcr !== null && summary.biomassGainKg !== null
              ? t.growth.fcrFeedSub(
                  summary.totalFeedKg.toFixed(1),
                  summary.biomassGainKg.toFixed(1)
                )
              : t.growth.fcrNeedTwoSamples
          }
          tone={fcrTone}
        />
      </div>

      <SectionPanel title={t.growth.harvestCalcTitle} description={t.growth.harvestCalcDesc}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
          <div>
            <label htmlFor="target-weight" className={`block ${fieldLabelClass}`}>
              {t.growth.targetWeightGrams}
            </label>
            <input
              id="target-weight"
              type="number"
              min="1"
              step="10"
              className={fieldInputClass}
              value={targetWeightGrams}
              onChange={(e) => setTargetWeightGrams(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="survival-pct" className={`block ${fieldLabelClass}`}>
              {t.growth.survivalRate}
            </label>
            <input
              id="survival-pct"
              type="number"
              min="1"
              max="100"
              step="1"
              className={fieldInputClass}
              value={survivalPct}
              onChange={(e) => setSurvivalPct(e.target.value)}
            />
          </div>
          <StatCard
            label={t.growth.expectedHarvestKg}
            value={
              expectedHarvestKg !== null
                ? `${expectedHarvestKg.toFixed(1)} ${tStatus('kg')}`
                : '—'
            }
            tone={expectedHarvestKg !== null ? 'positive' : 'default'}
          />
          <StatCard
            label={t.growth.estDaysToTarget}
            value={
              estDaysToTarget === null
                ? '—'
                : estDaysToTarget === 0
                  ? t.growth.targetReached
                  : `${estDaysToTarget} d`
            }
            subtext={estDaysToTarget === null ? t.growth.needAdgHint : undefined}
          />
        </div>
      </SectionPanel>

      <SectionPanel title={t.growth.trendTitle} description={t.growth.trendDesc}>
        <GrowthTrendChart samples={pondFilteredSamples} />
      </SectionPanel>

      <SectionPanel title={t.growth.addTitle} description={t.growth.addDesc}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
              <label className={fieldLabelClass}>{t.common.pondTank}</label>
              <input
                type="text"
                required
                list="growth-pond-names"
                className={fieldInputClass}
                value={pond}
                onChange={(e) => setPond(e.target.value)}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.common.species}</label>
              <input
                type="text"
                className={fieldInputClass}
                value={species}
                onChange={(e) => setSpecies(e.target.value)}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.growth.sampleCount}</label>
              <input
                type="number"
                step="1"
                min="1"
                required
                className={fieldInputClass}
                value={sampleCount}
                onChange={(e) => setSampleCount(e.target.value)}
                placeholder="e.g., 20"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.growth.avgWeightGrams}</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                className={fieldInputClass}
                value={avgWeightGrams}
                onChange={(e) => setAvgWeightGrams(e.target.value)}
                placeholder="e.g., 250"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>{t.growth.totalFishCountOpt}</label>
              <input
                type="number"
                step="1"
                min="1"
                className={fieldInputClass}
                value={totalFishCount}
                onChange={(e) => setTotalFishCount(e.target.value)}
                placeholder={t.growth.totalFishCountHint}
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
              placeholder={t.growth.notesPh}
            />
          </div>
          <button type="submit" className={primaryBtnClass}>
            {t.growth.submit}
          </button>
        </form>
      </SectionPanel>

      <SectionPanel title={t.growth.historyTitle}>
        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder={t.growth.allPonds}
          onExportPDF={() => handleExport('pdf')}
          onExportExcel={() => handleExport('excel')}
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d5deda] bg-[#f3f7f5] text-xs font-medium text-slate-600">
                <th className="px-3 py-2.5 whitespace-nowrap">{t.common.date}</th>
                <th className="px-3 py-2.5 whitespace-nowrap">{t.common.pondTank}</th>
                <th className="px-3 py-2.5 whitespace-nowrap">{t.common.species}</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">
                  {t.growth.colSampleQty}
                </th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">
                  {t.growth.colAvgGrams}
                </th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">{t.growth.colAvgKg}</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">
                  {t.growth.colEstBiomass}
                </th>
                <th className="px-3 py-2.5">{t.common.notes}</th>
                <th className="px-3 py-2.5 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece9]">
              {tableRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-sm text-slate-500">
                    {t.growth.empty}
                  </td>
                </tr>
              ) : (
                tableRows.map((s) => {
                  const rowCount =
                    s.totalFishCount ?? (summary.fishCount > 0 ? summary.fishCount : null);
                  const rowBiomass = rowCount ? (rowCount * s.avgWeightGrams) / 1000 : null;
                  return (
                    <tr key={s.id} className="hover:bg-[#f2f6f4]">
                      <td className="px-3 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap">
                        {s.date}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-900 whitespace-nowrap">
                        {s.pond}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">
                        {s.species || '-'}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                        {s.sampleCount}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums">
                        {s.avgWeightGrams.toFixed(1)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-slate-600">
                        {(s.avgWeightGrams / 1000).toFixed(3)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs font-medium tabular-nums text-teal-700">
                        {rowBiomass !== null ? rowBiomass.toFixed(1) : '-'}
                      </td>
                      <td className="px-3 py-2.5 text-slate-500">{s.notes || '-'}</td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditing(s)}
                            className={smallEditBtnClass}
                          >
                            {t.common.edit}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(s.id)}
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
        title={t.growth.editTitle}
        fields={editFields}
        onClose={() => setEditing(null)}
        onSave={(vals) => {
          if (!editing) return;
          onUpdate({
            ...editing,
            date: vals.date,
            pond: vals.pond.trim(),
            species: (vals.species || '').trim(),
            sampleCount: parseInt(vals.sampleCount, 10) || 1,
            avgWeightGrams: parseFloat(vals.avgWeightGrams) || 0,
            totalFishCount:
              vals.totalFishCount === '' ? null : parseInt(vals.totalFishCount, 10) || null,
            notes: (vals.notes || '').trim(),
          });
          setEditing(null);
          onNotify(t.toasts.growthUpdated);
        }}
      />
    </div>
  );
}
