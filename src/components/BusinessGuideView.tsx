import React, { useState } from 'react';
import { BookOpen, Calculator, Package, TrendingUp } from 'lucide-react';
import { calculateBreakEven, calculateUnitCost } from '../engine/calculators';
import { formatKES } from '../engine/decimalMath';
import type { AppSettings } from '../engine/types';
import type { TranslationBundle } from '../i18n/translations';

interface BusinessGuideViewProps {
  t: TranslationBundle;
  settings: AppSettings;
}

export const BusinessGuideView: React.FC<BusinessGuideViewProps> = ({ t, settings }) => {
  // Wholesale Pack -> Single Unit Cost state
  const [bulkCost, setBulkCost] = useState('2400');
  const [extraCosts, setExtraCosts] = useState('150');
  const [unitsPerPack, setUnitsPerPack] = useState('24');
  const [targetMarkup, setTargetMarkup] = useState(settings.defaultMarkup);

  // Break-Even state
  const [fixedCosts, setFixedCosts] = useState('18000');
  const [sellingPrice, setSellingPrice] = useState('150');
  const [variableCost, setVariableCost] = useState('100');

  const unitResult = calculateUnitCost({
    bulkCost,
    extraCosts,
    unitsPerPack,
    markupPercent: targetMarkup,
    roundingMode: settings.roundingMode,
  });

  const breakEvenResult = calculateBreakEven({
    fixedCosts,
    sellingPrice,
    variableCostPerUnit: variableCost,
    roundingMode: settings.roundingMode,
  });

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0E241B] dark:text-[#EEF3EF]">
          {t.guide.title}
        </h1>
        <p className="mt-1 text-sm text-[#4B6358] dark:text-[#A2B8AD]">{t.guide.subtitle}</p>
      </div>

      {/* Interactive Practical Calculators */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 1. Wholesale Pack -> Single Unit Cost */}
        <section className="space-y-4 rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E7F3ED] text-[#0B4F35] dark:bg-[#163829] dark:text-[#6EE7B7]">
              <Package className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0E241B] dark:text-[#EEF3EF]">
                {t.guide.unitCostTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[#4B6358] dark:text-[#A2B8AD]">
                {t.guide.unitCostDesc}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="uc-bulk"
                className="mb-1 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
              >
                {t.guide.bulkCostLabel}
              </label>
              <input
                id="uc-bulk"
                type="text"
                inputMode="decimal"
                value={bulkCost}
                onChange={(e) => setBulkCost(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#CFDCD3] bg-white px-3 font-mono-tabular text-sm font-bold text-[#0E241B] outline-none focus:border-[#0B4F35] dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
              />
            </div>

            <div>
              <label
                htmlFor="uc-extra"
                className="mb-1 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
              >
                {t.guide.extraCostsLabel}
              </label>
              <input
                id="uc-extra"
                type="text"
                inputMode="decimal"
                value={extraCosts}
                onChange={(e) => setExtraCosts(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#CFDCD3] bg-white px-3 font-mono-tabular text-sm font-bold text-[#0E241B] outline-none focus:border-[#0B4F35] dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
              />
            </div>

            <div>
              <label
                htmlFor="uc-units"
                className="mb-1 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
              >
                {t.guide.unitsPerPackLabel}
              </label>
              <input
                id="uc-units"
                type="text"
                inputMode="decimal"
                value={unitsPerPack}
                onChange={(e) => setUnitsPerPack(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#CFDCD3] bg-white px-3 font-mono-tabular text-sm font-bold text-[#0E241B] outline-none focus:border-[#0B4F35] dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
              />
            </div>

            <div>
              <label
                htmlFor="uc-markup"
                className="mb-1 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
              >
                {t.guide.targetMarkupLabel}
              </label>
              <input
                id="uc-markup"
                type="text"
                inputMode="decimal"
                value={targetMarkup}
                onChange={(e) => setTargetMarkup(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#CFDCD3] bg-white px-3 font-mono-tabular text-sm font-bold text-[#0E241B] outline-none focus:border-[#0B4F35] dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
              />
            </div>
          </div>

          <div className="rounded-xl bg-[#F4F8F5] p-4 dark:bg-[#0D1E17]">
            {unitResult.ok ? (
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#4B6358] dark:text-[#9BB5A8]">
                    {t.guide.totalLandedCost}
                  </span>
                  <span className="font-mono-tabular font-bold text-[#0E241B] dark:text-[#EEF3EF]">
                    {formatKES(unitResult.data.totalLandedCost, settings.roundingMode)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4B6358] dark:text-[#9BB5A8]">
                    {t.guide.trueCostPerUnit}
                  </span>
                  <span className="font-mono-tabular font-bold text-[#946200] dark:text-[#F6C85F]">
                    {formatKES(unitResult.data.trueCostPerUnit, settings.roundingMode)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#DFE8E1] pt-2 text-sm dark:border-[#1E362B]">
                  <span className="font-semibold text-[#0E241B] dark:text-[#EEF3EF]">
                    {t.guide.recommendedUnitPrice}
                  </span>
                  <span className="font-mono-tabular font-extrabold text-[#0B4F35] dark:text-[#6EE7B7]">
                    {formatKES(unitResult.data.recommendedUnitPrice, settings.roundingMode)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4B6358] dark:text-[#9BB5A8]">
                    {t.guide.profitPerUnit}
                  </span>
                  <span className="font-mono-tabular font-bold text-[#0B4F35] dark:text-[#6EE7B7]">
                    {formatKES(unitResult.data.profitPerUnit, settings.roundingMode)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs font-medium text-[#B92525] dark:text-[#F58B8B]">
                {t.errors[unitResult.code]}
              </p>
            )}
          </div>
        </section>

        {/* 2. Shop Break-Even Calculator */}
        <section className="space-y-4 rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF6E2] text-[#946200] dark:bg-[#34270A] dark:text-[#F6C85F]">
              <TrendingUp className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0E241B] dark:text-[#EEF3EF]">
                {t.guide.breakEvenTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[#4B6358] dark:text-[#A2B8AD]">
                {t.guide.breakEvenDesc}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label
                htmlFor="be-fixed"
                className="mb-1 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
              >
                {t.guide.fixedCostsLabel}
              </label>
              <input
                id="be-fixed"
                type="text"
                inputMode="decimal"
                value={fixedCosts}
                onChange={(e) => setFixedCosts(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#CFDCD3] bg-white px-3 font-mono-tabular text-sm font-bold text-[#0E241B] outline-none focus:border-[#0B4F35] dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
              />
            </div>

            <div className="sm:col-span-1">
              <label
                htmlFor="be-var"
                className="mb-1 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
              >
                {t.guide.variableCostLabel}
              </label>
              <input
                id="be-var"
                type="text"
                inputMode="decimal"
                value={variableCost}
                onChange={(e) => setVariableCost(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#CFDCD3] bg-white px-3 font-mono-tabular text-sm font-bold text-[#0E241B] outline-none focus:border-[#0B4F35] dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="be-sell"
                className="mb-1 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
              >
                {t.guide.sellingPriceLabel}
              </label>
              <input
                id="be-sell"
                type="text"
                inputMode="decimal"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#CFDCD3] bg-white px-3 font-mono-tabular text-sm font-bold text-[#0E241B] outline-none focus:border-[#0B4F35] dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
              />
            </div>
          </div>

          <div className="rounded-xl bg-[#F4F8F5] p-4 dark:bg-[#0D1E17]">
            {breakEvenResult.ok ? (
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#4B6358] dark:text-[#9BB5A8]">
                    {t.guide.contributionPerUnit}
                  </span>
                  <span className="font-mono-tabular font-bold text-[#0E241B] dark:text-[#EEF3EF]">
                    {formatKES(breakEvenResult.data.contributionPerUnit, settings.roundingMode)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#DFE8E1] pt-2 text-sm dark:border-[#1E362B]">
                  <span className="font-semibold text-[#0E241B] dark:text-[#EEF3EF]">
                    {t.guide.breakEvenUnits}
                  </span>
                  <span className="font-mono-tabular font-extrabold text-[#0B4F35] dark:text-[#6EE7B7]">
                    {breakEvenResult.data.breakEvenUnits.toString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4B6358] dark:text-[#9BB5A8]">
                    {t.guide.breakEvenRevenue}
                  </span>
                  <span className="font-mono-tabular font-bold text-[#946200] dark:text-[#F6C85F]">
                    {formatKES(breakEvenResult.data.breakEvenRevenue, settings.roundingMode)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs font-medium text-[#B92525] dark:text-[#F58B8B]">
                {breakEvenResult.message ?? t.errors[breakEvenResult.code]}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* 6 Essential Shopkeeper Calculation Lessons */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-[#0B4F35] dark:text-[#6EE7B7]" aria-hidden="true" />
          <h2 className="text-lg font-bold tracking-tight text-[#0E241B] dark:text-[#EEF3EF]">
            {t.guide.mustKnowTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {t.guide.lessons.map((lesson, idx) => (
            <article
              key={idx}
              className="flex flex-col justify-between rounded-2xl border border-[#DCE5DF] bg-white p-5 dark:border-[#243E32] dark:bg-[#11241C]"
            >
              <div>
                <h3 className="text-sm font-bold text-[#0E241B] dark:text-[#EEF3EF]">
                  {lesson.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4B6358] dark:text-[#A2B8AD]">
                  {lesson.explanation}
                </p>
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#F4F8F5] px-3 py-2 font-mono-tabular text-[11px] font-semibold text-[#0B4F35] dark:bg-[#0D1E17] dark:text-[#6EE7B7]">
                <Calculator className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="break-words">{lesson.formula}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
