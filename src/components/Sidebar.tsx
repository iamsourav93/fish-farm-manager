import {
  Activity,
  AlertTriangle,
  Banknote,
  Droplets,
  FileBarChart2,
  FileText,
  Fish,
  Landmark,
  LayoutDashboard,
  Receipt,
  ShoppingBag,
  Utensils,
  Waves,
  Wrench,
  Download,
  Upload,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { TabId } from '../types/farm';

interface NavItem {
  id: TabId;
  label: string;
  icon: LucideIcon;
}

const NAV_GROUPS: { heading: string; items: NavItem[] }[] = [
  {
    heading: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    heading: 'Operations',
    items: [
      { id: 'lease', label: 'Lease', icon: FileText },
      { id: 'ponds', label: 'Ponds', icon: Waves },
      { id: 'inventory', label: 'Fish Inventory', icon: Fish },
      { id: 'feeding', label: 'Feeding', icon: Utensils },
      { id: 'water', label: 'Water Quality', icon: Droplets },
      { id: 'health', label: 'Health', icon: Activity },
      { id: 'mortality', label: 'Mortality', icon: AlertTriangle },
      { id: 'equipment', label: 'Equipment', icon: Wrench },
    ],
  },
  {
    heading: 'Finance',
    items: [
      { id: 'expenses', label: 'Current Expense', icon: Receipt },
      { id: 'investment', label: 'Investment', icon: Landmark },
      { id: 'accounts', label: 'Accounts', icon: Banknote },
      { id: 'sales', label: 'Sales', icon: ShoppingBag },
      { id: 'reports', label: 'Reports', icon: FileBarChart2 },
    ],
  },
];

interface SidebarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  onExportJSON,
  onImportJSON,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0f2744] text-slate-100">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300">
            <Fish className="h-5 w-5" />
          </div>
          <span className="text-base font-semibold tracking-tight text-white whitespace-nowrap">
            Fish Farm Manager
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="rounded-md p-1 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.heading} className="mb-5 last:mb-0">
            <p className="mb-1.5 px-3 text-[11px] font-medium text-slate-400">
              {group.heading}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      onCloseMobile();
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-sky-600 font-semibold text-white'
                        : 'text-slate-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 opacity-90" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <p className="mb-2.5 text-center text-xs text-slate-300">Backup & Restore</p>
        <div className="space-y-2">
          <button
            type="button"
            onClick={onExportJSON}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export Data
          </button>
          <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-700">
            <Upload className="h-3.5 w-3.5" />
            Import Data
            <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportJSON(file);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 shrink-0 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
