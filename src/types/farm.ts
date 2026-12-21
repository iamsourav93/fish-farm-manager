export type TabId =
  | 'dashboard'
  | 'lease'
  | 'inventory'
  | 'feeding'
  | 'growth'
  | 'water'
  | 'ponds'
  | 'health'
  | 'mortality'
  | 'expenses'
  | 'investment'
  | 'accounts'
  | 'sales'
  | 'equipment'
  | 'reports';

export type PaymentStatus = 'Paid' | 'Pending' | 'Partial';
export type PondStatus = 'Active' | 'Maintenance' | 'Empty';
export type HealthRecordType = 'Routine Check' | 'Disease' | 'Mortality' | 'Treatment';
export type CashTransactionType = 'Cash In' | 'Cash Out';
export type PaymentMethod = 'Cash' | 'Bank Transfer' | 'Mobile Banking' | 'Check';
export type SaleUnit = 'kg' | 'count';
export type EquipmentType = 'Aerator' | 'Pump' | 'Filter' | 'Feeder' | 'Net' | 'Other';
export type EquipmentAction = 'Purchase' | 'Maintenance' | 'Repair' | 'Replacement';

export interface LeaseRecord {
  id: number;
  startDate: string;
  endDate: string;
  pondName: string;
  pondArea: string;
  contractPeriod: string;
  cost: number;
  paidAmount?: number;
  paymentStatus: PaymentStatus;
  leasorNames: string[];
  leaseeNames: string[];
  /** Legacy compatibility fields from older backup files */
  leasorName?: string;
  leaseeName?: string;
  notes: string;
}

export interface InventoryRecord {
  id: number;
  date: string;
  pond?: string;
  species: string;
  quantityKg: number;
  quantityPc: number;
  /** Legacy compatibility fields */
  quantity?: number;
  quantityUnit?: 'kg' | 'pieces';
  price: number;
  vendor: string;
  notes: string;
}

export interface FeedingRecord {
  id: number;
  date: string;
  pond: string;
  type: string;
  amount: number;
  cost: number | null;
  time: string;
  notes: string;
}

export interface FeedStockPurchaseRecord {
  id: number;
  date: string;
  feedType: string;
  quantityKg: number;
  cost: number;
  supplier: string;
  notes: string;
}

export interface GrowthSampleRecord {
  id: number;
  date: string;
  pond: string;
  species: string;
  sampleCount: number;
  avgWeightGrams: number;
  totalFishCount: number | null;
  notes: string;
}

export interface WaterQualityRecord {
  id: number;
  date: string;
  ph: number | null;
  temp: number | null;
  oxygen: number | null;
  ammonia: number | null;
  tds: number | null;
  transparency: number | null;
  alkalinity: number | null;
  ec: number | null;
  salinity: number | null;
  notes: string;
}

export interface PondRecord {
  id: number;
  name: string;
  size: number | null;
  depth: number | null;
  species: string;
  count: number | null;
  status: PondStatus;
  notes: string;
}

export interface HealthRecord {
  id: number;
  date: string;
  pond: string;
  type: HealthRecordType;
  count: number | null;
  treatment: string;
  cost: number | null;
  notes: string;
}

export interface MortalityRecord {
  id: number;
  date: string;
  pond?: string;
  count: number;
  weight: number;
  species: string;
  cost: number;
  notes: string;
}

export interface ExpenseRecord {
  id: number;
  date: string;
  month: string;
  category: string;
  subCategory: string;
  amount: number;
  notes: string;
}

export interface Investor {
  id: number;
  name: string;
}

export interface InvestmentRecord {
  id: number;
  date: string;
  amounts: Record<number, number>;
  totalAmount: number;
  remarks: string;
}

export interface ProfitPayoutRecord {
  id: number;
  date: string;
  investorId: number;
  investorName: string;
  amount: number;
  paymentMethod: PaymentMethod;
  period: string;
  notes: string;
}

export interface CashTransaction {
  id: number;
  date: string;
  type: CashTransactionType;
  category: string;
  amount: number;
  party: string;
  paymentMethod: PaymentMethod;
  description: string;
}

export interface SaleRecord {
  id: number;
  date: string;
  pond?: string;
  customer: string;
  contact: string;
  species: string;
  quantity: number;
  unit: SaleUnit;
  price: number;
  total: number;
  paidAmount?: number;
  payment: PaymentStatus;
  notes: string;
}

export interface EquipmentRecord {
  id: number;
  date: string;
  name: string;
  type: EquipmentType;
  action: EquipmentAction;
  cost: number | null;
  location: string;
  notes: string;
}

export interface FarmData {
  lease: LeaseRecord[];
  inventory: InventoryRecord[];
  feeding: FeedingRecord[];
  feedPurchases: FeedStockPurchaseRecord[];
  feedLowStockThresholdKg: number;
  growthSamples: GrowthSampleRecord[];
  water: WaterQualityRecord[];
  ponds: PondRecord[];
  health: HealthRecord[];
  mortality: MortalityRecord[];
  expenseCategories: string[];
  expenses: ExpenseRecord[];
  investors: Investor[];
  investments: InvestmentRecord[];
  profitPayouts: ProfitPayoutRecord[];
  cashTransactions: CashTransaction[];
  sales: SaleRecord[];
  equipment: EquipmentRecord[];
}

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'danger';
}

export const TAB_TITLES: Record<TabId, string> = {
  dashboard: 'Dashboard',
  lease: 'Lease Management',
  inventory: 'Fish Inventory',
  feeding: 'Feeding Records',
  growth: 'Growth & FCR',
  water: 'Water Quality',
  ponds: 'Pond Management',
  health: 'Health & Disease',
  mortality: 'Fish Mortality Tracking',
  expenses: 'Current Expenses',
  investment: 'Investment Tracking',
  accounts: 'Cash in Hand & Accounts',
  sales: 'Sales & Customers',
  equipment: 'Equipment & Maintenance',
  reports: 'Reports & Analytics',
};

export const createEmptyFarmData = (): FarmData => ({
  lease: [],
  inventory: [],
  feeding: [],
  feedPurchases: [],
  feedLowStockThresholdKg: 50,
  growthSamples: [],
  water: [],
  ponds: [],
  health: [],
  mortality: [],
  expenseCategories: [],
  expenses: [],
  investors: [],
  investments: [],
  profitPayouts: [],
  cashTransactions: [],
  sales: [],
  equipment: [],
});
