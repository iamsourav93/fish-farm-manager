import type { FarmData } from '../types/farm';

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

export function getFinancialSummary(data: FarmData) {
  const salesIncome = data.sales.reduce((sum, s) => sum + (s.total || 0), 0);
  const investmentReceived = data.investments.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
  const manualCashIn = data.cashTransactions
    .filter((t) => t.type === 'Cash In')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const leaseCost = data.lease.reduce((sum, l) => sum + (l.cost || 0), 0);
  const inventoryCost = data.inventory.reduce((sum, i) => sum + (i.price || 0), 0);
  const feedingCost = data.feeding.reduce((sum, f) => sum + (f.cost || 0), 0);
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

  const totalCashIn = salesIncome + investmentReceived + manualCashIn;
  const totalCashOut =
    leaseCost +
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
    investmentReceived,
    manualCashIn,
    leaseCost,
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
