import type { FarmData, LeaseRecord, PaymentStatus, SaleRecord } from '../types/farm';

export function formatBDT(value: number): string {
  return `৳${(Number.isFinite(value) ? value : 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getInventoryTotals(data: FarmData) {
  const totalFishPieces = data.inventory.reduce((sum, item) => sum + (item.quantityPc || 0), 0);
  const totalFishKg = data.inventory.reduce((sum, item) => sum + (item.quantityKg || 0), 0);
  const totalDeadCount = data.mortality.reduce((sum, m) => sum + (m.count || 0), 0);
  const totalDeadWeight = data.mortality.reduce((sum, m) => sum + (m.weight || 0), 0);

  return {
    totalFishPieces,
    totalFishKg,
    totalDeadCount,
    totalDeadWeight,
    liveFishPieces: Math.max(0, totalFishPieces - totalDeadCount),
    liveFishKg: Math.max(0, totalFishKg - totalDeadWeight),
    mortalityRate: totalFishPieces > 0 ? (totalDeadCount / totalFishPieces) * 100 : 0,
  };
}

export function getPaidAndDue(
  total: number,
  paidAmount: number | undefined,
  status: PaymentStatus
): { total: number; paid: number; due: number } {
  const safeTotal = Number.isFinite(total) ? Math.max(0, total) : 0;
  let paid: number;
  if (paidAmount !== undefined && Number.isFinite(paidAmount)) {
    paid = Math.max(0, Math.min(safeTotal, paidAmount));
  } else {
    paid = status === 'Paid' ? safeTotal : 0;
  }
  const due = Math.max(0, safeTotal - paid);
  return { total: safeTotal, paid, due };
}

export function derivePaymentStatus(total: number, paid: number): PaymentStatus {
  const safeTotal = Math.max(0, total);
  const safePaid = Math.max(0, paid);
  if (safePaid >= safeTotal && safeTotal > 0) return 'Paid';
  if (safePaid <= 0) return 'Pending';
  return 'Partial';
}

export function getFinancialSummary(data: FarmData) {
  const salesIncome = data.sales.reduce((sum, s) => sum + (s.total || 0), 0);
  const salesCashIn = data.sales.reduce(
    (sum, s) => sum + getPaidAndDue(s.total, s.paidAmount, s.payment).paid,
    0
  );
  const salesDueTotal = Math.max(0, salesIncome - salesCashIn);

  const investmentReceived = data.investments.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
  const manualCashIn = data.cashTransactions
    .filter((t) => t.type === 'Cash In')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const leaseCost = data.lease.reduce((sum, l) => sum + (l.cost || 0), 0);
  const leaseCashOut = data.lease.reduce(
    (sum, l) => sum + getPaidAndDue(l.cost, l.paidAmount, l.paymentStatus).paid,
    0
  );
  const leaseDueTotal = Math.max(0, leaseCost - leaseCashOut);

  const inventoryCost = data.inventory.reduce((sum, i) => sum + (i.price || 0), 0);
  const feedingCost =
    data.feeding.reduce((sum, f) => sum + (f.cost || 0), 0) +
    data.feedPurchases.reduce((sum, fp) => sum + (fp.cost || 0), 0);
  const healthCost = data.health.reduce((sum, h) => sum + (h.cost || 0), 0);
  const mortalityCost = data.mortality.reduce((sum, m) => sum + (m.cost || 0), 0);
  const otherExpenses = data.expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const equipmentCost = data.equipment.reduce((sum, eq) => sum + (eq.cost || 0), 0);
  const manualCashOut = data.cashTransactions
    .filter((t) => t.type === 'Cash Out')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  // Matches original Fish Farm Manager business logic: mortality cost is subtracted as loss recovery
  const totalOperatingExpenses =
    inventoryCost + feedingCost + healthCost + equipmentCost + otherExpenses - mortalityCost;
  const netProfit = salesIncome - totalOperatingExpenses;

  // Cash basis: Pending/Partial amounts only hit Cash in Hand once actually paid/collected
  const totalCashIn = salesCashIn + investmentReceived + manualCashIn;
  const totalCashOut =
    leaseCashOut +
    inventoryCost +
    feedingCost +
    healthCost +
    otherExpenses +
    equipmentCost +
    manualCashOut -
    mortalityCost;
  const currentCashBalance = totalCashIn - totalCashOut;

  return {
    salesIncome,
    salesCashIn,
    salesDueTotal,
    investmentReceived,
    manualCashIn,
    leaseCost,
    leaseCashOut,
    leaseDueTotal,
    inventoryCost,
    feedingCost,
    healthCost,
    mortalityCost,
    otherExpenses,
    equipmentCost,
    manualCashOut,
    totalOperatingExpenses,
    netProfit,
    totalCashIn,
    totalCashOut,
    currentCashBalance,
  };
}

export function getRecentActivities(data: FarmData, limit = 10) {
  const activities = [
    ...data.lease.map((l) => ({
      date: l.startDate,
      type: 'Lease',
      desc: `Leased ${l.pondName} (${l.pondArea}) - ${formatBDT(l.cost)}`,
    })),
    ...data.inventory.map((i) => {
      const parts = [
        i.quantityKg > 0 ? `${i.quantityKg} kg` : '',
        i.quantityPc > 0 ? `${i.quantityPc} pc` : '',
      ].filter(Boolean);
      return {
        date: i.date,
        type: 'Inventory',
        desc: `Added ${parts.join(' / ') || '0'} ${i.species}`,
      };
    }),
    ...data.investments.map((inv) => ({
      date: inv.date,
      type: 'Investment',
      desc: `Investment - ${formatBDT(inv.totalAmount)}`,
    })),
    ...data.sales.map((s) => ({
      date: s.date,
      type: 'Sale',
      desc: `Sold to ${s.customer} - ${formatBDT(s.total)}`,
    })),
    ...data.health.map((h) => ({
      date: h.date,
      type: 'Health',
      desc: `${h.type} - ${h.pond}`,
    })),
  ];

  return activities
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);
}

export function getSpeciesInventorySummary(data: FarmData) {
  const map: Record<string, { species: string; totalKg: number; totalPc: number; totalCost: number }> = {};
  data.inventory.forEach((item) => {
    const key = item.species.trim() || 'Unknown';
    if (!map[key]) {
      map[key] = { species: key, totalKg: 0, totalPc: 0, totalCost: 0 };
    }
    map[key].totalKg += item.quantityKg || 0;
    map[key].totalPc += item.quantityPc || 0;
    map[key].totalCost += item.price || 0;
  });
  return Object.values(map);
}

export function getMonthlyFinancialSeries(data: FarmData) {
  const salesByMonth: Record<string, number> = {};
  const expensesByMonth: Record<string, number> = {};

  data.sales.forEach((sale) => {
    const month = sale.date.substring(0, 7);
    if (month) salesByMonth[month] = (salesByMonth[month] || 0) + sale.total;
  });

  data.expenses.forEach((exp) => {
    const month = (exp.month || exp.date).substring(0, 7);
    if (month) expensesByMonth[month] = (expensesByMonth[month] || 0) + exp.amount;
  });

  const months = Array.from(
    new Set([...Object.keys(salesByMonth), ...Object.keys(expensesByMonth)])
  )
    .sort()
    .slice(-6);

  return {
    months,
    sales: months.map((m) => salesByMonth[m] || 0),
    expenses: months.map((m) => expensesByMonth[m] || 0),
    profit: months.map((m) => (salesByMonth[m] || 0) - (expensesByMonth[m] || 0)),
  };
}

export function getInvestorTotals(data: FarmData) {
  const totals: Record<number, number> = {};
  data.investors.forEach((inv) => {
    totals[inv.id] = 0;
  });

  let grandTotal = 0;
  data.investments.forEach((entry) => {
    grandTotal += entry.totalAmount || 0;
    Object.entries(entry.amounts).forEach(([idStr, amount]) => {
      const id = Number(idStr);
      if (totals[id] !== undefined) {
        totals[id] += amount || 0;
      }
    });
  });

  return { totals, grandTotal };
}

export interface InvestorProfitShare {
  investorId: number;
  investorName: string;
  invested: number;
  ownershipPct: number;
  profitShare: number;
  paidOut: number;
  remaining: number;
}

export function getInvestorProfitShares(
  data: FarmData,
  distributableProfit: number
): {
  shares: InvestorProfitShare[];
  grandInvested: number;
  totalAllocated: number;
  totalPaidOut: number;
  totalRemaining: number;
} {
  const { totals, grandTotal } = getInvestorTotals(data);
  const paidByInvestor: Record<number, number> = {};
  data.profitPayouts.forEach((p) => {
    paidByInvestor[p.investorId] = (paidByInvestor[p.investorId] || 0) + (p.amount || 0);
  });

  const shares: InvestorProfitShare[] = data.investors.map((inv) => {
    const invested = totals[inv.id] || 0;
    const ownershipPct = grandTotal > 0 ? (invested / grandTotal) * 100 : 0;
    const profitShare = distributableProfit * (ownershipPct / 100);
    const paidOut = paidByInvestor[inv.id] || 0;
    return {
      investorId: inv.id,
      investorName: inv.name,
      invested,
      ownershipPct,
      profitShare,
      paidOut,
      remaining: profitShare - paidOut,
    };
  });

  const totalAllocated = shares.reduce((sum, s) => sum + s.profitShare, 0);
  const totalPaidOut = data.profitPayouts.reduce((sum, p) => sum + (p.amount || 0), 0);
  return {
    shares,
    grandInvested: grandTotal,
    totalAllocated,
    totalPaidOut,
    totalRemaining: distributableProfit - totalPaidOut,
  };
}

function normalizeDateKey(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
  if (/^\d{4}-\d{2}$/.test(trimmed)) return `${trimmed}-01`;
  return '';
}

function isInDateRange(rawDate: string | undefined, fromDate: string, toDate: string): boolean {
  if (!fromDate && !toDate) return true;
  const d = normalizeDateKey(rawDate);
  if (!d) return false;
  if (fromDate && d < fromDate) return false;
  if (toDate && d > toDate) return false;
  return true;
}

export function filterFarmDataByDateRange(
  data: FarmData,
  fromDate: string,
  toDate: string
): FarmData {
  if (!fromDate && !toDate) return data;
  return {
    ...data,
    lease: data.lease.filter((r) => isInDateRange(r.startDate, fromDate, toDate)),
    inventory: data.inventory.filter((r) => isInDateRange(r.date, fromDate, toDate)),
    feeding: data.feeding.filter((r) => isInDateRange(r.date, fromDate, toDate)),
    feedPurchases: data.feedPurchases.filter((r) => isInDateRange(r.date, fromDate, toDate)),
    growthSamples: data.growthSamples.filter((r) => isInDateRange(r.date, fromDate, toDate)),
    water: data.water.filter((r) => isInDateRange(r.date, fromDate, toDate)),
    health: data.health.filter((r) => isInDateRange(r.date, fromDate, toDate)),
    mortality: data.mortality.filter((r) => isInDateRange(r.date, fromDate, toDate)),
    expenses: data.expenses.filter((r) => isInDateRange(r.date || r.month, fromDate, toDate)),
    investments: data.investments.filter((r) => isInDateRange(r.date, fromDate, toDate)),
    cashTransactions: data.cashTransactions.filter((r) => isInDateRange(r.date, fromDate, toDate)),
    sales: data.sales.filter((r) => isInDateRange(r.date, fromDate, toDate)),
    equipment: data.equipment.filter((r) => isInDateRange(r.date, fromDate, toDate)),
  };
}

export function countDateScopedRecords(data: FarmData): number {
  return (
    data.lease.length +
    data.inventory.length +
    data.feeding.length +
    data.feedPurchases.length +
    data.growthSamples.length +
    data.water.length +
    data.health.length +
    data.mortality.length +
    data.expenses.length +
    data.investments.length +
    data.cashTransactions.length +
    data.sales.length +
    data.equipment.length
  );
}

export type SummaryGranularity = 'monthly' | 'yearly';

export interface PeriodSummaryRow {
  period: string;
  sales: number;
  inventoryCost: number;
  feedingCost: number;
  healthCost: number;
  equipmentCost: number;
  otherExpenses: number;
  mortalityCost: number;
  operatingExpenses: number;
  profit: number;
  investment: number;
  leaseCost: number;
  manualCashIn: number;
  manualCashOut: number;
  netCashFlow: number;
  recordCount: number;
}

export function getPeriodFinancialSummary(
  data: FarmData,
  granularity: SummaryGranularity
): PeriodSummaryRow[] {
  const map: Record<string, PeriodSummaryRow> = {};
  const sliceLen = granularity === 'yearly' ? 4 : 7;

  const ensureBucket = (rawDate: string | undefined): PeriodSummaryRow | null => {
    const normalized = normalizeDateKey(rawDate);
    if (!normalized) return null;
    const key = normalized.slice(0, sliceLen);
    if (!map[key]) {
      map[key] = {
        period: key,
        sales: 0,
        inventoryCost: 0,
        feedingCost: 0,
        healthCost: 0,
        equipmentCost: 0,
        otherExpenses: 0,
        mortalityCost: 0,
        operatingExpenses: 0,
        profit: 0,
        investment: 0,
        leaseCost: 0,
        manualCashIn: 0,
        manualCashOut: 0,
        netCashFlow: 0,
        recordCount: 0,
      };
    }
    return map[key];
  };

  data.sales.forEach((s) => {
    const b = ensureBucket(s.date);
    if (b) {
      b.sales += s.total || 0;
      b.recordCount += 1;
    }
  });
  data.inventory.forEach((i) => {
    const b = ensureBucket(i.date);
    if (b) {
      b.inventoryCost += i.price || 0;
      b.recordCount += 1;
    }
  });
  data.feeding.forEach((f) => {
    const b = ensureBucket(f.date);
    if (b) {
      b.feedingCost += f.cost || 0;
      b.recordCount += 1;
    }
  });
  data.feedPurchases.forEach((fp) => {
    const b = ensureBucket(fp.date);
    if (b) {
      b.feedingCost += fp.cost || 0;
      b.recordCount += 1;
    }
  });
  data.health.forEach((h) => {
    const b = ensureBucket(h.date);
    if (b) {
      b.healthCost += h.cost || 0;
      b.recordCount += 1;
    }
  });
  data.equipment.forEach((eq) => {
    const b = ensureBucket(eq.date);
    if (b) {
      b.equipmentCost += eq.cost || 0;
      b.recordCount += 1;
    }
  });
  data.expenses.forEach((e) => {
    const b = ensureBucket(e.date || e.month);
    if (b) {
      b.otherExpenses += e.amount || 0;
      b.recordCount += 1;
    }
  });
  data.mortality.forEach((m) => {
    const b = ensureBucket(m.date);
    if (b) {
      b.mortalityCost += m.cost || 0;
      b.recordCount += 1;
    }
  });
  data.investments.forEach((inv) => {
    const b = ensureBucket(inv.date);
    if (b) {
      b.investment += inv.totalAmount || 0;
      b.recordCount += 1;
    }
  });
  data.lease.forEach((l) => {
    const b = ensureBucket(l.startDate);
    if (b) {
      b.leaseCost += l.cost || 0;
      b.recordCount += 1;
    }
  });
  data.cashTransactions.forEach((tx) => {
    const b = ensureBucket(tx.date);
    if (b) {
      if (tx.type === 'Cash In') b.manualCashIn += tx.amount || 0;
      else b.manualCashOut += tx.amount || 0;
      b.recordCount += 1;
    }
  });

  return Object.values(map)
    .map((b) => {
      const operatingExpenses =
        b.inventoryCost +
        b.feedingCost +
        b.healthCost +
        b.equipmentCost +
        b.otherExpenses -
        b.mortalityCost;
      const profit = b.sales - operatingExpenses;
      const cashIn = b.sales + b.investment + b.manualCashIn;
      const cashOut = operatingExpenses + b.leaseCost + b.manualCashOut;
      return {
        ...b,
        operatingExpenses,
        profit,
        netCashFlow: cashIn - cashOut,
      };
    })
    .sort((a, b) => a.period.localeCompare(b.period));
}

export type ReminderKind =
  | 'lease_expired'
  | 'lease_expiring'
  | 'routine_check_overdue'
  | 'routine_check_missing'
  | 'water_check_overdue'
  | 'feed_stock_low'
  | 'feed_stock_out';

export type ReminderSeverity = 'danger' | 'warning' | 'info';

export interface FarmReminder {
  id: string;
  kind: ReminderKind;
  severity: ReminderSeverity;
  targetTab: 'lease' | 'health' | 'water' | 'feeding';
  label: string;
  date?: string;
  days?: number;
}

function parseLocalDate(dateStr: string): Date | null {
  const normalized = normalizeDateKey(dateStr);
  if (!normalized) return null;
  const [y, m, d] = normalized.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function getLocalToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function getTodayISO(): string {
  const d = getLocalToday();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getUpcomingReminders(data: FarmData): FarmReminder[] {
  const today = getLocalToday();
  const msPerDay = 86_400_000;
  const reminders: FarmReminder[] = [];

  // 1. Lease end date reminders (expired or expiring within 60 days)
  data.lease.forEach((lease) => {
    const endDate = parseLocalDate(lease.endDate);
    if (!endDate) return;
    const diffDays = Math.round((endDate.getTime() - today.getTime()) / msPerDay);
    if (diffDays < 0) {
      reminders.push({
        id: `lease-exp-${lease.id}`,
        kind: 'lease_expired',
        severity: 'danger',
        targetTab: 'lease',
        label: lease.pondName,
        date: lease.endDate,
        days: Math.abs(diffDays),
      });
    } else if (diffDays <= 60) {
      reminders.push({
        id: `lease-soon-${lease.id}`,
        kind: 'lease_expiring',
        severity: diffDays <= 15 ? 'danger' : 'warning',
        targetTab: 'lease',
        label: lease.pondName,
        date: lease.endDate,
        days: diffDays,
      });
    }
  });

  // 2. Routine health check reminders (threshold: 30 days)
  const activePonds = data.ponds.filter((p) => p.status === 'Active');
  const routineChecks = data.health
    .filter((h) => h.type === 'Routine Check')
    .sort((a, b) => normalizeDateKey(b.date).localeCompare(normalizeDateKey(a.date)));

  if (activePonds.length > 0 || data.inventory.length > 0 || routineChecks.length > 0) {
    if (routineChecks.length === 0) {
      reminders.push({
        id: 'health-routine-missing',
        kind: 'routine_check_missing',
        severity: 'info',
        targetTab: 'health',
        label: activePonds.map((p) => p.name).join(', '),
      });
    } else {
      const latestCheckDate = parseLocalDate(routineChecks[0].date);
      if (latestCheckDate) {
        const daysSince = Math.round((today.getTime() - latestCheckDate.getTime()) / msPerDay);
        if (daysSince >= 30) {
          reminders.push({
            id: 'health-routine-overdue',
            kind: 'routine_check_overdue',
            severity: daysSince >= 45 ? 'warning' : 'info',
            targetTab: 'health',
            label: routineChecks[0].pond,
            date: routineChecks[0].date,
            days: daysSince,
          });
        }
      }
    }
  }

  // 3. Water quality routine test reminder (threshold: 14 days if water testing is used)
  if (data.water.length > 0) {
    const sortedWater = [...data.water].sort((a, b) =>
      normalizeDateKey(b.date).localeCompare(normalizeDateKey(a.date))
    );
    const latestWaterDate = parseLocalDate(sortedWater[0].date);
    if (latestWaterDate) {
      const daysSince = Math.round((today.getTime() - latestWaterDate.getTime()) / msPerDay);
      if (daysSince >= 14) {
        reminders.push({
          id: 'water-check-overdue',
          kind: 'water_check_overdue',
          severity: daysSince >= 30 ? 'warning' : 'info',
          targetTab: 'water',
          label: '',
          date: sortedWater[0].date,
          days: daysSince,
        });
      }
    }
  }

  // 4. Low feed stock reminders (only when godown purchases exist)
  const feedStock = getFeedStockSummary(data);
  feedStock.items.forEach((item) => {
    if (item.purchasedKg <= 0) return;
    if (item.status === 'out') {
      reminders.push({
        id: `feed-out-${item.key}`,
        kind: 'feed_stock_out',
        severity: 'danger',
        targetTab: 'feeding',
        label: item.feedType,
        days: Math.round(item.remainingKg * 10) / 10,
      });
    } else if (item.status === 'low') {
      reminders.push({
        id: `feed-low-${item.key}`,
        kind: 'feed_stock_low',
        severity: 'warning',
        targetTab: 'feeding',
        label: item.feedType,
        days: Math.round(item.remainingKg * 10) / 10,
      });
    }
  });

  const severityRank: Record<ReminderSeverity, number> = { danger: 0, warning: 1, info: 2 };
  return reminders.sort((a, b) => {
    const diff = severityRank[a.severity] - severityRank[b.severity];
    if (diff !== 0) return diff;
    return (a.days ?? 999) - (b.days ?? 999);
  });
}

export interface FeedStockItem {
  key: string;
  feedType: string;
  purchasedKg: number;
  usedKg: number;
  remainingKg: number;
  totalPurchaseCost: number;
  avgCostPerKg: number;
  status: 'ok' | 'low' | 'out';
}

export function getFeedStockSummary(data: FarmData): {
  items: FeedStockItem[];
  thresholdKg: number;
  totalPurchasedKg: number;
  totalUsedKg: number;
  totalRemainingKg: number;
  totalPurchaseCost: number;
  lowStockCount: number;
  outOfStockCount: number;
} {
  const thresholdKg =
    Number.isFinite(data.feedLowStockThresholdKg) && data.feedLowStockThresholdKg >= 0
      ? data.feedLowStockThresholdKg
      : 50;
  const map: Record<
    string,
    { feedType: string; purchasedKg: number; usedKg: number; totalPurchaseCost: number }
  > = {};

  const ensureKey = (rawType: string) => {
    const label = rawType.trim() || 'General Feed';
    const key = label.toLowerCase();
    if (!map[key]) {
      map[key] = { feedType: label, purchasedKg: 0, usedKg: 0, totalPurchaseCost: 0 };
    }
    return key;
  };

  data.feedPurchases.forEach((p) => {
    const key = ensureKey(p.feedType);
    map[key].purchasedKg += p.quantityKg || 0;
    map[key].totalPurchaseCost += p.cost || 0;
  });

  data.feeding.forEach((f) => {
    const key = ensureKey(f.type);
    map[key].usedKg += f.amount || 0;
  });

  const items: FeedStockItem[] = Object.entries(map)
    .map(([key, entry]) => {
      const remainingKg = entry.purchasedKg - entry.usedKg;
      const status: 'ok' | 'low' | 'out' =
        remainingKg <= 0 ? 'out' : remainingKg <= thresholdKg ? 'low' : 'ok';
      return {
        key,
        feedType: entry.feedType,
        purchasedKg: entry.purchasedKg,
        usedKg: entry.usedKg,
        remainingKg,
        totalPurchaseCost: entry.totalPurchaseCost,
        avgCostPerKg: entry.purchasedKg > 0 ? entry.totalPurchaseCost / entry.purchasedKg : 0,
        status,
      };
    })
    .sort((a, b) => a.remainingKg - b.remainingKg);

  return {
    items,
    thresholdKg,
    totalPurchasedKg: items.reduce((s, i) => s + i.purchasedKg, 0),
    totalUsedKg: items.reduce((s, i) => s + i.usedKg, 0),
    totalRemainingKg: items.reduce((s, i) => s + i.remainingKg, 0),
    totalPurchaseCost: items.reduce((s, i) => s + i.totalPurchaseCost, 0),
    lowStockCount: items.filter((i) => i.status === 'low' && i.purchasedKg > 0).length,
    outOfStockCount: items.filter((i) => i.status === 'out' && i.purchasedKg > 0).length,
  };
}

export type FcrRating = 'excellent' | 'good' | 'high' | 'unknown';

export interface GrowthFcrSummary {
  sampleCount: number;
  firstSampleDate: string | null;
  latestSampleDate: string | null;
  firstAvgGrams: number | null;
  latestAvgGrams: number | null;
  daysElapsed: number;
  adgGramsPerDay: number | null;
  fishCount: number;
  fishCountSource: 'sample' | 'pond' | 'inventory' | 'none';
  totalFeedKg: number;
  currentBiomassKg: number | null;
  initialBiomassKg: number | null;
  biomassGainKg: number | null;
  fcr: number | null;
  fcrRating: FcrRating;
}

export function getGrowthAndFcrSummary(
  data: FarmData,
  pondFilter: string
): GrowthFcrSummary {
  const normalizedPond = pondFilter.trim().toLowerCase();
  const matchesPond = (name: string) =>
    !normalizedPond || name.trim().toLowerCase() === normalizedPond;

  const samples = [...data.growthSamples]
    .filter((s) => matchesPond(s.pond))
    .sort((a, b) => {
      const d = a.date.localeCompare(b.date);
      return d !== 0 ? d : a.id - b.id;
    });

  const totalFeedKg = data.feeding
    .filter((f) => matchesPond(f.pond))
    .reduce((sum, f) => sum + (f.amount || 0), 0);

  if (samples.length === 0) {
    return {
      sampleCount: 0,
      firstSampleDate: null,
      latestSampleDate: null,
      firstAvgGrams: null,
      latestAvgGrams: null,
      daysElapsed: 0,
      adgGramsPerDay: null,
      fishCount: 0,
      fishCountSource: 'none',
      totalFeedKg,
      currentBiomassKg: null,
      initialBiomassKg: null,
      biomassGainKg: null,
      fcr: null,
      fcrRating: 'unknown',
    };
  }

  const first = samples[0];
  const latest = samples[samples.length - 1];

  // Determine estimated fish count for biomass calculations
  let fishCount = 0;
  let fishCountSource: GrowthFcrSummary['fishCountSource'] = 'none';

  const latestWithCount = [...samples]
    .reverse()
    .find((s) => s.totalFishCount !== null && s.totalFishCount > 0);
  if (latestWithCount && latestWithCount.totalFishCount) {
    fishCount = latestWithCount.totalFishCount;
    fishCountSource = 'sample';
  } else if (normalizedPond) {
    const pondObj = data.ponds.find((p) => p.name.trim().toLowerCase() === normalizedPond);
    if (pondObj && pondObj.count && pondObj.count > 0) {
      fishCount = pondObj.count;
      fishCountSource = 'pond';
    }
  } else {
    const invTotals = getInventoryTotals(data);
    if (invTotals.liveFishPieces > 0) {
      fishCount = invTotals.liveFishPieces;
      fishCountSource = 'inventory';
    } else {
      const sumPonds = data.ponds.reduce((s, p) => s + (p.count || 0), 0);
      if (sumPonds > 0) {
        fishCount = sumPonds;
        fishCountSource = 'pond';
      }
    }
  }

  const firstDateObj = parseLocalDate(first.date);
  const latestDateObj = parseLocalDate(latest.date);
  const daysElapsed =
    firstDateObj && latestDateObj
      ? Math.max(0, Math.round((latestDateObj.getTime() - firstDateObj.getTime()) / 86_400_000))
      : 0;

  const adgGramsPerDay =
    samples.length >= 2 && daysElapsed > 0
      ? (latest.avgWeightGrams - first.avgWeightGrams) / daysElapsed
      : null;

  const currentBiomassKg =
    fishCount > 0 ? (latest.avgWeightGrams * fishCount) / 1000 : null;
  const initialBiomassKg =
    samples.length >= 2 && fishCount > 0 ? (first.avgWeightGrams * fishCount) / 1000 : null;
  const biomassGainKg =
    currentBiomassKg !== null && initialBiomassKg !== null
      ? currentBiomassKg - initialBiomassKg
      : null;

  const fcr =
    biomassGainKg !== null && biomassGainKg > 0 && totalFeedKg > 0
      ? totalFeedKg / biomassGainKg
      : null;

  let fcrRating: FcrRating = 'unknown';
  if (fcr !== null) {
    if (fcr <= 1.5) fcrRating = 'excellent';
    else if (fcr <= 2.0) fcrRating = 'good';
    else fcrRating = 'high';
  }

  return {
    sampleCount: samples.length,
    firstSampleDate: first.date,
    latestSampleDate: latest.date,
    firstAvgGrams: first.avgWeightGrams,
    latestAvgGrams: latest.avgWeightGrams,
    daysElapsed,
    adgGramsPerDay,
    fishCount,
    fishCountSource,
    totalFeedKg,
    currentBiomassKg,
    initialBiomassKg,
    biomassGainKg,
    fcr,
    fcrRating,
  };
}

export interface PondProfitRow {
  key: string;
  pondName: string;
  isUnassigned: boolean;
  livePc: number;
  liveKg: number;
  deadPc: number;
  deadKg: number;
  salesRevenue: number;
  inventoryCost: number;
  feedingCost: number;
  healthCost: number;
  leaseCost: number;
  mortalityRecovery: number;
  operatingExpenses: number;
  netProfit: number;
}

export function getPondWiseProfitReport(data: FarmData): PondProfitRow[] {
  const UNASSIGNED_KEY = '__unassigned__';
  const map: Record<string, PondProfitRow> = {};

  const ensurePond = (rawName?: string): PondProfitRow => {
    const trimmed = (rawName ?? '').trim();
    const key = trimmed ? trimmed.toLowerCase() : UNASSIGNED_KEY;
    if (!map[key]) {
      map[key] = {
        key,
        pondName: trimmed || '',
        isUnassigned: !trimmed,
        livePc: 0,
        liveKg: 0,
        deadPc: 0,
        deadKg: 0,
        salesRevenue: 0,
        inventoryCost: 0,
        feedingCost: 0,
        healthCost: 0,
        leaseCost: 0,
        mortalityRecovery: 0,
        operatingExpenses: 0,
        netProfit: 0,
      };
    }
    return map[key];
  };

  // Seed with configured ponds so active ponds always appear
  data.ponds.forEach((p) => {
    if (p.name.trim()) ensurePond(p.name);
  });

  data.inventory.forEach((i) => {
    const row = ensurePond(i.pond);
    row.livePc += i.quantityPc || 0;
    row.liveKg += i.quantityKg || 0;
    row.inventoryCost += i.price || 0;
  });

  data.mortality.forEach((m) => {
    const row = ensurePond(m.pond);
    row.deadPc += m.count || 0;
    row.deadKg += m.weight || 0;
    row.mortalityRecovery += m.cost || 0;
  });

  data.feeding.forEach((f) => {
    const row = ensurePond(f.pond);
    row.feedingCost += f.cost || 0;
  });

  data.health.forEach((h) => {
    const row = ensurePond(h.pond);
    row.healthCost += h.cost || 0;
  });

  data.lease.forEach((l) => {
    const row = ensurePond(l.pondName);
    row.leaseCost += l.cost || 0;
  });

  data.sales.forEach((s) => {
    const row = ensurePond(s.pond);
    row.salesRevenue += s.total || 0;
  });

  return Object.values(map)
    .map((r) => {
      const operatingExpenses =
        r.inventoryCost + r.feedingCost + r.healthCost - r.mortalityRecovery;
      return {
        ...r,
        livePc: Math.max(0, r.livePc - r.deadPc),
        liveKg: Math.max(0, r.liveKg - r.deadKg),
        operatingExpenses,
        netProfit: r.salesRevenue - operatingExpenses,
      };
    })
    .sort((a, b) => {
      if (a.isUnassigned !== b.isUnassigned) return a.isUnassigned ? 1 : -1;
      return a.pondName.localeCompare(b.pondName);
    });
}

export interface PartyDueRow {
  name: string;
  totalBilled: number;
  totalPaid: number;
  totalDue: number;
  pendingCount: number;
}

export function getCustomerDueSummary(sales: SaleRecord[]): PartyDueRow[] {
  const map: Record<string, PartyDueRow> = {};
  sales.forEach((s) => {
    const { total, paid, due } = getPaidAndDue(s.total, s.paidAmount, s.payment);
    if (due <= 0) return;
    const key = s.customer.trim().toLowerCase() || 'unknown';
    if (!map[key]) {
      map[key] = {
        name: s.customer.trim() || 'Unknown',
        totalBilled: 0,
        totalPaid: 0,
        totalDue: 0,
        pendingCount: 0,
      };
    }
    map[key].totalBilled += total;
    map[key].totalPaid += paid;
    map[key].totalDue += due;
    map[key].pendingCount += 1;
  });
  return Object.values(map).sort((a, b) => b.totalDue - a.totalDue);
}

export function getLeasorDueSummary(leases: LeaseRecord[]): PartyDueRow[] {
  const map: Record<string, PartyDueRow> = {};
  leases.forEach((l) => {
    const { total, paid, due } = getPaidAndDue(l.cost, l.paidAmount, l.paymentStatus);
    if (due <= 0) return;
    const name = l.leasorNames.length > 0 ? l.leasorNames.join(', ') : l.pondName || 'Unknown';
    const key = name.trim().toLowerCase();
    if (!map[key]) {
      map[key] = {
        name,
        totalBilled: 0,
        totalPaid: 0,
        totalDue: 0,
        pendingCount: 0,
      };
    }
    map[key].totalBilled += total;
    map[key].totalPaid += paid;
    map[key].totalDue += due;
    map[key].pendingCount += 1;
  });
  return Object.values(map).sort((a, b) => b.totalDue - a.totalDue);
}



