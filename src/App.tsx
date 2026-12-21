import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/modules/DashboardView';
import { LeaseView } from './components/modules/LeaseView';
import { InventoryView } from './components/modules/InventoryView';
import { FeedingView } from './components/modules/FeedingView';
import { WaterQualityView } from './components/modules/WaterQualityView';
import { PondsView } from './components/modules/PondsView';
import { HealthView } from './components/modules/HealthView';
import { MortalityView } from './components/modules/MortalityView';
import { ExpensesView } from './components/modules/ExpensesView';
import { InvestmentView } from './components/modules/InvestmentView';
import { AccountsView } from './components/modules/AccountsView';
import { SalesView } from './components/modules/SalesView';
import { EquipmentView } from './components/modules/EquipmentView';
import { ReportsView } from './components/modules/ReportsView';
import { ConfirmModal } from './components/ui/Modal';
import { Toast } from './components/ui/Toast';
import {
  TAB_TITLES,
  type FarmData,
  type Investor,
  type TabId,
  type ToastMessage,
} from './types/farm';
import {
  exportFarmDataJSON,
  loadFarmData,
  parseImportedFarmData,
  saveFarmData,
} from './utils/storage';

type ConfirmState = {
  title: string;
  message: string;
  confirmLabel: string;
  danger: boolean;
  onConfirm: () => void;
} | null;

type ArrayCollectionKey =
  | 'lease'
  | 'inventory'
  | 'feeding'
  | 'water'
  | 'ponds'
  | 'health'
  | 'mortality'
  | 'expenses'
  | 'investments'
  | 'cashTransactions'
  | 'sales'
  | 'equipment';

