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
  TrendingUp,
  Utensils,
  Waves,
  Wrench,
  Download,
  Upload,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { TabId } from '../types/farm';
import { useLanguage } from '../i18n/LanguageContext';

interface NavItem {
  id: TabId;
  icon: LucideIcon;
}

const NAV_GROUPS: { key: 'overview' | 'operations' | 'finance'; items: NavItem[] }[] = [
  {
    key: 'overview',
    items: [{ id: 'dashboard', icon: LayoutDashboard }],
  },
  {
    key: 'operations',
    items: [
      { id: 'lease', icon: FileText },
      { id: 'ponds', icon: Waves },
      { id: 'inventory', icon: Fish },
      { id: 'feeding', icon: Utensils },
      { id: 'growth', icon: TrendingUp },
      { id: 'water', icon: Droplets },
      { id: 'health', icon: Activity },
      { id: 'mortality', icon: AlertTriangle },
      { id: 'equipment', icon: Wrench },
    ],
  },
  {
    key: 'finance',
    items: [
      { id: 'expenses', icon: Receipt },
      { id: 'investment', icon: Landmark },
      { id: 'accounts', icon: Banknote },
      { id: 'sales', icon: ShoppingBag },
      { id: 'reports', icon: FileBarChart2 },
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
  const { t } = useLanguage();

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0e2a26] text-stone-100">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-400/15 text-teal-300 ring-1 ring-inset ring-teal-300/20">
            <Fish className="h-5 w-5" />
          </div>
          <span className="truncate font-display text-[15px] font-bold tracking-tight text-white">
            {t.appName}
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={t.common.closeMenu}
          className="rounded-lg p-1.5 text-teal-100/70 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Primary navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.key} className="mb-6 last:mb-0">
            <p className="mb-2 px-3 text-[11px] font-medium tracking-wide text-teal-200/50">
              {t.nav[group.key]}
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
                    className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-teal-700 font-semibold text-white'
                        : 'text-teal-50/75 hover:bg-white/[0.07] hover:text-white'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-opacity ${
                        isActive ? 'text-teal-200 opacity-100' : 'text-teal-200/70 group-hover:text-teal-100'
                      }`}
                    />
                    <span className="truncate">{t.nav[item.id]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <p className="mb-2.5 px-1 text-[11px] font-medium text-teal-200/55">
          {t.nav.backupRestore}
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportJSON}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-500 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t.nav.exportData}</span>
          </button>
          <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-teal-50 transition-colors hover:bg-white/10 whitespace-nowrap">
            <Upload className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t.nav.importData}</span>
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
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 shrink-0 border-r border-[#0a201d] lg:block">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-[#071917]/60 backdrop-blur-xs"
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
