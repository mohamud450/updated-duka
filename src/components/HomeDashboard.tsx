import React from 'react';
import {
  ArrowRight,
  Banknote,
  BookOpen,
  Calculator,
  ChevronRight,
  Clock,
  DollarSign,
  Percent,
  Receipt,
  Smartphone,
  Tag,
  TrendingUp,
} from 'lucide-react';
import type { AppSettings, CalculationRecord, CalculatorType, SectionId } from '../engine/types';
import type { TranslationBundle } from '../i18n/translations';

interface HomeDashboardProps {
  t: TranslationBundle;
  settings: AppSettings;
  history: CalculationRecord[];
  onNavigate: (section: SectionId) => void;
  onInspectHistoryRecord: (record: CalculationRecord) => void;
}

const TOOL_CARDS: Array<{
  id: Exclude<CalculatorType, 'unit_cost' | 'break_even'>;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}> = [
  { id: 'normal', icon: Calculator, accent: 'bg-[#E7F3ED] text-[#0B4F35] dark:bg-[#163829] dark:text-[#6EE7B7]' },
  { id: 'change', icon: Banknote, accent: 'bg-[#FEF6E2] text-[#946200] dark:bg-[#34270A] dark:text-[#F6C85F]' },
  { id: 'profit', icon: TrendingUp, accent: 'bg-[#E7F3ED] text-[#0B4F35] dark:bg-[#163829] dark:text-[#6EE7B7]' },
  { id: 'mpesa', icon: Smartphone, accent: 'bg-[#E7F3ED] text-[#0B4F35] dark:bg-[#163829] dark:text-[#6EE7B7]' },
  { id: 'vat', icon: Receipt, accent: 'bg-[#FEF6E2] text-[#946200] dark:bg-[#34270A] dark:text-[#F6C85F]' },
  { id: 'markup', icon: Percent, accent: 'bg-[#E7F3ED] text-[#0B4F35] dark:bg-[#163829] dark:text-[#6EE7B7]' },
  { id: 'discount', icon: Tag, accent: 'bg-[#FEF6E2] text-[#946200] dark:bg-[#34270A] dark:text-[#F6C85F]' },
  { id: 'fx', icon: DollarSign, accent: 'bg-[#E7F3ED] text-[#0B4F35] dark:bg-[#163829] dark:text-[#6EE7B7]' },
];

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  t,
  settings,
  history,
  onNavigate,
  onInspectHistoryRecord,
}) => {
  const recentRecords = history.slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Hero Counter Banner */}
      <section className="rounded-2xl border border-[#D8E3DB] bg-[#0B4F35] p-6 text-white sm:p-8 dark:border-[#1D4A37]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-[#F6C85F]">{t.offlineReady}</p>
            <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
              {t.dashboard.greeting}
            </h1>
            <p className="text-sm leading-relaxed text-[#D6EAE0] sm:text-base">
              {t.dashboard.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('normal')}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#E5A922] px-5 py-2.5 text-sm font-bold text-[#0E241B] transition-colors hover:bg-[#D49816] whitespace-nowrap"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span>{t.dashboard.openNormalCalc}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('change')}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
            >
              <Banknote className="h-4 w-4" aria-hidden="true" />
              <span>{t.dashboard.openChangeCalc}</span>
            </button>
          </div>
        </div>

        {/* Clean 4-stat unboxed strip */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-5 sm:grid-cols-4">
          <div>
            <div className="text-xs text-[#B6D7C7]">{t.dashboard.vatRateLabel}</div>
            <div className="mt-0.5 font-mono-tabular text-lg font-bold text-white sm:text-xl">
              {settings.vatRate}%
            </div>
          </div>
          <div>
            <div className="text-xs text-[#B6D7C7]">{t.dashboard.defaultMarkupLabel}</div>
            <div className="mt-0.5 font-mono-tabular text-lg font-bold text-white sm:text-xl">
              {settings.defaultMarkup}%
            </div>
          </div>
          <div>
            <div className="text-xs text-[#B6D7C7]">1 USD → KES</div>
            <div className="mt-0.5 font-mono-tabular text-lg font-bold text-[#F6C85F] sm:text-xl">
              {settings.usdKesRate}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#B6D7C7]">{t.dashboard.savedRecordsLabel}</div>
            <div className="mt-0.5 font-mono-tabular text-lg font-bold text-white sm:text-xl">
              {history.length}
            </div>
          </div>
        </div>
      </section>

      {/* Business Tools Grid */}
      <section aria-labelledby="tools-heading">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2
            id="tools-heading"
            className="text-lg font-bold tracking-tight text-[#0E241B] dark:text-[#EEF3EF]"
          >
            {t.common.allTools}
          </h2>
          <span className="text-xs font-medium text-[#4B6358] dark:text-[#9BB5A8]">
            {TOOL_CARDS.length} {t.common.kes}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {TOOL_CARDS.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className="group flex min-h-[104px] w-full items-start gap-4 rounded-2xl border border-[#DCE5DF] bg-white p-5 text-left transition-colors hover:border-[#0B4F35] hover:bg-[#FAFDFB] dark:border-[#243E32] dark:bg-[#11241C] dark:hover:border-[#49A078] dark:hover:bg-[#152D23]"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tool.accent}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-base font-bold text-[#0E241B] dark:text-[#EEF3EF]">
                      {t.nav[tool.id]}
                    </h3>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#6B8277] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0B4F35] dark:text-[#86A496] dark:group-hover:text-[#6EE7B7]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4B6358] dark:text-[#A2B8AD]">
                    {t.dashboard.toolDescriptions[tool.id]}
                  </p>
                </div>
              </button>
            );
          })}

          {/* Business Math & Costing Guide Card */}
          <button
            type="button"
            onClick={() => onNavigate('guide')}
            className="group flex min-h-[104px] w-full items-start gap-4 rounded-2xl border border-[#DCE5DF] bg-white p-5 text-left transition-colors hover:border-[#0B4F35] hover:bg-[#FAFDFB] dark:border-[#243E32] dark:bg-[#11241C] dark:hover:border-[#49A078] dark:hover:bg-[#152D23]"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF6E2] text-[#946200] dark:bg-[#34270A] dark:text-[#F6C85F]">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="truncate text-base font-bold text-[#0E241B] dark:text-[#EEF3EF]">
                  {t.nav.guide}
                </h3>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#6B8277] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0B4F35] dark:text-[#86A496] dark:group-hover:text-[#6EE7B7]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4B6358] dark:text-[#A2B8AD]">
                {t.guide.subtitle}
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Recent Calculations */}
      <section aria-labelledby="recent-heading">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2
            id="recent-heading"
            className="text-lg font-bold tracking-tight text-[#0E241B] dark:text-[#EEF3EF]"
          >
            {t.common.recentCalculations}
          </h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#0B4F35] hover:underline dark:text-[#6EE7B7]"
            >
              <span>{t.common.viewAll}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {recentRecords.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#CBD8CE] bg-white/70 p-6 text-center dark:border-[#284437] dark:bg-[#11241C]/60">
            <Clock className="mx-auto h-7 w-7 text-[#718A7E] dark:text-[#7F9E8F]" aria-hidden="true" />
            <h3 className="mt-2 text-sm font-bold text-[#0E241B] dark:text-[#EEF3EF]">
              {t.common.noHistoryTitle}
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#4B6358] dark:text-[#A2B8AD]">
              {t.common.noHistoryBody}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E7EEE9] overflow-hidden rounded-2xl border border-[#DCE5DF] bg-white dark:divide-[#1F372C] dark:border-[#243E32] dark:bg-[#11241C]">
            {recentRecords.map((record) => (
              <button
                key={record.id}
                type="button"
                onClick={() => onInspectHistoryRecord(record)}
                className="flex min-h-[60px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[#F7FAF8] dark:hover:bg-[#162F24]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#4B6358] dark:text-[#9AB3A7]">
                    <span className="font-semibold text-[#0B4F35] dark:text-[#6EE7B7]">
                      {t.nav[record.type]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(record.updatedAt).toLocaleString()}</span>
                    {record.isRevised && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#9A6700] dark:text-[#F6C85F]">
                          {t.common.revisedBadge}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="mt-0.5 truncate font-mono-tabular text-sm font-semibold text-[#0E241B] dark:text-[#EEF3EF]">
                    {record.summary}
                  </p>
                </div>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-[#6B8277] dark:text-[#86A496]"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
