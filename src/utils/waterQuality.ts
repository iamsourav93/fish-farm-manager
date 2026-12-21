import type { WaterQualityRecord } from '../types/farm';

export type WaterMetricKey = 'ph' | 'oxygen' | 'ammonia' | 'temp';
export type WaterAlertSeverity = 'warning' | 'danger';
export type WaterDirection = 'low' | 'high';

export interface WaterMetricRule {
  key: WaterMetricKey;
  unit: string;
  safeMin: number | null;
  safeMax: number | null;
  rangeLabel: string;
  dangerMin?: number;
  dangerMax?: number;
}

export const WATER_METRIC_RULES: Record<WaterMetricKey, WaterMetricRule> = {
  ph: {
    key: 'ph',
    unit: '',
    safeMin: 6.5,
    safeMax: 8.5,
    rangeLabel: '6.5 – 8.5',
    dangerMin: 5.5,
    dangerMax: 9.2,
  },
  oxygen: {
    key: 'oxygen',
    unit: 'mg/L',
    safeMin: 5.0,
    safeMax: null,
    rangeLabel: '≥ 5.0 mg/L',
    dangerMin: 3.5,
  },
  ammonia: {
    key: 'ammonia',
    unit: 'mg/L',
    safeMin: null,
    safeMax: 0.05,
    rangeLabel: '≤ 0.05 mg/L',
    dangerMax: 0.25,
  },
  temp: {
    key: 'temp',
    unit: '°C',
    safeMin: 24,
    safeMax: 32,
    rangeLabel: '24 – 32 °C',
    dangerMin: 18,
    dangerMax: 35,
  },
};

export interface WaterMetricEvaluation {
  status: 'ok' | WaterAlertSeverity;
  direction?: WaterDirection;
}

export function evaluateWaterMetric(
  key: WaterMetricKey,
  value: number | null | undefined
): WaterMetricEvaluation {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return { status: 'ok' };
  }
  const rule = WATER_METRIC_RULES[key];

  if (rule.safeMin !== null && value < rule.safeMin) {
    const isDanger = rule.dangerMin !== undefined && value < rule.dangerMin;
    return { status: isDanger ? 'danger' : 'warning', direction: 'low' };
  }
  if (rule.safeMax !== null && value > rule.safeMax) {
    const isDanger = rule.dangerMax !== undefined && value > rule.dangerMax;
    return { status: isDanger ? 'danger' : 'warning', direction: 'high' };
  }
  return { status: 'ok' };
}

export interface WaterAlertItem {
  key: WaterMetricKey;
  value: number;
  unit: string;
  rangeLabel: string;
  severity: WaterAlertSeverity;
  direction: WaterDirection;
}

export function getWaterRecordAlerts(record: WaterQualityRecord): WaterAlertItem[] {
  const keys: WaterMetricKey[] = ['ph', 'oxygen', 'ammonia', 'temp'];
  const alerts: WaterAlertItem[] = [];

  keys.forEach((key) => {
    const val = record[key];
    if (val === null || val === undefined || !Number.isFinite(val)) return;
    const evaluation = evaluateWaterMetric(key, val);
    if (evaluation.status !== 'ok' && evaluation.direction) {
      const rule = WATER_METRIC_RULES[key];
      alerts.push({
        key,
        value: val,
        unit: rule.unit,
        rangeLabel: rule.rangeLabel,
        severity: evaluation.status,
        direction: evaluation.direction,
      });
    }
  });

  return alerts.sort((a, b) => (a.severity === 'danger' ? -1 : b.severity === 'danger' ? 1 : 0));
}

export function getLatestWaterRecord(records: WaterQualityRecord[]): WaterQualityRecord | null {
  if (records.length === 0) return null;
  return [...records].sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    if (dateDiff !== 0) return dateDiff;
    return b.id - a.id;
  })[0];
}
