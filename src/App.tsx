import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  BookOpen,
  Calculator,
  DollarSign,
  History as HistoryIcon,
  Home,
  LayoutGrid,
  Percent,
  Receipt,
  Settings as SettingsIcon,
  Smartphone,
  Tag,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  ChangeCalculatorView,
  DiscountCalculatorView,
  FxCalculatorView,
  MarkupCalculatorView,
  MpesaCalculatorView,
  ProfitCalculatorView,
  VatCalculatorView,
  type SaveDraftPayload,
} from './components/BusinessCalculators';
import { BusinessGuideView } from './components/BusinessGuideView';
import { HistoryView } from './components/HistoryView';
import { HomeDashboard } from './components/HomeDashboard';
import { NormalCalculator } from './components/NormalCalculator';
import { OfflineBanner, PWAInstallButton } from './components/PWAInstall';
import { SettingsView } from './components/SettingsView';
import type { AppSettings, CalculationRecord, CalculatorType, SectionId } from './engine/types';
import { TRANSLATIONS } from './i18n/translations';
import {
  addCalculationRecord,
  clearAllHistory,
  deleteCalculationRecord,
  loadHistory,
  loadSettings,
  resetSettingsToDefaults,
  reviseCalculationRecord,
  saveSettings,
} from './storage/repository';

const NAV_ITEMS: Array<{
  id: SectionId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', icon: Home },
  { id: 'normal', icon: Calculator },
  { id: 'vat', icon: Receipt },
  { id: 'profit', icon: TrendingUp },
  { id: 'markup', icon: Percent },
  { id: 'discount', icon: Tag },
  { id: 'mpesa', icon: Smartphone },
  { id: 'change', icon: Banknote },
  { id: 'fx', icon: DollarSign },
  { id: 'guide', icon: BookOpen },
  { id: 'history', icon: HistoryIcon },
  { id: 'settings', icon: SettingsIcon },
];

