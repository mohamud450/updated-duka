import React, { useEffect, useState } from 'react';
import { BookOpen, Calculator, Check, Package, RotateCcw, Save, TrendingUp } from 'lucide-react';
import { calculateBreakEven, calculateUnitCost } from '../engine/calculators';
import { formatKES } from '../engine/decimalMath';
import type { AppSettings, CalculationRecord } from '../engine/types';
import type { TranslationBundle } from '../i18n/translations';
import type { SaveDraftPayload } from './BusinessCalculators';

interface BusinessGuideViewProps {
  t: TranslationBundle;
  settings: AppSettings;
  editingRecord: CalculationRecord | null;
  onSaveRecord: (draft: SaveDraftPayload) => void;
  onCancelEdit: () => void;
}

export const BusinessGuideView: React.FC<BusinessGuideViewProps> = ({
  t,
  settings,
  editingRecord,
  onSaveRecord,
  onCancelEdit,
}) => {
  // Wholesale Pack -> Single Unit Cost state
  const [bulkCost, setBulkCost] = useState('2400');
  const [extraCosts, setExtraCosts] = useState('150');
  const [unitsPerPack, setUnitsPerPack] = useState('24');
  const [targetMarkup, setTargetMarkup] = useState(settings.defaultMarkup);
  const [unitToast, setUnitToast] = useState<string | null>(null);

  // Break-Even state
  const [fixedCosts, setFixedCosts] = useState('18000');
  const [sellingPrice, setSellingPrice] = useState('150');
  const [variableCost, setVariableCost] = useState('100');
  const [beToast, setBeToast] = useState<string | null>(null);

  useEffect(() => {
    if (editingRecord?.type === 'unit_cost') {
      setBulkCost(String(editingRecord.inputs.bulkCost ?? ''));
      setExtraCosts(String(editingRecord.inputs.extraCosts ?? '0'));
      setUnitsPerPack(String(editingRecord.inputs.unitsPerPack ?? '1'));
      setTargetMarkup(String(editingRecord.inputs.markupPercent ?? settings.defaultMarkup));
    } else if (editingRecord?.type === 'break_even') {
      setFixedCosts(String(editingRecord.inputs.fixedCosts ?? ''));
      setSellingPrice(String(editingRecord.inputs.sellingPrice ?? ''));
      setVariableCost(String(editingRecord.inputs.variableCostPerUnit ?? ''));
    }
  }, [editingRecord, settings.defaultMarkup]);

  const isEditingUnit = editingRecord?.type === 'unit_cost';
  const isEditingBreakEven = editingRecord?.type === 'break_even';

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

  const handleSaveUnitCost = () => {
    if (!unitResult.ok) return;
    const unitCostStr = formatKES(unitResult.data.trueCostPerUnit, settings.roundingMode);
    const sellStr = formatKES(unitResult.data.recommendedUnitPrice, settings.roundingMode);
    onSaveRecord({
      type: 'unit_cost',
      title: t.nav.unit_cost,
      summary: `${unitsPerPack} pcs (${unitCostStr}/pc) → ${sellStr}/pc`,
      inputs: { bulkCost, extraCosts, unitsPerPack, markupPercent: targetMarkup },
      outputs: {
        totalLandedCost: formatKES(unitResult.data.totalLandedCost, settings.roundingMode),
        trueCostPerUnit: unitCostStr,
        recommendedUnitPrice: sellStr,
        profitPerUnit: formatKES(unitResult.data.profitPerUnit, settings.roundingMode),
      },
    });
    setUnitToast(isEditingUnit ? t.common.revisedToast : t.common.savedToast);
    setTimeout(() => setUnitToast(null), 3000);
  };

  const handleSaveBreakEven = () => {
    if (!breakEvenResult.ok) return;
    const unitsStr = breakEvenResult.data.breakEvenUnits.toString();
    const revStr = formatKES(breakEvenResult.data.breakEvenRevenue, settings.roundingMode);
    onSaveRecord({
      type: 'break_even',
      title: t.nav.break_even,
      summary: `${unitsStr} units (${revStr})`,
      inputs: { fixedCosts, sellingPrice, variableCostPerUnit: variableCost },
      outputs: {
        contributionPerUnit: formatKES(
          breakEvenResult.data.contributionPerUnit,
          settings.roundingMode
        ),
        breakEvenUnits: unitsStr,
        breakEvenRevenue: revStr,
      },
    });
    setBeToast(isEditingBreakEven ? t.common.revisedToast : t.common.savedToast);
    setTimeout(() => setBeToast(null), 3000);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0E241B] dark:text-[#EEF3EF]">
            {t.guide.title}
          </h1>
          <p className="mt-1 text-sm text-[#4B6358] dark:text-[#A2B8AD]">{t.guide.subtitle}</p>
        </div>
        {(isEditingUnit || isEditingBreakEven) && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="min-h-[42px] rounded-xl border border-[#D4DFD7] bg-white px-4 py-2 text-xs font-semibold text-[#0E241B] hover:bg-[#F3F6F4] dark:border-[#243E32] dark:bg-[#162D23] dark:text-[#EEF3EF]"
          >
            {t.common.cancelEdit}
          </button>
        )}
      </div>

      {(isEditingUnit || isEditingBreakEven) && (
        <div className="rounded-xl border border-[#E5A922]/50 bg-[#FEF7E6] px-4 py-3 text-xs font-medium text-[#7A5100] dark:border-[#E5A922]/30 dark:bg-[#2B210B] dark:text-[#F6C85F]">
          <span className="font-bold">{t.common.revisingBanner}:</span>{' '}
          {t.common.originalPreservedNote}
        </div>
      )}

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

          {unitToast && (
            <div className="flex items-center gap-2 rounded-xl border border-[#B7DEC8] bg-[#EAF7F0] px-3.5 py-2 text-xs font-semibold text-[#0B4F35] dark:border-[#255C42] dark:bg-[#123325] dark:text-[#6EE7B7]">
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{unitToast}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSaveUnitCost}
              disabled={!unitResult.ok}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B4F35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#083D29] disabled:opacity-45"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{isEditingUnit ? t.common.updateRevision : t.common.saveToHistory}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setBulkCost('');
                setExtraCosts('0');
                setUnitsPerPack('');
                setTargetMarkup(settings.defaultMarkup);
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D4DFD7] bg-white px-3.5 py-2 text-xs font-semibold text-[#0E241B] hover:bg-[#F3F6F4] dark:border-[#243E32] dark:bg-[#162D23] dark:text-[#EEF3EF]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.common.reset}</span>
            </button>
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

          {beToast && (
            <div className="flex items-center gap-2 rounded-xl border border-[#B7DEC8] bg-[#EAF7F0] px-3.5 py-2 text-xs font-semibold text-[#0B4F35] dark:border-[#255C42] dark:bg-[#123325] dark:text-[#6EE7B7]">
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{beToast}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSaveBreakEven}
              disabled={!breakEvenResult.ok}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B4F35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#083D29] disabled:opacity-45"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{isEditingBreakEven ? t.common.updateRevision : t.common.saveToHistory}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFixedCosts('');
                setSellingPrice('');
                setVariableCost('');
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D4DFD7] bg-white px-3.5 py-2 text-xs font-semibold text-[#0E241B] hover:bg-[#F3F6F4] dark:border-[#243E32] dark:bg-[#162D23] dark:text-[#EEF3EF]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.common.reset}</span>
            </button>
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
