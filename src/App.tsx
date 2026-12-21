import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/modules/DashboardView';
import { LeaseView } from './components/modules/LeaseView';
import { InventoryView } from './components/modules/InventoryView';
import { FeedingView } from './components/modules/FeedingView';
import { GrowthFcrView } from './components/modules/GrowthFcrView';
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
import { OfflineIndicator, PWAInstallButton } from './components/ui/PWAInstallButton';
import { useLanguage } from './i18n/LanguageContext';
import type { FarmData, Investor, TabId, ToastMessage } from './types/farm';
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
  | 'feedPurchases'
  | 'growthSamples'
  | 'water'
  | 'ponds'
  | 'health'
  | 'mortality'
  | 'expenses'
  | 'investments'
  | 'profitPayouts'
  | 'cashTransactions'
  | 'sales'
  | 'equipment';

export default function App() {
  const { lang, setLang, t } = useLanguage();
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
    (collection: ArrayCollectionKey, id: number, label: string) => {
      setConfirmState({
        title: t.dialogs.deleteTitle(label),
        message: t.dialogs.deleteMsg(label),
        confirmLabel: t.common.delete,
        danger: true,
        onConfirm: () => {
          setData((prev) => ({
            ...prev,
            [collection]: (prev[collection] as { id: number }[]).filter((item) => item.id !== id),
          }));
          setConfirmState(null);
          notify(t.toasts.recordDeleted(label));
        },
      });
    },
    [notify, t]
  );

  const handleRequestRemoveInvestor = useCallback(
    (investor: Investor) => {
      setConfirmState({
        title: t.dialogs.removeInvestorTitle,
        message: t.dialogs.removeInvestorMsg(investor.name),
        confirmLabel: t.common.remove,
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
          notify(t.toasts.investorRemoved);
        },
      });
    },
    [notify, t]
  );

  const handleExportJSON = useCallback(() => {
    exportFarmDataJSON(data);
    notify(t.toasts.dataExported);
  }, [data, notify, t]);

  const handleImportJSON = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = String(e.target?.result ?? '');
          const importedData = parseImportedFarmData(text);
          setConfirmState({
            title: t.dialogs.importTitle,
            message: t.dialogs.importMsg,
            confirmLabel: t.dialogs.replaceDataBtn,
            danger: false,
            onConfirm: () => {
              setData(importedData);
              setConfirmState(null);
              notify(t.toasts.dataImported);
            },
          });
        } catch {
          notify(t.toasts.invalidBackup, 'danger');
        }
      };
      reader.readAsText(file);
    },
    [notify, t]
  );

  const pondNames = data.ponds.map((p) => p.name.trim()).filter(Boolean);
  const currentDateLabel = new Date().toLocaleDateString(
    lang === 'bn' ? 'bn-BD' : 'en-US',
    { day: 'numeric', month: 'long', year: 'numeric' }
  );

  return (
    <div className="min-h-screen bg-[#f3f6f4] text-[#13221f]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExportJSON={handleExportJSON}
        onImportJSON={handleImportJSON}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#d5deda] bg-[#f3f6f4]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.common.openMenu}
              className="rounded-xl border border-[#cbd6d1] bg-white p-2 text-[#1f332f] transition-colors hover:bg-[#eff3f1] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-bold leading-tight tracking-tight text-[#13221f] sm:text-xl">
                {t.titles[activeTab]}
              </h1>
              {activeTab === 'dashboard' && (
                <p className="mt-0.5 text-xs font-medium leading-tight text-[#5b706a] tabular-nums">
                  {currentDateLabel}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="inline-flex items-center rounded-xl bg-[#e3ebe7] p-0.5"
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-[10px] px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-white text-[#13221f] shadow-xs'
                    : 'text-[#4e635d] hover:text-[#13221f]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`rounded-[10px] px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  lang === 'bn'
                    ? 'bg-white text-[#13221f] shadow-xs'
                    : 'text-[#4e635d] hover:text-[#13221f]'
                }`}
              >
                বাংলা
              </button>
            </div>

            <PWAInstallButton />

            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className="hidden rounded-xl border border-[#cbd6d1] bg-white px-3.5 py-2 text-xs font-medium text-[#223632] transition-colors hover:bg-[#eff3f1] whitespace-nowrap sm:inline-flex"
            >
              {t.nav.backupReportsBtn}
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1400px]">
            {activeTab === 'dashboard' && (
              <DashboardView data={data} onNavigateTab={setActiveTab} />
            )}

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
                onDelete={(id) => requestDeleteRecord('lease', id, t.nav.lease)}
                onNotify={notify}
              />
            )}

            {activeTab === 'inventory' && (
              <InventoryView
                records={data.inventory}
                pondNames={pondNames}
                onAdd={(record) =>
                  setData((prev) => ({ ...prev, inventory: [...prev.inventory, record] }))
                }
                onUpdate={(record) =>
                  setData((prev) => ({
                    ...prev,
                    inventory: prev.inventory.map((r) => (r.id === record.id ? record : r)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('inventory', id, t.nav.inventory)}
                onNotify={notify}
              />
            )}

            {activeTab === 'feeding' && (
              <FeedingView
                data={data}
                onAdd={(record) =>
                  setData((prev) => ({ ...prev, feeding: [...prev.feeding, record] }))
                }
                onUpdate={(record) =>
                  setData((prev) => ({
                    ...prev,
                    feeding: prev.feeding.map((r) => (r.id === record.id ? record : r)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('feeding', id, t.nav.feeding)}
                onAddPurchase={(record) =>
                  setData((prev) => ({
                    ...prev,
                    feedPurchases: [...prev.feedPurchases, record],
                  }))
                }
                onUpdatePurchase={(record) =>
                  setData((prev) => ({
                    ...prev,
                    feedPurchases: prev.feedPurchases.map((r) =>
                      r.id === record.id ? record : r
                    ),
                  }))
                }
                onDeletePurchase={(id) =>
                  requestDeleteRecord('feedPurchases', id, t.feeding.purchaseHistoryTitle)
                }
                onUpdateThreshold={(thresholdKg) =>
                  setData((prev) => ({ ...prev, feedLowStockThresholdKg: thresholdKg }))
                }
                onNotify={notify}
              />
            )}

            {activeTab === 'growth' && (
              <GrowthFcrView
                data={data}
                onAdd={(record) =>
                  setData((prev) => ({
                    ...prev,
                    growthSamples: [...prev.growthSamples, record],
                  }))
                }
                onUpdate={(record) =>
                  setData((prev) => ({
                    ...prev,
                    growthSamples: prev.growthSamples.map((r) =>
                      r.id === record.id ? record : r
                    ),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('growthSamples', id, t.nav.growth)}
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
                onDelete={(id) => requestDeleteRecord('water', id, t.nav.water)}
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
                onDelete={(id) => requestDeleteRecord('ponds', id, t.nav.ponds)}
                onNotify={notify}
              />
            )}

            {activeTab === 'health' && (
              <HealthView
                records={data.health}
                pondNames={pondNames}
                onAdd={(record) =>
                  setData((prev) => ({ ...prev, health: [...prev.health, record] }))
                }
                onUpdate={(record) =>
                  setData((prev) => ({
                    ...prev,
                    health: prev.health.map((r) => (r.id === record.id ? record : r)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('health', id, t.nav.health)}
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
                onDelete={(id) => requestDeleteRecord('mortality', id, t.nav.mortality)}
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
                onDelete={(id) => requestDeleteRecord('expenses', id, t.nav.expenses)}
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
                  requestDeleteRecord('investments', id, t.nav.investment)
                }
                onAddPayout={(record) =>
                  setData((prev) => ({
                    ...prev,
                    profitPayouts: [...prev.profitPayouts, record],
                  }))
                }
                onUpdatePayout={(record) =>
                  setData((prev) => ({
                    ...prev,
                    profitPayouts: prev.profitPayouts.map((p) =>
                      p.id === record.id ? record : p
                    ),
                  }))
                }
                onDeletePayout={(id) =>
                  requestDeleteRecord('profitPayouts', id, t.investment.payoutHistoryTitle)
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
                onDelete={(id) => requestDeleteRecord('cashTransactions', id, t.nav.accounts)}
                onNotify={notify}
              />
            )}

            {activeTab === 'sales' && (
              <SalesView
                records={data.sales}
                pondNames={pondNames}
                onAdd={(record) => setData((prev) => ({ ...prev, sales: [...prev.sales, record] }))}
                onUpdate={(record) =>
                  setData((prev) => ({
                    ...prev,
                    sales: prev.sales.map((r) => (r.id === record.id ? record : r)),
                  }))
                }
                onDelete={(id) => requestDeleteRecord('sales', id, t.nav.sales)}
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
                onDelete={(id) => requestDeleteRecord('equipment', id, t.nav.equipment)}
                onNotify={notify}
              />
            )}

            {activeTab === 'reports' && (
              <ReportsView
                data={data}
                onExportJSON={handleExportJSON}
                onImportJSON={handleImportJSON}
                onNotify={notify}
                onNavigateTab={setActiveTab}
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

      <OfflineIndicator />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
