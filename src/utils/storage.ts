import {
  createEmptyFarmData,
  type FarmData,
  type InventoryRecord,
  type LeaseRecord,
  type PondRecord,
} from '../types/farm';

export const STORAGE_KEY = 'fishFarmData';

function toFiniteNumber(val: unknown, fallback = 0): number {
  const num = typeof val === 'number' ? val : parseFloat(String(val ?? ''));
  return Number.isFinite(num) ? num : fallback;
}

function toNullableNumber(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const num = typeof val === 'number' ? val : parseFloat(String(val));
  return Number.isFinite(num) ? num : null;
}

export function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function getCurrentMonthISO(): string {
  return new Date().toISOString().slice(0, 7);
}

export function normalizeFarmData(raw: unknown): FarmData {
  const defaults = createEmptyFarmData();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return defaults;
  }

  const input = raw as Record<string, unknown>;
  const safeArray = <T>(val: unknown): T[] => (Array.isArray(val) ? (val as T[]) : []);

  const lease: LeaseRecord[] = safeArray<Partial<LeaseRecord>>(input.lease).map((item, idx) => ({
    id: typeof item.id === 'number' ? item.id : Date.now() + idx,
    startDate: String(item.startDate ?? ''),
    endDate: String(item.endDate ?? ''),
    pondName: String(item.pondName ?? ''),
    pondArea: String(item.pondArea ?? ''),
    contractPeriod: String(item.contractPeriod ?? ''),
    cost: toFiniteNumber(item.cost, 0),
    paidAmount:
      item.paidAmount !== undefined && Number.isFinite(Number(item.paidAmount))
        ? Math.max(0, Math.min(toFiniteNumber(item.cost, 0), toFiniteNumber(item.paidAmount, 0)))
        : item.paymentStatus === 'Pending' || item.paymentStatus === 'Partial'
          ? 0
          : toFiniteNumber(item.cost, 0),
    paymentStatus:
      item.paymentStatus === 'Pending' || item.paymentStatus === 'Partial'
        ? item.paymentStatus
        : 'Paid',
    leasorNames: Array.isArray(item.leasorNames)
      ? item.leasorNames.map(String).filter(Boolean)
      : item.leasorName
        ? [String(item.leasorName)]
        : [],
    leaseeNames: Array.isArray(item.leaseeNames)
      ? item.leaseeNames.map(String).filter(Boolean)
      : item.leaseeName
        ? [String(item.leaseeName)]
        : [],
    notes: String(item.notes ?? ''),
  }));

  const inventory: InventoryRecord[] = safeArray<Partial<InventoryRecord>>(input.inventory).map(
    (item, idx) => {
      const legacyQty = toFiniteNumber(item.quantity, 0);
      const quantityKg =
        item.quantityKg !== undefined
          ? toFiniteNumber(item.quantityKg, 0)
          : item.quantityUnit === 'kg'
            ? legacyQty
            : 0;
      const quantityPc =
        item.quantityPc !== undefined
          ? toFiniteNumber(item.quantityPc, 0)
          : item.quantityUnit === 'pieces'
            ? legacyQty
            : 0;

      return {
        id: typeof item.id === 'number' ? item.id : Date.now() + idx,
        date: String(item.date ?? ''),
        pond: item.pond ? String(item.pond).trim() : '',
        species: String(item.species ?? ''),
        quantityKg,
        quantityPc,
        price: toFiniteNumber(item.price, 0),
        vendor: String(item.vendor ?? ''),
        notes: String(item.notes ?? ''),
      };
    }
  );

  // Ensure legacy pond entries created without an id can be edited/deleted properly
  const ponds: PondRecord[] = safeArray<Partial<PondRecord>>(input.ponds).map((item, idx) => ({
    id: typeof item.id === 'number' ? item.id : Date.now() + 1000 + idx,
    name: String(item.name ?? ''),
    size: toNullableNumber(item.size),
    depth: toNullableNumber(item.depth),
    species: String(item.species ?? ''),
    count: toNullableNumber(item.count),
    status:
      item.status === 'Maintenance' || item.status === 'Empty' ? item.status : 'Active',
    notes: String(item.notes ?? ''),
  }));

  const expenses = safeArray<Record<string, unknown>>(input.expenses).map((item, idx) => {
    const date = String(item.date ?? '');
    return {
      id: typeof item.id === 'number' ? item.id : Date.now() + 2000 + idx,
      date,
      month: String(item.month ?? date.substring(0, 7)),
      category: String(item.category ?? ''),
      subCategory: String(item.subCategory ?? ''),
      amount: toFiniteNumber(item.amount, 0),
      notes: String(item.notes ?? ''),
    };
  });

  return {
    lease,
    inventory,
    feeding: safeArray<Record<string, unknown>>(input.feeding).map((item, idx) => ({
      id: typeof item.id === 'number' ? item.id : Date.now() + 3000 + idx,
      date: String(item.date ?? ''),
      pond: String(item.pond ?? ''),
      type: String(item.type ?? ''),
      amount: toFiniteNumber(item.amount, 0),
      cost: toNullableNumber(item.cost),
      time: String(item.time ?? ''),
      notes: String(item.notes ?? ''),
    })),
    feedPurchases: safeArray<Record<string, unknown>>(input.feedPurchases).map((item, idx) => ({
      id: typeof item.id === 'number' ? item.id : Date.now() + 3300 + idx,
      date: String(item.date ?? ''),
      feedType: String(item.feedType ?? ''),
      quantityKg: toFiniteNumber(item.quantityKg, 0),
      cost: toFiniteNumber(item.cost, 0),
      supplier: String(item.supplier ?? ''),
      notes: String(item.notes ?? ''),
    })),
    feedLowStockThresholdKg:
      typeof input.feedLowStockThresholdKg === 'number' &&
      Number.isFinite(input.feedLowStockThresholdKg) &&
      input.feedLowStockThresholdKg >= 0
        ? input.feedLowStockThresholdKg
        : 50,
    growthSamples: safeArray<Record<string, unknown>>(input.growthSamples).map((item, idx) => ({
      id: typeof item.id === 'number' ? item.id : Date.now() + 3600 + idx,
      date: String(item.date ?? ''),
      pond: String(item.pond ?? ''),
      species: String(item.species ?? ''),
      sampleCount: toFiniteNumber(item.sampleCount, 0),
      avgWeightGrams: toFiniteNumber(item.avgWeightGrams, 0),
      totalFishCount: toNullableNumber(item.totalFishCount),
      notes: String(item.notes ?? ''),
    })),
    water: safeArray<Record<string, unknown>>(input.water).map((item, idx) => ({
      id: typeof item.id === 'number' ? item.id : Date.now() + 4000 + idx,
      date: String(item.date ?? ''),
      ph: toNullableNumber(item.ph),
      temp: toNullableNumber(item.temp),
      oxygen: toNullableNumber(item.oxygen),
      ammonia: toNullableNumber(item.ammonia),
      tds: toNullableNumber(item.tds),
      transparency: toNullableNumber(item.transparency),
      alkalinity: toNullableNumber(item.alkalinity),
      ec: toNullableNumber(item.ec),
      salinity: toNullableNumber(item.salinity),
      notes: String(item.notes ?? ''),
    })),
    ponds,
    health: safeArray<Record<string, unknown>>(input.health).map((item, idx) => ({
      id: typeof item.id === 'number' ? item.id : Date.now() + 5000 + idx,
      date: String(item.date ?? ''),
      pond: String(item.pond ?? ''),
      type:
        item.type === 'Disease' || item.type === 'Mortality' || item.type === 'Treatment'
          ? item.type
          : 'Routine Check',
      count: toNullableNumber(item.count),
      treatment: String(item.treatment ?? ''),
      cost: toNullableNumber(item.cost),
      notes: String(item.notes ?? ''),
    })),
    mortality: safeArray<Record<string, unknown>>(input.mortality).map((item, idx) => ({
      id: typeof item.id === 'number' ? item.id : Date.now() + 6000 + idx,
      date: String(item.date ?? ''),
      pond: item.pond ? String(item.pond).trim() : '',
      count: toFiniteNumber(item.count, 0),
      weight: toFiniteNumber(item.weight, 0),
      species: String(item.species ?? ''),
      cost: toFiniteNumber(item.cost, 0),
      notes: String(item.notes ?? ''),
    })),
    expenseCategories: safeArray<string>(input.expenseCategories).map(String),
    expenses,
    investors: safeArray<Record<string, unknown>>(input.investors).map((item, idx) => ({
      id: typeof item.id === 'number' ? item.id : Date.now() + 7000 + idx,
      name: String(item.name ?? ''),
    })),
    investments: safeArray<Record<string, unknown>>(input.investments).map((item, idx) => {
      const amounts: Record<number, number> = {};
      if (item.amounts && typeof item.amounts === 'object') {
        Object.entries(item.amounts as Record<string, unknown>).forEach(([k, v]) => {
          const numKey = Number(k);
          if (Number.isFinite(numKey)) {
            amounts[numKey] = toFiniteNumber(v, 0);
          }
        });
      }
      const computedTotal = Object.values(amounts).reduce((sum, a) => sum + a, 0);
      return {
        id: typeof item.id === 'number' ? item.id : Date.now() + 8000 + idx,
        date: String(item.date ?? ''),
        amounts,
        totalAmount: toFiniteNumber(item.totalAmount, computedTotal),
        remarks: String(item.remarks ?? ''),
      };
    }),
    profitPayouts: safeArray<Record<string, unknown>>(input.profitPayouts).map((item, idx) => ({
      id: typeof item.id === 'number' ? item.id : Date.now() + 8500 + idx,
      date: String(item.date ?? ''),
      investorId: toFiniteNumber(item.investorId, 0),
      investorName: String(item.investorName ?? ''),
      amount: toFiniteNumber(item.amount, 0),
      paymentMethod:
        item.paymentMethod === 'Bank Transfer' ||
        item.paymentMethod === 'Mobile Banking' ||
        item.paymentMethod === 'Check'
          ? item.paymentMethod
          : 'Cash',
      period: String(item.period ?? ''),
      notes: String(item.notes ?? ''),
    })),
    cashTransactions: safeArray<Record<string, unknown>>(input.cashTransactions).map((item, idx) => ({
      id: typeof item.id === 'number' ? item.id : Date.now() + 9000 + idx,
      date: String(item.date ?? ''),
      type: item.type === 'Cash Out' ? 'Cash Out' : 'Cash In',
      category: String(item.category ?? ''),
      amount: toFiniteNumber(item.amount, 0),
      party: String(item.party ?? ''),
      paymentMethod:
        item.paymentMethod === 'Bank Transfer' ||
        item.paymentMethod === 'Mobile Banking' ||
        item.paymentMethod === 'Check'
          ? item.paymentMethod
          : 'Cash',
      description: String(item.description ?? ''),
    })),
    sales: safeArray<Record<string, unknown>>(input.sales).map((item, idx) => {
      const total = toFiniteNumber(item.total, 0);
      const payment: 'Paid' | 'Pending' | 'Partial' =
        item.payment === 'Pending' || item.payment === 'Partial' ? item.payment : 'Paid';
      const paidAmount =
        item.paidAmount !== undefined && Number.isFinite(Number(item.paidAmount))
          ? Math.max(0, Math.min(total, toFiniteNumber(item.paidAmount, 0)))
          : payment === 'Pending' || payment === 'Partial'
            ? 0
            : total;
      return {
        id: typeof item.id === 'number' ? item.id : Date.now() + 10000 + idx,
        date: String(item.date ?? ''),
        pond: item.pond ? String(item.pond).trim() : '',
        customer: String(item.customer ?? ''),
        contact: String(item.contact ?? ''),
        species: String(item.species ?? ''),
        quantity: toFiniteNumber(item.quantity, 0),
        unit: item.unit === 'count' ? 'count' : 'kg',
        price: toFiniteNumber(item.price, 0),
        total,
        paidAmount,
        payment,
        notes: String(item.notes ?? ''),
      };
    }),
    equipment: safeArray<Record<string, unknown>>(input.equipment).map((item, idx) => ({
      id: typeof item.id === 'number' ? item.id : Date.now() + 11000 + idx,
      date: String(item.date ?? ''),
      name: String(item.name ?? ''),
      type:
        item.type === 'Pump' ||
        item.type === 'Filter' ||
        item.type === 'Feeder' ||
        item.type === 'Net' ||
        item.type === 'Other'
          ? item.type
          : 'Aerator',
      action:
        item.action === 'Maintenance' ||
        item.action === 'Repair' ||
        item.action === 'Replacement'
          ? item.action
          : 'Purchase',
      cost: toNullableNumber(item.cost),
      location: String(item.location ?? ''),
      notes: String(item.notes ?? ''),
    })),
  };
}

export function loadFarmData(): FarmData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return createEmptyFarmData();
    return normalizeFarmData(JSON.parse(saved));
  } catch {
    return createEmptyFarmData();
  }
}

export function saveFarmData(data: FarmData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function exportFarmDataJSON(data: FarmData): void {
  const payload = {
    exportDate: new Date().toISOString(),
    version: '1.0',
    data,
  };
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `fishfarm_backup_${getTodayISO()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function parseImportedFarmData(text: string): FarmData {
  const parsed = JSON.parse(text);
  const candidate = parsed && typeof parsed === 'object' && 'data' in parsed ? parsed.data : parsed;
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    throw new Error('Invalid Fish Farm backup format');
  }
  return normalizeFarmData(candidate);
}