const BUSINESS_TOOLS: CalculatorType[] = [
  'normal',
  'vat',
  'profit',
  'markup',
  'discount',
  'mpesa',
  'change',
  'fx',
];

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [history, setHistory] = useState<CalculationRecord[]>(() => loadHistory());
  const [activeSection, setActiveSection] = useState<SectionId>('dashboard');
  const [editingRecord, setEditingRecord] = useState<CalculationRecord | null>(null);
  const [inspectedHistoryId, setInspectedHistoryId] = useState<string | null>(null);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);

  const t = TRANSLATIONS[settings.language];

  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.darkMode]);

  const handleUpdateSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleResetSettings = () => {
    const defaults = resetSettingsToDefaults();
    setSettings(defaults);
  };

  const handleNavigate = (section: SectionId) => {
    if (
      editingRecord &&
      section !== editingRecord.type &&
      !(section === 'guide' && (editingRecord.type === 'unit_cost' || editingRecord.type === 'break_even'))
    ) {
      setEditingRecord(null);
    }
    setActiveSection(section);
    setMobileToolsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveCalculation = (
    draft: SaveDraftPayload | {
      type: 'normal';
      title: string;
      summary: string;
      inputs: Record<string, string | number | boolean>;
      outputs: Record<string, string | number | boolean>;
    }
  ) => {
    if (editingRecord && editingRecord.type === draft.type) {
      const updated = reviseCalculationRecord(history, editingRecord.id, {
        title: draft.title,
        summary: draft.summary,
        inputs: draft.inputs,
        outputs: draft.outputs,
      });
      setHistory(updated);
      setEditingRecord(null);
    } else {
      const updated = addCalculationRecord(history, draft);
      setHistory(updated);
    }
  };

  const handleEditFromHistory = (record: CalculationRecord) => {
    setEditingRecord(record);
    if (record.type === 'unit_cost' || record.type === 'break_even') {
      setActiveSection('guide');
    } else {
      setActiveSection(record.type);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectFromDashboard = (record: CalculationRecord) => {
    setInspectedHistoryId(record.id);
    setActiveSection('history');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => deleteCalculationRecord(prev, id));
  };

  const handleClearHistory = () => {
    setHistory(clearAllHistory());
  };

  const isToolSection = BUSINESS_TOOLS.includes(activeSection as CalculatorType);

  return (
    <div className="min-h-screen bg-[#F6F8F5] text-[#0E241B] dark:bg-[#091510] dark:text-[#EEF3EF]">
      <OfflineBanner t={t} />

      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        {/* Desktop Navigation Sidebar (all 10 sections) */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-[#DCE5DF] bg-white lg:flex dark:border-[#1E362B] dark:bg-[#0E1E17]">
          <div className="flex h-16 items-center gap-3 border-b border-[#EBF0EC] px-6 dark:border-[#1E362B]">
            <img
              src="/icon.svg"
              alt="DukaCalc"
              className="h-8 w-8 rounded-lg"
              referrerPolicy="no-referrer"
            />
            <span className="text-lg font-extrabold tracking-tight text-[#0B4F35] dark:text-[#EEF3EF] whitespace-nowrap">
              {t.appName}
            </span>
          </div>

          <nav aria-label="Primary Navigation" className="flex-1 space-y-1 p-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-sm font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0B4F35] text-white dark:bg-[#186847]'
                      : 'text-[#395247] hover:bg-[#F1F5F2] hover:text-[#0E241B] dark:text-[#A2B8AD] dark:hover:bg-[#152C22] dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t.nav[item.id]}</span>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-[#EBF0EC] p-4 dark:border-[#1E362B]">
            <div className="flex items-center justify-between gap-2 text-xs text-[#4B6358] dark:text-[#9BB5A8]">
              <span>VAT {settings.vatRate}%</span>
              <span aria-hidden="true">·</span>
              <span>{settings.language === 'sw' ? 'Kiswahili' : 'English'}</span>
            </div>
            <div className="mt-3">
              <PWAInstallButton t={t} />
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Compact Top App Bar (Mobile + Tablet + Desktop quick bar) */}
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[#DCE5DF] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:hidden dark:border-[#1E362B] dark:bg-[#0E1E17]/95">
            <div className="flex min-w-0 items-center gap-2.5">
              {activeSection !== 'dashboard' ? (
                <button
                  type="button"
                  onClick={() => handleNavigate('dashboard')}
                  aria-label={t.common.back}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#0E241B] hover:bg-[#F0F4F1] dark:text-[#EEF3EF] dark:hover:bg-[#183126]"
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              ) : (
                <img
                  src="/icon.svg"
                  alt="DukaCalc"
                  className="h-7 w-7 shrink-0 rounded-lg"
                  referrerPolicy="no-referrer"
                />
              )}
              <span className="truncate text-base font-extrabold tracking-tight text-[#0E241B] dark:text-[#EEF3EF]">
                {activeSection === 'dashboard' ? t.appName : t.nav[activeSection]}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton t={t} />
              <button
                type="button"
                onClick={() =>
                  handleUpdateSettings({
                    ...settings,
                    language: settings.language === 'en' ? 'sw' : 'en',
                  })
                }
                className="min-h-[38px] rounded-xl border border-[#D4DFD7] bg-[#F7FAF8] px-3 py-1.5 text-xs font-bold text-[#0B4F35] dark:border-[#243E32] dark:bg-[#152D23] dark:text-[#6EE7B7] whitespace-nowrap"
              >
                {settings.language === 'en' ? 'SW' : 'EN'}
              </button>
            </div>
          </header>

          {/* Main Workspace */}
          <main className="flex-1 px-4 py-5 pb-24 sm:px-6 sm:py-7 lg:px-10 lg:py-8 lg:pb-10">
            {activeSection === 'dashboard' && (
              <HomeDashboard
                t={t}
                settings={settings}
                history={history}
                onNavigate={handleNavigate}
                onInspectHistoryRecord={handleInspectFromDashboard}
              />
            )}

            {activeSection === 'normal' && (
              <NormalCalculator
                t={t}
                roundingMode={settings.roundingMode}
                editingRecord={editingRecord}
                onSaveRecord={handleSaveCalculation}
                onCancelEdit={() => setEditingRecord(null)}
              />
            )}

            {activeSection === 'vat' && (
              <VatCalculatorView
                t={t}
                settings={settings}
                editingRecord={editingRecord}
                onSaveRecord={handleSaveCalculation}
                onCancelEdit={() => setEditingRecord(null)}
              />
            )}

            {activeSection === 'profit' && (
              <ProfitCalculatorView
                t={t}
                settings={settings}
                editingRecord={editingRecord}
                onSaveRecord={handleSaveCalculation}
                onCancelEdit={() => setEditingRecord(null)}
              />
            )}

            {activeSection === 'markup' && (
              <MarkupCalculatorView
                t={t}
                settings={settings}
                editingRecord={editingRecord}
                onSaveRecord={handleSaveCalculation}
                onCancelEdit={() => setEditingRecord(null)}
              />
            )}

            {activeSection === 'discount' && (
              <DiscountCalculatorView
                t={t}
                settings={settings}
                editingRecord={editingRecord}
                onSaveRecord={handleSaveCalculation}
                onCancelEdit={() => setEditingRecord(null)}
              />
            )}

            {activeSection === 'mpesa' && (
              <MpesaCalculatorView
                t={t}
                settings={settings}
                editingRecord={editingRecord}
                onSaveRecord={handleSaveCalculation}
                onCancelEdit={() => setEditingRecord(null)}
              />
            )}

            {activeSection === 'change' && (
              <ChangeCalculatorView
                t={t}
                settings={settings}
                editingRecord={editingRecord}
                onSaveRecord={handleSaveCalculation}
                onCancelEdit={() => setEditingRecord(null)}
              />
            )}

            {activeSection === 'fx' && (
              <FxCalculatorView
                t={t}
                settings={settings}
                editingRecord={editingRecord}
                onSaveRecord={handleSaveCalculation}
                onCancelEdit={() => setEditingRecord(null)}
                onUpdateRate={(rate, date, source) =>
                  handleUpdateSettings({
                    ...settings,
                    usdKesRate: rate,
                    usdKesUpdatedAt: date,
                    usdKesSource: source,
                  })
                }
              />
            )}

            {activeSection === 'guide' && (
              <BusinessGuideView
                t={t}
                settings={settings}
                editingRecord={editingRecord}
                onSaveRecord={handleSaveCalculation}
                onCancelEdit={() => setEditingRecord(null)}
              />
            )}

            {activeSection === 'history' && (
              <HistoryView
                t={t}
                records={history}
                initialSelectedId={inspectedHistoryId}
                onEditAndRecalculate={handleEditFromHistory}
                onDeleteRecord={handleDeleteHistory}
                onClearAll={handleClearHistory}
              />
            )}

            {activeSection === 'settings' && (
              <SettingsView
                t={t}
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                onResetDefaults={handleResetSettings}
              />
            )}
          </main>
        </div>
      </div>

      {/* Mobile Tools Bottom Sheet */}
      {mobileToolsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileToolsOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl border-t border-[#DCE5DF] bg-white p-5 pb-8 shadow-2xl dark:border-[#243E32] dark:bg-[#11241C]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#CFDCD3] dark:bg-[#2E4F40]" />
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#0E241B] dark:text-[#EEF3EF]">
                {t.common.allTools}
              </h2>
              <button
                type="button"
                onClick={() => setMobileToolsOpen(false)}
                aria-label={t.close}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#4B6358] hover:bg-[#F0F4F1] dark:text-[#9BB5A8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {NAV_ITEMS.filter(
                (item) =>
                  BUSINESS_TOOLS.includes(item.id as CalculatorType) || item.id === 'guide'
              ).map(
                (item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`flex min-h-[48px] items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-semibold ${
                        active
                          ? 'bg-[#0B4F35] text-white'
                          : 'bg-[#F5F8F6] text-[#0E241B] dark:bg-[#162F24] dark:text-[#EEF3EF]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t.nav[item.id]}</span>
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed right-0 bottom-0 left-0 z-40 grid h-16 grid-cols-5 items-center border-t border-[#DCE5DF] bg-white/95 backdrop-blur-md lg:hidden dark:border-[#1E362B] dark:bg-[#0E1E17]/95"
      >
        <button
          type="button"
          onClick={() => handleNavigate('dashboard')}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
            activeSection === 'dashboard'
              ? 'text-[#0B4F35] dark:text-[#6EE7B7]'
              : 'text-[#5C756A] dark:text-[#8DA99B]'
          }`}
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span className="whitespace-nowrap">{t.navShort.home}</span>
        </button>

        <button
          type="button"
          onClick={() => handleNavigate('normal')}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
            activeSection === 'normal'
              ? 'text-[#0B4F35] dark:text-[#6EE7B7]'
              : 'text-[#5C756A] dark:text-[#8DA99B]'
          }`}
        >
          <Calculator className="h-5 w-5" aria-hidden="true" />
          <span className="whitespace-nowrap">{t.navShort.calc}</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileToolsOpen(true)}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
            isToolSection && activeSection !== 'normal'
              ? 'text-[#0B4F35] dark:text-[#6EE7B7]'
              : 'text-[#5C756A] dark:text-[#8DA99B]'
          }`}
        >
          <LayoutGrid className="h-5 w-5" aria-hidden="true" />
          <span className="whitespace-nowrap">{t.navShort.tools}</span>
        </button>

        <button
          type="button"
          onClick={() => handleNavigate('history')}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
            activeSection === 'history'
              ? 'text-[#0B4F35] dark:text-[#6EE7B7]'
              : 'text-[#5C756A] dark:text-[#8DA99B]'
          }`}
        >
          <HistoryIcon className="h-5 w-5" aria-hidden="true" />
          <span className="whitespace-nowrap">{t.navShort.history}</span>
        </button>

        <button
          type="button"
          onClick={() => handleNavigate('settings')}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
            activeSection === 'settings'
              ? 'text-[#0B4F35] dark:text-[#6EE7B7]'
              : 'text-[#5C756A] dark:text-[#8DA99B]'
          }`}
        >
          <SettingsIcon className="h-5 w-5" aria-hidden="true" />
          <span className="whitespace-nowrap">{t.navShort.settings}</span>
        </button>
      </nav>
    </div>
  );
}
