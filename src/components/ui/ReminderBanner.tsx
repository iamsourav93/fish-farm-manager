import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Droplets,
  Stethoscope,
  Utensils,
  X,
} from 'lucide-react';
import type { FarmData, TabId } from '../../types/farm';
import { useLanguage } from '../../i18n/LanguageContext';
import { getUpcomingReminders, type FarmReminder } from '../../utils/calculations';

interface ReminderBannerProps {
  data: FarmData;
  onNavigateTab?: (tab: TabId) => void;
}

export function ReminderBanner({ data, onNavigateTab }: ReminderBannerProps) {
  const { t } = useLanguage();
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const reminders = useMemo(() => getUpcomingReminders(data), [data]);

  if (dismissed || reminders.length === 0) {
    return null;
  }

  const hasDanger = reminders.some((r) => r.severity === 'danger');
  const hasWarning = reminders.some((r) => r.severity === 'warning');

  const containerStyle = hasDanger
    ? 'border-red-200 bg-red-50/80'
    : hasWarning
      ? 'border-amber-200 bg-amber-50/80'
      : 'border-teal-200 bg-teal-50/80';

  const headerIconColor = hasDanger
    ? 'text-red-700'
    : hasWarning
      ? 'text-amber-700'
      : 'text-teal-700';

  const titleColor = hasDanger
    ? 'text-red-900'
    : hasWarning
      ? 'text-amber-900'
      : 'text-teal-900';

  const visibleReminders = expanded ? reminders : reminders.slice(0, 3);

  const formatReminderText = (r: FarmReminder): string => {
    switch (r.kind) {
      case 'lease_expired':
        return t.reminders.leaseExpired(r.label, r.date ?? '-', r.days ?? 0);
      case 'lease_expiring':
        if ((r.days ?? 0) === 0) {
          return t.reminders.leaseExpiringToday(r.label, r.date ?? '-');
        }
        return t.reminders.leaseExpiring(r.label, r.date ?? '-', r.days ?? 0);
      case 'routine_check_overdue':
        return t.reminders.routineOverdue(r.date ?? '-', r.days ?? 0);
      case 'routine_check_missing':
        return t.reminders.routineMissing;
      case 'water_check_overdue':
        return t.reminders.waterOverdue(r.date ?? '-', r.days ?? 0);
      case 'feed_stock_low':
        return t.reminders.feedLow(r.label, String(r.days ?? 0));
      case 'feed_stock_out':
        return t.reminders.feedOut(r.label);
    }
  };

  const getReminderIcon = (r: FarmReminder) => {
    const iconColor =
      r.severity === 'danger'
        ? 'text-red-600'
        : r.severity === 'warning'
          ? 'text-amber-600'
          : 'text-teal-700';
    if (r.targetTab === 'lease') return <CalendarClock className={`h-4 w-4 shrink-0 ${iconColor}`} />;
    if (r.targetTab === 'water') return <Droplets className={`h-4 w-4 shrink-0 ${iconColor}`} />;
    if (r.targetTab === 'feeding') return <Utensils className={`h-4 w-4 shrink-0 ${iconColor}`} />;
    return <Stethoscope className={`h-4 w-4 shrink-0 ${iconColor}`} />;
  };

  const getActionLabel = (r: FarmReminder): string => {
    if (r.targetTab === 'lease') return t.reminders.viewLease;
    if (r.targetTab === 'water') return t.reminders.viewWater;
    if (r.targetTab === 'feeding') return t.reminders.viewFeeding;
    return t.reminders.viewHealth;
  };

  return (
    <div
      role="region"
      aria-label={t.reminders.bannerTitle(reminders.length)}
      className={`no-print rounded-xl border ${containerStyle} px-4 py-3.5 sm:px-5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className={`h-4 w-4 shrink-0 ${headerIconColor}`} />
          <h3 className={`text-sm font-semibold ${titleColor}`}>
            {t.reminders.bannerTitle(reminders.length)}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {reminders.length > 3 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-700 hover:bg-white/70"
            >
              {expanded ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  {t.reminders.showLess}
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  {t.reminders.showAll(reminders.length)}
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label={t.reminders.dismiss}
            className="rounded-md p-1 text-slate-500 transition-colors hover:bg-white/70 hover:text-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <ul className="mt-2.5 divide-y divide-slate-900/5">
        {visibleReminders.map((r) => (
          <li
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-2 text-xs sm:text-sm"
          >
            <div className="flex items-start gap-2.5 text-slate-800">
              <span className="mt-0.5">{getReminderIcon(r)}</span>
              <span>{formatReminderText(r)}</span>
            </div>

            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab(r.targetTab)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300/80 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {getActionLabel(r)}
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