export default function App() {
  const [data, setData] = useState<FarmData>(() => loadFarmData());
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveFarmData(data);
  }, [data]);

  const notify = useCallback((message: string, type: 'success' | 'danger' = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, type });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const requestDeleteRecord = useCallback(
    (collection: ArrayCollectionKey, id: number, label = 'record') => {
      setConfirmState({
        title: `Delete ${label}`,
        message: `Are you sure you want to delete this ${label}? This action cannot be undone.`,
        confirmLabel: 'Delete',
        danger: true,
        onConfirm: () => {
          setData((prev) => ({
            ...prev,
            [collection]: (prev[collection] as { id: number }[]).filter((item) => item.id !== id),
          }));
          setConfirmState(null);
          notify(`${label.charAt(0).toUpperCase() + label.slice(1)} deleted successfully.`);
        },
      });
    },
    [notify]
  );

  const handleRequestRemoveInvestor = useCallback(
    (investor: Investor) => {
      setConfirmState({
        title: 'Remove Investor',
        message: `Remove "${investor.name}" and delete their amounts from all investment entries?`,
        confirmLabel: 'Remove',
        danger: true,
        onConfirm: () => {
          setData((prev) => ({
            ...prev,
            investors: prev.investors.filter((inv) => inv.id !== investor.id),
            investments: prev.investments.map((entry) => {
              const nextAmounts = { ...entry.amounts };
              delete nextAmounts[investor.id];
              const nextTotal = Object.values(nextAmounts).reduce((sum, a) => sum + a, 0);
              return { ...entry, amounts: nextAmounts, totalAmount: nextTotal };
            }),
          }));
          setConfirmState(null);
          notify('Investor removed successfully.');
        },
      });
    },
    [notify]
  );

  const handleExportJSON = useCallback(() => {
    exportFarmDataJSON(data);
    notify('Data exported successfully. Save this backup file safely.');
  }, [data, notify]);

  const handleImportJSON = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = String(e.target?.result ?? '');
          const importedData = parseImportedFarmData(text);
          setConfirmState({
            title: 'Import Backup Data',
            message:
              'This will replace all current records in your browser with the selected backup file. Continue?',
            confirmLabel: 'Replace Data',
            danger: false,
            onConfirm: () => {
              setData(importedData);
              setConfirmState(null);
              notify('Data imported successfully. All records are restored.');
            },
          });
        } catch {
          notify('Invalid file. Please select a valid Fish Farm backup JSON file.', 'danger');
        }
      };
      reader.readAsText(file);
    },
    [notify]
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExportJSON={handleExportJSON}
        onImportJSON={handleImportJSON}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap sm:text-xl">
              {TAB_TITLES[activeTab]}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Backup & Reports
          </button>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1400px]">
            {activeTab === 'dashboard' && <DashboardView data={data} />}

            {activeTab === 'lease' && (
              <LeaseView
                records={data.lease}
                onAdd={(record) => setData((prev) => ({ ...prev, lease: [...prev.lease, record] }))}
                onUpdate={(record) =>
                  setData((prev) => ({
                    ...prev,
                    lease: prev.lease.map((r) => (r.id === record.id ? record : r)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('lease', id, 'lease record')}
                onNotify={notify}
              />
            )}

            {activeTab === 'inventory' && (
              <InventoryView
                records={data.inventory}
                onAdd={(record) =>
                  setData((prev) => ({ ...prev, inventory: [...prev.inventory, record] }))
                }
                onUpdate={(record) =>
                  setData((prev) => ({
                    ...prev,
                    inventory: prev.inventory.map((r) => (r.id === record.id ? record : r)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('inventory', id, 'inventory record')}
                onNotify={notify}
              />
            )}

            {activeTab === 'feeding' && (
              <FeedingView
                records={data.feeding}
                onAdd={(record) =>
                  setData((prev) => ({ ...prev, feeding: [...prev.feeding, record] }))
                }
                onUpdate={(record) =>
                  setData((prev) => ({
                    ...prev,
                    feeding: prev.feeding.map((r) => (r.id === record.id ? record : r)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('feeding', id, 'feeding record')}
                onNotify={notify}
              />
            )}

            {activeTab === 'water' && (
              <WaterQualityView
                records={data.water}
                onAdd={(record) => setData((prev) => ({ ...prev, water: [...prev.water, record] }))}
                onUpdate={(record) =>
                  setData((prev) => ({
                    ...prev,
                    water: prev.water.map((r) => (r.id === record.id ? record : r)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('water', id, 'water quality record')}
                onNotify={notify}
              />
            )}

            {activeTab === 'ponds' && (
              <PondsView
                records={data.ponds}
                onSavePond={(pond) =>
                  setData((prev) => {
                    const idx = prev.ponds.findIndex(
                      (p) => p.name.toLowerCase() === pond.name.toLowerCase()
                    );
                    if (idx >= 0) {
                      const next = [...prev.ponds];
                      next[idx] = pond;
                      return { ...prev, ponds: next };
                    }
                    return { ...prev, ponds: [...prev.ponds, pond] };
                  })
                }
                onUpdate={(pond) =>
                  setData((prev) => ({
                    ...prev,
                    ponds: prev.ponds.map((p) => (p.id === pond.id ? pond : p)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('ponds', id, 'pond')}
                onNotify={notify}
              />
            )}

            {activeTab === 'health' && (
              <HealthView
                records={data.health}
                onAdd={(record) =>
                  setData((prev) => ({ ...prev, health: [...prev.health, record] }))
                }
                onUpdate={(record) =>
                  setData((prev) => ({
                    ...prev,
                    health: prev.health.map((r) => (r.id === record.id ? record : r)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('health', id, 'health record')}
                onNotify={notify}
              />
            )}

            {activeTab === 'mortality' && (
              <MortalityView
                data={data}
                onAdd={(record) =>
                  setData((prev) => ({ ...prev, mortality: [...prev.mortality, record] }))
                }
                onUpdate={(record) =>
                  setData((prev) => ({
                    ...prev,
                    mortality: prev.mortality.map((r) => (r.id === record.id ? record : r)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('mortality', id, 'mortality record')}
                onNotify={notify}
              />
            )}

            {activeTab === 'expenses' && (
              <ExpensesView
                records={data.expenses}
                onAddMany={(items) =>
                  setData((prev) => ({ ...prev, expenses: [...prev.expenses, ...items] }))
                }
                onUpdate={(record) =>
                  setData((prev) => ({
                    ...prev,
                    expenses: prev.expenses.map((r) => (r.id === record.id ? record : r)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('expenses', id, 'expense record')}
                onNotify={notify}
              />
            )}

            {activeTab === 'investment' && (
              <InvestmentView
                data={data}
                onAddInvestor={(investor) =>
                  setData((prev) => ({ ...prev, investors: [...prev.investors, investor] }))
                }
                onRequestRemoveInvestor={handleRequestRemoveInvestor}
                onAddInvestment={(record) =>
                  setData((prev) => ({ ...prev, investments: [...prev.investments, record] }))
                }
                onUpdateInvestment={(record) =>
                  setData((prev) => ({
                    ...prev,
                    investments: prev.investments.map((r) => (r.id === record.id ? record : r)),
                  }))
                }
                onDeleteInvestment={(id) =>
                  requestDeleteRecord('investments', id, 'investment entry')
                }
                onNotify={notify}
              />
            )}

            {activeTab === 'accounts' && (
              <AccountsView
                data={data}
                onAdd={(tx) =>
                  setData((prev) => ({
                    ...prev,
                    cashTransactions: [...prev.cashTransactions, tx],
                  }))
                }
                onUpdate={(tx) =>
                  setData((prev) => ({
                    ...prev,
                    cashTransactions: prev.cashTransactions.map((r) => (r.id === tx.id ? tx : r)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('cashTransactions', id, 'cash transaction')}
                onNotify={notify}
              />
            )}

            {activeTab === 'sales' && (
              <SalesView
                records={data.sales}
                onAdd={(record) => setData((prev) => ({ ...prev, sales: [...prev.sales, record] }))}
                onUpdate={(record) =>
                  setData((prev) => ({
                    ...prev,
                    sales: prev.sales.map((r) => (r.id === record.id ? record : r)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('sales', id, 'sale record')}
                onNotify={notify}
              />
            )}

            {activeTab === 'equipment' && (
              <EquipmentView
                records={data.equipment}
                onAdd={(record) =>
                  setData((prev) => ({ ...prev, equipment: [...prev.equipment, record] }))
                }
                onUpdate={(record) =>
                  setData((prev) => ({
                    ...prev,
                    equipment: prev.equipment.map((r) => (r.id === record.id ? record : r)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('equipment', id, 'equipment record')}
                onNotify={notify}
              />
            )}

            {activeTab === 'reports' && (
              <ReportsView
                data={data}
                onExportJSON={handleExportJSON}
                onImportJSON={handleImportJSON}
                onNotify={notify}
              />
            )}
          </div>
        </main>
      </div>

      <ConfirmModal
        open={confirmState !== null}
        title={confirmState?.title ?? ''}
        message={confirmState?.message ?? ''}
        confirmLabel={confirmState?.confirmLabel}
        danger={confirmState?.danger}
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
