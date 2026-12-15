import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Delete,
  RefreshCw,
  RotateCcw,
  Save,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  calculateChange,
  calculateDiscount,
  calculateMarkup,
  calculateMpesaFee,
  calculateProfit,
  calculateUsdKes,
  calculateVAT,
  type FxDirection,
  type VatMode,
} from '../engine/calculators';
import { formatKES, formatPercent } from '../engine/decimalMath';
import type {
  AppSettings,
  CalculationRecord,
  CalculatorType,
  MpesaTransactionType,
} from '../engine/types';
import type { TranslationBundle } from '../i18n/translations';

export interface SaveDraftPayload {
  type: Exclude<CalculatorType, 'normal'>;
  title: string;
  summary: string;
  inputs: Record<string, string | number | boolean>;
  outputs: Record<string, string | number | boolean>;
}

interface SharedCalcProps {
  t: TranslationBundle;
  settings: AppSettings;
  editingRecord: CalculationRecord | null;
  onSaveRecord: (draft: SaveDraftPayload) => void;
  onCancelEdit: () => void;
}

// ---------------------------------------------------------------------------
// Shared UI Primitives
// ---------------------------------------------------------------------------
const CalcHeader: React.FC<{
  title: string;
  subtitle: string;
  isEditing: boolean;
  t: TranslationBundle;
  onCancelEdit: () => void;
}> = ({ title, subtitle, isEditing, t, onCancelEdit }) => (
  <div className="space-y-3">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0E241B] dark:text-[#EEF3EF]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[#4B6358] dark:text-[#A2B8AD]">{subtitle}</p>
      </div>
      {isEditing && (
        <button
          type="button"
          onClick={onCancelEdit}
          className="min-h-[42px] rounded-xl border border-[#D4DFD7] bg-white px-4 py-2 text-xs font-semibold text-[#0E241B] hover:bg-[#F3F6F4] dark:border-[#243E32] dark:bg-[#162D23] dark:text-[#EEF3EF]"
        >
          {t.common.cancelEdit}
        </button>
      )}
    </div>

    {isEditing && (
      <div className="rounded-xl border border-[#E5A922]/50 bg-[#FEF7E6] px-4 py-3 text-xs font-medium text-[#7A5100] dark:border-[#E5A922]/30 dark:bg-[#2B210B] dark:text-[#F6C85F]">
        <span className="font-bold">{t.common.revisingBanner}:</span>{' '}
        {t.common.originalPreservedNote}
      </div>
    )}
  </div>
);

const NumberField: React.FC<{
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  suffix?: string;
  prefix?: string;
  error?: string | null;
  backspaceLabel: string;
}> = ({ id, label, value, onChange, placeholder = '0', suffix, prefix, error, backspaceLabel }) => (
  <div>
    <label
      htmlFor={id}
      className="mb-1.5 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
    >
      {label}
    </label>
    <div
      className={`flex min-h-[50px] items-center rounded-xl border bg-white px-3.5 transition-colors focus-within:ring-2 dark:bg-[#0D1E17] ${
        error
          ? 'border-[#C62828] focus-within:ring-[#C62828]/20'
          : 'border-[#CFDCD3] focus-within:border-[#0B4F35] focus-within:ring-[#0B4F35]/15 dark:border-[#284537] dark:focus-within:border-[#49A078]'
      }`}
    >
      {prefix && (
        <span className="mr-2 font-mono-tabular text-xs font-bold text-[#5C756A] dark:text-[#8DA99B]">
          {prefix}
        </span>
      )}
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent py-2 font-mono-tabular text-lg font-semibold text-[#0E241B] outline-none placeholder:text-[#9CB0A5] dark:text-[#EEF3EF] dark:placeholder:text-[#4F6E5F]"
      />
      {suffix && (
        <span className="ml-2 font-mono-tabular text-xs font-bold text-[#5C756A] dark:text-[#8DA99B]">
          {suffix}
        </span>
      )}
      {value.length > 0 && (
        <button
          type="button"
          onClick={() => onChange(value.slice(0, -1))}
          title={backspaceLabel}
          aria-label={backspaceLabel}
          className="ml-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#5C756A] hover:bg-[#EFF4F0] hover:text-[#0E241B] dark:text-[#8DA99B] dark:hover:bg-[#193529] dark:hover:text-white"
        >
          <Delete className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
    {error && (
      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B92525] dark:text-[#F58B8B]">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{error}</span>
      </p>
    )}
  </div>
);

const MetricRow: React.FC<{
  label: string;
  value: string;
  highlight?: boolean;
  tone?: 'default' | 'positive' | 'negative' | 'gold';
}> = ({ label, value, highlight = false, tone = 'default' }) => {
  let valueColor = 'text-[#0E241B] dark:text-[#EEF3EF]';
  if (tone === 'positive') valueColor = 'text-[#0B4F35] dark:text-[#6EE7B7]';
  if (tone === 'negative') valueColor = 'text-[#B92525] dark:text-[#F58B8B]';
  if (tone === 'gold') valueColor = 'text-[#946200] dark:text-[#F6C85F]';

  return (
    <div
      className={`flex items-baseline justify-between gap-4 py-3 ${
        highlight
          ? 'rounded-xl bg-[#F3F7F4] px-4 dark:bg-[#162F24]'
          : 'border-b border-[#EBF0EC] last:border-b-0 dark:border-[#1D352B]'
      }`}
    >
      <span className="text-sm text-[#4B6358] dark:text-[#A5BCB1]">{label}</span>
      <span
        className={`font-mono-tabular font-bold ${
          highlight ? 'text-xl sm:text-2xl' : 'text-base'
        } ${valueColor}`}
      >
        {value}
      </span>
    </div>
  );
};

const ActionFooter: React.FC<{
  t: TranslationBundle;
  canSave: boolean;
  isEditing: boolean;
  savedToast: string | null;
  onReset: () => void;
  onSave: () => void;
}> = ({ t, canSave, isEditing, savedToast, onReset, onSave }) => (
  <div className="space-y-3 pt-2">
    {savedToast && (
      <div className="flex items-center gap-2 rounded-xl border border-[#B7DEC8] bg-[#EAF7F0] px-4 py-2.5 text-xs font-semibold text-[#0B4F35] dark:border-[#255C42] dark:bg-[#123325] dark:text-[#6EE7B7]">
        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{savedToast}</span>
      </div>
    )}
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onSave}
        disabled={!canSave}
        className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B4F35] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#083D29] disabled:cursor-not-allowed disabled:opacity-45"
      >
        <Save className="h-4 w-4" aria-hidden="true" />
        <span>{isEditing ? t.common.updateRevision : t.common.saveToHistory}</span>
      </button>
      <button
        type="button"
        onClick={onReset}
        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#D4DFD7] bg-white px-4 py-2.5 text-sm font-semibold text-[#0E241B] hover:bg-[#F3F6F4] dark:border-[#243E32] dark:bg-[#162D23] dark:text-[#EEF3EF] dark:hover:bg-[#1E3B2F]"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        <span>{t.common.reset}</span>
      </button>
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// 1. VAT Calculator
// ---------------------------------------------------------------------------
export const VatCalculatorView: React.FC<SharedCalcProps> = ({
  t,
  settings,
  editingRecord,
  onSaveRecord,
  onCancelEdit,
}) => {
  const [mode, setMode] = useState<VatMode>('exclude_to_include');
  const [amount, setAmount] = useState('1000');
  const [rate, setRate] = useState(settings.vatRate);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  useEffect(() => {
    if (editingRecord && editingRecord.type === 'vat') {
      setMode(
        editingRecord.inputs.mode === 'include_to_exclude'
          ? 'include_to_exclude'
          : 'exclude_to_include'
      );
      setAmount(String(editingRecord.inputs.amount ?? ''));
      setRate(String(editingRecord.inputs.rate ?? settings.vatRate));
    }
  }, [editingRecord, settings.vatRate]);

  const result = calculateVAT({
    amount,
    rate,
    mode,
    roundingMode: settings.roundingMode,
  });

  const amountError = !result.ok && result.field === 'amount' ? t.errors[result.code] : null;
  const rateError = !result.ok && result.field === 'rate' ? t.errors[result.code] : null;

  const handleSave = () => {
    if (!result.ok) return;
    const orig = formatKES(result.data.originalExclVat, settings.roundingMode);
    const vat = formatKES(result.data.vatAmount, settings.roundingMode);
    const finalP = formatKES(result.data.finalInclVat, settings.roundingMode);
    onSaveRecord({
      type: 'vat',
      title: t.nav.vat,
      summary: `${orig} + ${rate}% VAT (${vat}) = ${finalP}`,
      inputs: { amount, rate, mode },
      outputs: {
        originalExclVat: orig,
        vatAmount: vat,
        finalInclVat: finalP,
      },
    });
    setSavedToast(editingRecord ? t.common.revisedToast : t.common.savedToast);
    setTimeout(() => setSavedToast(null), 3000);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <CalcHeader
        title={t.vat.title}
        subtitle={t.vat.subtitle}
        isEditing={!!editingRecord}
        t={t}
        onCancelEdit={onCancelEdit}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
          {/* Mode Switch */}
          <div className="grid grid-cols-1 gap-2 rounded-xl bg-[#EFF4F0] p-1.5 sm:grid-cols-2 dark:bg-[#0D1E17]">
            <button
              type="button"
              onClick={() => setMode('exclude_to_include')}
              className={`min-h-[42px] rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                mode === 'exclude_to_include'
                  ? 'bg-[#0B4F35] text-white'
                  : 'text-[#4B6358] hover:text-[#0E241B] dark:text-[#9BB5A8] dark:hover:text-white'
              }`}
            >
              {t.vat.modeAdd}
            </button>
            <button
              type="button"
              onClick={() => setMode('include_to_exclude')}
              className={`min-h-[42px] rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                mode === 'include_to_exclude'
                  ? 'bg-[#0B4F35] text-white'
                  : 'text-[#4B6358] hover:text-[#0E241B] dark:text-[#9BB5A8] dark:hover:text-white'
              }`}
            >
              {t.vat.modeExtract}
            </button>
          </div>

          <NumberField
            id="vat-amount"
            label={
              mode === 'exclude_to_include' ? t.vat.amountExclLabel : t.vat.amountInclLabel
            }
            value={amount}
            onChange={setAmount}
            prefix={t.common.kes}
            error={amountError}
            backspaceLabel={t.normal.backspace}
          />

          <NumberField
            id="vat-rate"
            label={t.vat.vatRateLabel}
            value={rate}
            onChange={setRate}
            suffix="%"
            error={rateError}
            backspaceLabel={t.normal.backspace}
          />

          <ActionFooter
            t={t}
            canSave={result.ok}
            isEditing={!!editingRecord}
            savedToast={savedToast}
            onReset={() => {
              setAmount('');
              setRate(settings.vatRate);
            }}
            onSave={handleSave}
          />
        </div>

        <div className="rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <h2 className="mb-3 text-sm font-bold text-[#4B6358] dark:text-[#9BB5A8]">
            {t.history.outputsLabel}
          </h2>
          {result.ok ? (
            <div className="space-y-1">
              <MetricRow
                label={t.vat.originalPrice}
                value={formatKES(result.data.originalExclVat, settings.roundingMode)}
              />
              <MetricRow
                label={`${t.vat.vatAmount} (${result.data.rate.toString()}%)`}
                value={formatKES(result.data.vatAmount, settings.roundingMode)}
                tone="gold"
              />
              <div className="pt-2">
                <MetricRow
                  label={t.vat.finalPrice}
                  value={formatKES(result.data.finalInclVat, settings.roundingMode)}
                  highlight
                  tone="positive"
                />
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#F7FAF8] p-5 text-sm text-[#4B6358] dark:bg-[#0D1E17] dark:text-[#9BB5A8]">
              {t.errors[result.code]}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 2. Profit Calculator
// ---------------------------------------------------------------------------
export const ProfitCalculatorView: React.FC<SharedCalcProps> = ({
  t,
  settings,
  editingRecord,
  onSaveRecord,
  onCancelEdit,
}) => {
  const [buyingPrice, setBuyingPrice] = useState('250');
  const [sellingPrice, setSellingPrice] = useState('320');
  const [quantity, setQuantity] = useState('12');
  const [savedToast, setSavedToast] = useState<string | null>(null);

  useEffect(() => {
    if (editingRecord && editingRecord.type === 'profit') {
      setBuyingPrice(String(editingRecord.inputs.buyingPrice ?? ''));
      setSellingPrice(String(editingRecord.inputs.sellingPrice ?? ''));
      setQuantity(String(editingRecord.inputs.quantity ?? '1'));
    }
  }, [editingRecord]);

  const result = calculateProfit({
    buyingPrice,
    sellingPrice,
    quantity,
    roundingMode: settings.roundingMode,
  });

  const handleSave = () => {
    if (!result.ok) return;
    const profitStr = formatKES(result.data.totalProfit, settings.roundingMode);
    const marginStr = formatPercent(result.data.profitMarginPercent);
    onSaveRecord({
      type: 'profit',
      title: t.nav.profit,
      summary: `${quantity}× (${buyingPrice} → ${sellingPrice}) · ${
        result.data.isLoss ? t.profit.totalLoss : t.profit.totalProfit
      }: ${profitStr} (${marginStr})`,
      inputs: { buyingPrice, sellingPrice, quantity },
      outputs: {
        totalBuyingCost: formatKES(result.data.totalBuyingCost, settings.roundingMode),
        totalSalesRevenue: formatKES(result.data.totalSalesRevenue, settings.roundingMode),
        totalProfit: profitStr,
        profitMarginPercent: marginStr,
        profitPerItem: formatKES(result.data.profitPerItem, settings.roundingMode),
      },
    });
    setSavedToast(editingRecord ? t.common.revisedToast : t.common.savedToast);
    setTimeout(() => setSavedToast(null), 3000);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <CalcHeader
        title={t.profit.title}
        subtitle={t.profit.subtitle}
        isEditing={!!editingRecord}
        t={t}
        onCancelEdit={onCancelEdit}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <NumberField
            id="profit-buy"
            label={t.profit.buyingPrice}
            value={buyingPrice}
            onChange={setBuyingPrice}
            prefix={t.common.kes}
            error={!result.ok && result.field === 'buyingPrice' ? t.errors[result.code] : null}
            backspaceLabel={t.normal.backspace}
          />
          <NumberField
            id="profit-sell"
            label={t.profit.sellingPrice}
            value={sellingPrice}
            onChange={setSellingPrice}
            prefix={t.common.kes}
            error={!result.ok && result.field === 'sellingPrice' ? t.errors[result.code] : null}
            backspaceLabel={t.normal.backspace}
          />
          <NumberField
            id="profit-qty"
            label={t.profit.quantity}
            value={quantity}
            onChange={setQuantity}
            error={!result.ok && result.field === 'quantity' ? t.errors[result.code] : null}
            backspaceLabel={t.normal.backspace}
          />

          <ActionFooter
            t={t}
            canSave={result.ok}
            isEditing={!!editingRecord}
            savedToast={savedToast}
            onReset={() => {
              setBuyingPrice('');
              setSellingPrice('');
              setQuantity('1');
            }}
            onSave={handleSave}
          />
        </div>

        <div className="rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <h2 className="mb-3 text-sm font-bold text-[#4B6358] dark:text-[#9BB5A8]">
            {t.history.outputsLabel}
          </h2>
          {result.ok ? (
            <div className="space-y-1">
              <div
                className={`mb-3 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold ${
                  result.data.isLoss
                    ? 'bg-[#FCEAEA] text-[#A62121] dark:bg-[#3A1717] dark:text-[#F58B8B]'
                    : 'bg-[#EAF7F0] text-[#0B4F35] dark:bg-[#123325] dark:text-[#6EE7B7]'
                }`}
              >
                {result.data.isLoss ? (
                  <TrendingDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <TrendingUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {result.data.isLoss
                    ? t.profit.totalLoss
                    : result.data.isBreakEven
                    ? t.profit.breakEven
                    : t.profit.totalProfit}
                </span>
              </div>

              <MetricRow
                label={result.data.isLoss ? t.profit.totalLoss : t.profit.totalProfit}
                value={formatKES(result.data.totalProfit, settings.roundingMode)}
                highlight
                tone={result.data.isLoss ? 'negative' : 'positive'}
              />
              <MetricRow
                label={t.profit.totalBuyingCost}
                value={formatKES(result.data.totalBuyingCost, settings.roundingMode)}
              />
              <MetricRow
                label={t.profit.totalSalesRevenue}
                value={formatKES(result.data.totalSalesRevenue, settings.roundingMode)}
              />
              <MetricRow
                label={t.profit.profitPerItem}
                value={formatKES(result.data.profitPerItem, settings.roundingMode)}
                tone={result.data.isLoss ? 'negative' : 'positive'}
              />
              <MetricRow
                label={t.profit.profitMargin}
                value={formatPercent(result.data.profitMarginPercent)}
                tone={result.data.isLoss ? 'negative' : 'gold'}
              />
              <MetricRow
                label={t.profit.markupPercent}
                value={formatPercent(result.data.markupPercent)}
              />
            </div>
          ) : (
            <div className="rounded-xl bg-[#F7FAF8] p-5 text-sm text-[#4B6358] dark:bg-[#0D1E17] dark:text-[#9BB5A8]">
              {t.errors[result.code]}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 3. Mark-up Calculator
// ---------------------------------------------------------------------------
export const MarkupCalculatorView: React.FC<SharedCalcProps> = ({
  t,
  settings,
  editingRecord,
  onSaveRecord,
  onCancelEdit,
}) => {
  const [buyingPrice, setBuyingPrice] = useState('400');
  const [markupPercent, setMarkupPercent] = useState(settings.defaultMarkup);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  useEffect(() => {
    if (editingRecord && editingRecord.type === 'markup') {
      setBuyingPrice(String(editingRecord.inputs.buyingPrice ?? ''));
      setMarkupPercent(String(editingRecord.inputs.markupPercent ?? settings.defaultMarkup));
    }
  }, [editingRecord, settings.defaultMarkup]);

  const result = calculateMarkup({
    buyingPrice,
    markupPercent,
    roundingMode: settings.roundingMode,
  });

  const handleSave = () => {
    if (!result.ok) return;
    const sellStr = formatKES(result.data.recommendedSellingPrice, settings.roundingMode);
    const profStr = formatKES(result.data.expectedProfit, settings.roundingMode);
    onSaveRecord({
      type: 'markup',
      title: t.nav.markup,
      summary: `${formatKES(result.data.buyingPrice, settings.roundingMode)} + ${markupPercent}% → ${sellStr}`,
      inputs: { buyingPrice, markupPercent },
      outputs: {
        recommendedSellingPrice: sellStr,
        expectedProfit: profStr,
        resultingMarginPercent: formatPercent(result.data.resultingMarginPercent),
      },
    });
    setSavedToast(editingRecord ? t.common.revisedToast : t.common.savedToast);
    setTimeout(() => setSavedToast(null), 3000);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <CalcHeader
        title={t.markup.title}
        subtitle={t.markup.subtitle}
        isEditing={!!editingRecord}
        t={t}
        onCancelEdit={onCancelEdit}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <NumberField
            id="markup-buy"
            label={t.markup.buyingPrice}
            value={buyingPrice}
            onChange={setBuyingPrice}
            prefix={t.common.kes}
            error={!result.ok && result.field === 'buyingPrice' ? t.errors[result.code] : null}
            backspaceLabel={t.normal.backspace}
          />
          <NumberField
            id="markup-pct"
            label={t.markup.desiredMarkup}
            value={markupPercent}
            onChange={setMarkupPercent}
            suffix="%"
            error={!result.ok && result.field === 'markupPercent' ? t.errors[result.code] : null}
            backspaceLabel={t.normal.backspace}
          />

          <ActionFooter
            t={t}
            canSave={result.ok}
            isEditing={!!editingRecord}
            savedToast={savedToast}
            onReset={() => {
              setBuyingPrice('');
              setMarkupPercent(settings.defaultMarkup);
            }}
            onSave={handleSave}
          />
        </div>

        <div className="rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <h2 className="mb-3 text-sm font-bold text-[#4B6358] dark:text-[#9BB5A8]">
            {t.history.outputsLabel}
          </h2>
          {result.ok ? (
            <div className="space-y-1">
              <MetricRow
                label={t.markup.recommendedPrice}
                value={formatKES(result.data.recommendedSellingPrice, settings.roundingMode)}
                highlight
                tone="positive"
              />
              <MetricRow
                label={t.markup.expectedProfit}
                value={formatKES(result.data.expectedProfit, settings.roundingMode)}
                tone="gold"
              />
              <MetricRow
                label={t.markup.resultingMargin}
                value={formatPercent(result.data.resultingMarginPercent)}
              />
            </div>
          ) : (
            <div className="rounded-xl bg-[#F7FAF8] p-5 text-sm text-[#4B6358] dark:bg-[#0D1E17] dark:text-[#9BB5A8]">
              {t.errors[result.code]}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 4. Discount Calculator
// ---------------------------------------------------------------------------
export const DiscountCalculatorView: React.FC<SharedCalcProps> = ({
  t,
  settings,
  editingRecord,
  onSaveRecord,
  onCancelEdit,
}) => {
  const [originalPrice, setOriginalPrice] = useState('1500');
  const [discountPercent, setDiscountPercent] = useState('10');
  const [savedToast, setSavedToast] = useState<string | null>(null);

  useEffect(() => {
    if (editingRecord && editingRecord.type === 'discount') {
      setOriginalPrice(String(editingRecord.inputs.originalPrice ?? ''));
      setDiscountPercent(String(editingRecord.inputs.discountPercent ?? ''));
    }
  }, [editingRecord]);

  const result = calculateDiscount({
    originalPrice,
    discountPercent,
    roundingMode: settings.roundingMode,
  });

  const handleSave = () => {
    if (!result.ok) return;
    const origStr = formatKES(result.data.originalPrice, settings.roundingMode);
    const finalStr = formatKES(result.data.finalPrice, settings.roundingMode);
    const discStr = formatKES(result.data.discountAmount, settings.roundingMode);
    onSaveRecord({
      type: 'discount',
      title: t.nav.discount,
      summary: `${origStr} − ${discountPercent}% (${discStr}) = ${finalStr}`,
      inputs: { originalPrice, discountPercent },
      outputs: {
        discountAmount: discStr,
        finalPrice: finalStr,
      },
    });
    setSavedToast(editingRecord ? t.common.revisedToast : t.common.savedToast);
    setTimeout(() => setSavedToast(null), 3000);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <CalcHeader
        title={t.discount.title}
        subtitle={t.discount.subtitle}
        isEditing={!!editingRecord}
        t={t}
        onCancelEdit={onCancelEdit}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <NumberField
            id="disc-price"
            label={t.discount.originalPrice}
            value={originalPrice}
            onChange={setOriginalPrice}
            prefix={t.common.kes}
            error={!result.ok && result.field === 'originalPrice' ? t.errors[result.code] : null}
            backspaceLabel={t.normal.backspace}
          />
          <NumberField
            id="disc-pct"
            label={t.discount.discountPercent}
            value={discountPercent}
            onChange={setDiscountPercent}
            suffix="%"
            error={!result.ok && result.field === 'discountPercent' ? t.errors[result.code] : null}
            backspaceLabel={t.normal.backspace}
          />

          <ActionFooter
            t={t}
            canSave={result.ok}
            isEditing={!!editingRecord}
            savedToast={savedToast}
            onReset={() => {
              setOriginalPrice('');
              setDiscountPercent('0');
            }}
            onSave={handleSave}
          />
        </div>

        <div className="rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <h2 className="mb-3 text-sm font-bold text-[#4B6358] dark:text-[#9BB5A8]">
            {t.history.outputsLabel}
          </h2>
          {result.ok ? (
            <div className="space-y-1">
              <MetricRow
                label={t.discount.finalPrice}
                value={formatKES(result.data.finalPrice, settings.roundingMode)}
                highlight
                tone="positive"
              />
              <MetricRow
                label={t.discount.discountAmount}
                value={formatKES(result.data.discountAmount, settings.roundingMode)}
                tone="gold"
              />
              <MetricRow
                label={t.discount.youSave}
                value={formatPercent(result.data.discountPercent)}
              />
            </div>
          ) : (
            <div className="rounded-xl bg-[#F7FAF8] p-5 text-sm text-[#4B6358] dark:bg-[#0D1E17] dark:text-[#9BB5A8]">
              {t.errors[result.code]}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5. M-Pesa Fee Estimator
// ---------------------------------------------------------------------------
export const MpesaCalculatorView: React.FC<SharedCalcProps> = ({
  t,
  settings,
  editingRecord,
  onSaveRecord,
  onCancelEdit,
}) => {
  const [amount, setAmount] = useState('1500');
  const [txType, setTxType] = useState<MpesaTransactionType>('send_money');
  const [showTable, setShowTable] = useState(false);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  useEffect(() => {
    if (editingRecord && editingRecord.type === 'mpesa') {
      setAmount(String(editingRecord.inputs.amount ?? ''));
      const savedType = editingRecord.inputs.transactionType as MpesaTransactionType;
      if (savedType && settings.mpesaTariffs[savedType]) {
        setTxType(savedType);
      }
    }
  }, [editingRecord, settings.mpesaTariffs]);

  const schedule = settings.mpesaTariffs[txType];
  const result = calculateMpesaFee({
    amount,
    transactionType: txType,
    tariffs: settings.mpesaTariffs,
    roundingMode: settings.roundingMode,
  });

  const handleSave = () => {
    if (!result.ok) return;
    const amtStr = formatKES(result.data.amount, settings.roundingMode);
    const feeStr = formatKES(result.data.fee, settings.roundingMode);
    onSaveRecord({
      type: 'mpesa',
      title: t.nav.mpesa,
      summary: `${t.mpesa.types[txType]} · ${amtStr} · Fee: ${feeStr}`,
      inputs: { amount, transactionType: txType },
      outputs: {
        fee: feeStr,
        totalWithFee: formatKES(result.data.totalWithFee, settings.roundingMode),
        netAfterFee: formatKES(result.data.netAfterFee, settings.roundingMode),
        bandLabel: result.data.bandLabel,
      },
    });
    setSavedToast(editingRecord ? t.common.revisedToast : t.common.savedToast);
    setTimeout(() => setSavedToast(null), 3000);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <CalcHeader
        title={t.mpesa.title}
        subtitle={t.mpesa.subtitle}
        isEditing={!!editingRecord}
        t={t}
        onCancelEdit={onCancelEdit}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <div>
            <label
              htmlFor="mpesa-type"
              className="mb-1.5 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
            >
              {t.mpesa.transactionType}
            </label>
            <select
              id="mpesa-type"
              value={txType}
              onChange={(e) => setTxType(e.target.value as MpesaTransactionType)}
              className="min-h-[50px] w-full rounded-xl border border-[#CFDCD3] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0E241B] outline-none focus:border-[#0B4F35] dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
            >
              {(Object.keys(t.mpesa.types) as MpesaTransactionType[]).map((key) => (
                <option key={key} value={key}>
                  {t.mpesa.types[key]}
                </option>
              ))}
            </select>
          </div>

          <NumberField
            id="mpesa-amount"
            label={t.mpesa.amountLabel}
            value={amount}
            onChange={setAmount}
            prefix={t.common.kes}
            error={
              !result.ok
                ? result.message ?? t.errors[result.code]
                : null
            }
            backspaceLabel={t.normal.backspace}
          />

          <ActionFooter
            t={t}
            canSave={result.ok}
            isEditing={!!editingRecord}
            savedToast={savedToast}
            onReset={() => setAmount('')}
            onSave={handleSave}
          />
        </div>

        <div className="space-y-4 rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <h2 className="text-sm font-bold text-[#4B6358] dark:text-[#9BB5A8]">
            {t.history.outputsLabel}
          </h2>
          {result.ok ? (
            <div className="space-y-1">
              <MetricRow
                label={t.mpesa.estimatedFee}
                value={formatKES(result.data.fee, settings.roundingMode)}
                highlight
                tone="gold"
              />
              <MetricRow
                label={t.mpesa.totalToSend}
                value={formatKES(result.data.totalWithFee, settings.roundingMode)}
                tone="positive"
              />
              <MetricRow
                label={t.mpesa.netReceived}
                value={formatKES(result.data.netAfterFee, settings.roundingMode)}
              />
              <MetricRow label={t.mpesa.matchedBand} value={result.data.bandLabel} />

              <p className="pt-2 text-xs leading-relaxed text-[#4B6358] dark:text-[#A2B8AD]">
                {result.data.feeBearer === 'merchant'
                  ? t.mpesa.merchantFeeNote
                  : t.mpesa.customerFeeNote}
              </p>
              {txType === 'paybill_customer' && (
                <p className="text-xs leading-relaxed text-[#946200] dark:text-[#F6C85F]">
                  {t.mpesa.paybillBouquetNote}
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-xl bg-[#F7FAF8] p-5 text-sm text-[#4B6358] dark:bg-[#0D1E17] dark:text-[#9BB5A8]">
              {result.message ?? t.errors[result.code]}
            </div>
          )}

          {/* Tariff Citation */}
          <div className="border-t border-[#EBF0EC] pt-3 text-xs text-[#4B6358] dark:border-[#1D352B] dark:text-[#9BB5A8]">
            <div>
              <span className="font-semibold">{t.mpesa.tariffSource}:</span> {schedule.source}
            </div>
            <div className="mt-0.5">
              <span className="font-semibold">{t.mpesa.effectiveDate}:</span>{' '}
              {schedule.effectiveDate}
            </div>

            <button
              type="button"
              onClick={() => setShowTable((v) => !v)}
              className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 text-xs font-bold text-[#0B4F35] hover:underline dark:text-[#6EE7B7]"
            >
              <span>{showTable ? t.mpesa.hideTariffTable : t.mpesa.viewTariffTable}</span>
              {showTable ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {showTable && (
              <div className="mt-3 max-h-60 overflow-y-auto rounded-xl border border-[#E2EAE4] dark:border-[#223C30]">
                <table className="w-full text-left font-mono-tabular text-xs">
                  <thead className="bg-[#F3F7F4] text-[#2E473B] dark:bg-[#0D1E17] dark:text-[#B8CEC3]">
                    <tr>
                      <th className="px-3 py-2 font-semibold">{t.mpesa.bandRange}</th>
                      <th className="px-3 py-2 text-right font-semibold">{t.mpesa.bandFee}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECF1ED] dark:divide-[#1D352B]">
                    {schedule.bands.map((b, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-1.5">
                          {b.min.toLocaleString()} – {b.max.toLocaleString()}
                        </td>
                        <td className="px-3 py-1.5 text-right font-semibold">
                          {b.fee === null
                            ? 'N/A'
                            : b.percentageFee
                            ? `${b.percentageFee}% (max ${b.maxFeeCap})`
                            : b.fee === 0
                            ? 'Free'
                            : b.fee.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 6. Change Calculator
// ---------------------------------------------------------------------------
const QUICK_CASH_NOTES = [50, 100, 200, 500, 1000];

export const ChangeCalculatorView: React.FC<SharedCalcProps> = ({
  t,
  settings,
  editingRecord,
  onSaveRecord,
  onCancelEdit,
}) => {
  const [totalPurchase, setTotalPurchase] = useState('345');
  const [amountReceived, setAmountReceived] = useState('500');
  const [savedToast, setSavedToast] = useState<string | null>(null);

  useEffect(() => {
    if (editingRecord && editingRecord.type === 'change') {
      setTotalPurchase(String(editingRecord.inputs.totalPurchase ?? ''));
      setAmountReceived(String(editingRecord.inputs.amountReceived ?? ''));
    }
  }, [editingRecord]);

  const result = calculateChange({
    totalPurchase,
    amountReceived,
    roundingMode: settings.roundingMode,
  });

  const addQuickCash = (note: number) => {
    const current = Number(amountReceived.replace(/,/g, '')) || 0;
    setAmountReceived(String(current + note));
  };

  const handleSave = () => {
    if (!result.ok) return;
    const totalStr = formatKES(result.data.totalPurchase, settings.roundingMode);
    const recStr = formatKES(result.data.amountReceived, settings.roundingMode);
    const chgStr = result.data.isInsufficient
      ? `-${formatKES(result.data.shortfall, settings.roundingMode)}`
      : formatKES(result.data.change, settings.roundingMode);

    onSaveRecord({
      type: 'change',
      title: t.nav.change,
      summary: `${recStr} − ${totalStr} = ${
        result.data.isInsufficient ? `${t.change.insufficientTitle} (${chgStr})` : chgStr
      }`,
      inputs: { totalPurchase, amountReceived },
      outputs: {
        change: chgStr,
        isInsufficient: result.data.isInsufficient,
      },
    });
    setSavedToast(editingRecord ? t.common.revisedToast : t.common.savedToast);
    setTimeout(() => setSavedToast(null), 3000);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <CalcHeader
        title={t.change.title}
        subtitle={t.change.subtitle}
        isEditing={!!editingRecord}
        t={t}
        onCancelEdit={onCancelEdit}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <NumberField
            id="chg-total"
            label={t.change.totalPurchase}
            value={totalPurchase}
            onChange={setTotalPurchase}
            prefix={t.common.kes}
            error={!result.ok && result.field === 'totalPurchase' ? t.errors[result.code] : null}
            backspaceLabel={t.normal.backspace}
          />

          <NumberField
            id="chg-received"
            label={t.change.amountReceived}
            value={amountReceived}
            onChange={setAmountReceived}
            prefix={t.common.kes}
            error={!result.ok && result.field === 'amountReceived' ? t.errors[result.code] : null}
            backspaceLabel={t.normal.backspace}
          />

          <div>
            <div className="mb-2 text-xs font-semibold text-[#4B6358] dark:text-[#9BB5A8]">
              {t.change.quickCash}
            </div>
            <div className="flex flex-wrap gap-2">
              {QUICK_CASH_NOTES.map((note) => (
                <button
                  key={note}
                  type="button"
                  onClick={() => addQuickCash(note)}
                  className="min-h-[40px] rounded-xl border border-[#D4DFD7] bg-[#F7FAF8] px-3 py-1.5 font-mono-tabular text-xs font-bold text-[#0E241B] hover:border-[#0B4F35] hover:bg-[#EAF4EE] dark:border-[#254033] dark:bg-[#0D1E17] dark:text-[#EEF3EF] dark:hover:border-[#49A078]"
                >
                  +{note}
                </button>
              ))}
              {totalPurchase && (
                <button
                  type="button"
                  onClick={() => setAmountReceived(totalPurchase)}
                  className="min-h-[40px] rounded-xl border border-[#E5A922]/60 bg-[#FEF7E6] px-3 py-1.5 text-xs font-bold text-[#7A5100] hover:bg-[#FCEBBF] dark:bg-[#2B210B] dark:text-[#F6C85F]"
                >
                  {t.change.exactPayment.split('—')[0].trim()}
                </button>
              )}
            </div>
          </div>

          <ActionFooter
            t={t}
            canSave={result.ok}
            isEditing={!!editingRecord}
            savedToast={savedToast}
            onReset={() => {
              setTotalPurchase('');
              setAmountReceived('');
            }}
            onSave={handleSave}
          />
        </div>

        <div className="rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <h2 className="mb-3 text-sm font-bold text-[#4B6358] dark:text-[#9BB5A8]">
            {t.history.outputsLabel}
          </h2>
          {result.ok ? (
            <div className="space-y-4">
              {result.data.isInsufficient ? (
                <div className="rounded-2xl border border-[#E6B8B8] bg-[#FCEAEA] p-5 dark:border-[#6A2B2B] dark:bg-[#3A1717]">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#9E1C1C] dark:text-[#F58B8B]">
                    <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{t.change.insufficientTitle}</span>
                  </div>
                  <p className="mt-2 text-xs text-[#7D1818] dark:text-[#F5B5B5]">
                    {t.change.insufficientBody}
                  </p>
                  <div className="mt-1 font-mono-tabular text-3xl font-extrabold text-[#9E1C1C] dark:text-[#F58B8B]">
                    {formatKES(result.data.shortfall, settings.roundingMode)}
                  </div>
                </div>
              ) : result.data.isExact ? (
                <div className="rounded-2xl border border-[#B7DEC8] bg-[#EAF7F0] p-5 text-center dark:border-[#255C42] dark:bg-[#123325]">
                  <div className="text-base font-bold text-[#0B4F35] dark:text-[#6EE7B7]">
                    {t.change.exactPayment}
                  </div>
                  <div className="mt-1 font-mono-tabular text-3xl font-extrabold text-[#0B4F35] dark:text-[#6EE7B7]">
                    {formatKES(0, settings.roundingMode)}
                  </div>
                </div>
              ) : (
                <>
                  <MetricRow
                    label={t.change.customerChange}
                    value={formatKES(result.data.change, settings.roundingMode)}
                    highlight
                    tone="positive"
                  />

                  {result.data.denominations.length > 0 && (
                    <div className="pt-2">
                      <div className="mb-2 text-xs font-semibold text-[#4B6358] dark:text-[#9BB5A8]">
                        {t.change.denominationGuide}
                      </div>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {result.data.denominations.map((d) => (
                          <div
                            key={d.value}
                            className="flex items-center justify-between rounded-xl border border-[#E2EAE4] bg-[#F7FAF8] px-3 py-2 font-mono-tabular text-xs dark:border-[#243E32] dark:bg-[#0D1E17]"
                          >
                            <span className="font-bold text-[#0E241B] dark:text-[#EEF3EF]">
                              KES {d.value}
                            </span>
                            <span className="font-semibold text-[#0B4F35] dark:text-[#6EE7B7]">
                              {d.count}
                              {t.change.notesCoinsUnit}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="rounded-xl bg-[#F7FAF8] p-5 text-sm text-[#4B6358] dark:bg-[#0D1E17] dark:text-[#9BB5A8]">
              {t.errors[result.code]}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 7. USD ↔ KES Currency Converter
// ---------------------------------------------------------------------------
export const FxCalculatorView: React.FC<
  SharedCalcProps & { onUpdateRate: (rate: string, date: string, source: string) => void }
> = ({ t, settings, editingRecord, onSaveRecord, onCancelEdit, onUpdateRate }) => {
  const [direction, setDirection] = useState<FxDirection>('usd_to_kes');
  const [amount, setAmount] = useState('100');
  const [rate, setRate] = useState(settings.usdKesRate);
  const [spreadPercent, setSpreadPercent] = useState('0');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [rateStatus, setRateStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  useEffect(() => {
    if (editingRecord && editingRecord.type === 'fx') {
      setDirection(editingRecord.inputs.direction === 'kes_to_usd' ? 'kes_to_usd' : 'usd_to_kes');
      setAmount(String(editingRecord.inputs.amount ?? ''));
      setRate(String(editingRecord.inputs.rate ?? settings.usdKesRate));
      setSpreadPercent(String(editingRecord.inputs.spreadPercent ?? '0'));
    }
  }, [editingRecord, settings.usdKesRate]);

  const result = calculateUsdKes({
    amount,
    rate,
    direction,
    spreadPercent,
    roundingMode: settings.roundingMode,
  });

  const handleRefreshLiveRate = async () => {
    setIsRefreshing(true);
    setRateStatus(null);
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD', {
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) throw new Error('HTTP error');
      const data = (await res.json()) as {
        rates?: { KES?: number };
      };
      const kes = data?.rates?.KES;
      if (typeof kes !== 'number' || !Number.isFinite(kes) || kes <= 0) {
        throw new Error('Invalid KES rate');
      }
      const nextRate = kes.toFixed(2);
      const today = new Date().toISOString().slice(0, 10);
      const src = 'Open Exchange Rates Live Feed (USD/KES)';
      setRate(nextRate);
      onUpdateRate(nextRate, today, src);
      setRateStatus({ ok: true, msg: `${t.fx.liveUpdatedToast} (1 USD = KES ${nextRate})` });
    } catch {
      setRateStatus({ ok: false, msg: t.fx.liveOfflineError });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSave = () => {
    if (!result.ok) return;
    const isUsdToKes = result.data.direction === 'usd_to_kes';
    const inStr = isUsdToKes
      ? `USD ${result.data.inputAmount.toFixed(2)}`
      : formatKES(result.data.inputAmount, settings.roundingMode);
    const outStr = isUsdToKes
      ? formatKES(result.data.convertedAmount, settings.roundingMode)
      : `USD ${result.data.convertedAmount.toFixed(2)}`;

    onSaveRecord({
      type: 'fx',
      title: t.nav.fx,
      summary: `${inStr} @ ${result.data.effectiveRate.toFixed(2)} = ${outStr}`,
      inputs: { amount, rate, direction, spreadPercent },
      outputs: {
        effectiveRate: result.data.effectiveRate.toFixed(2),
        convertedAmount: outStr,
      },
    });
    setSavedToast(editingRecord ? t.common.revisedToast : t.common.savedToast);
    setTimeout(() => setSavedToast(null), 3000);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <CalcHeader
        title={t.fx.title}
        subtitle={t.fx.subtitle}
        isEditing={!!editingRecord}
        t={t}
        onCancelEdit={onCancelEdit}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#EFF4F0] p-1.5 dark:bg-[#0D1E17]">
            <button
              type="button"
              onClick={() => setDirection('usd_to_kes')}
              className={`min-h-[42px] rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                direction === 'usd_to_kes'
                  ? 'bg-[#0B4F35] text-white'
                  : 'text-[#4B6358] hover:text-[#0E241B] dark:text-[#9BB5A8]'
              }`}
            >
              {t.fx.usdToKes}
            </button>
            <button
              type="button"
              onClick={() => setDirection('kes_to_usd')}
              className={`min-h-[42px] rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                direction === 'kes_to_usd'
                  ? 'bg-[#0B4F35] text-white'
                  : 'text-[#4B6358] hover:text-[#0E241B] dark:text-[#9BB5A8]'
              }`}
            >
              {t.fx.kesToUsd}
            </button>
          </div>

          <NumberField
            id="fx-amount"
            label={direction === 'usd_to_kes' ? t.fx.amountUsd : t.fx.amountKes}
            value={amount}
            onChange={setAmount}
            prefix={direction === 'usd_to_kes' ? 'USD' : t.common.kes}
            error={!result.ok && result.field === 'amount' ? t.errors[result.code] : null}
            backspaceLabel={t.normal.backspace}
          />

          <NumberField
            id="fx-rate"
            label={t.fx.exchangeRateLabel}
            value={rate}
            onChange={setRate}
            prefix={t.common.kes}
            error={!result.ok && result.field === 'rate' ? t.errors[result.code] : null}
            backspaceLabel={t.normal.backspace}
          />

          <NumberField
            id="fx-spread"
            label={t.fx.spreadLabel}
            value={spreadPercent}
            onChange={setSpreadPercent}
            suffix="%"
            error={!result.ok && result.field === 'spreadPercent' ? t.errors[result.code] : null}
            backspaceLabel={t.normal.backspace}
          />

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleRefreshLiveRate}
              disabled={isRefreshing}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#D4DFD7] bg-[#F7FAF8] px-4 py-2 text-xs font-bold text-[#0B4F35] hover:bg-[#EAF4EE] disabled:opacity-60 dark:border-[#254033] dark:bg-[#0D1E17] dark:text-[#6EE7B7]"
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isRefreshing ? t.fx.refreshing : t.fx.refreshLive}</span>
            </button>
            {rateStatus && (
              <p
                className={`text-xs font-medium ${
                  rateStatus.ok
                    ? 'text-[#0B4F35] dark:text-[#6EE7B7]'
                    : 'text-[#946200] dark:text-[#F6C85F]'
                }`}
              >
                {rateStatus.msg}
              </p>
            )}
          </div>

          <ActionFooter
            t={t}
            canSave={result.ok}
            isEditing={!!editingRecord}
            savedToast={savedToast}
            onReset={() => {
              setAmount('');
              setRate(settings.usdKesRate);
              setSpreadPercent('0');
            }}
            onSave={handleSave}
          />
        </div>

        <div className="space-y-4 rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <h2 className="text-sm font-bold text-[#4B6358] dark:text-[#9BB5A8]">
            {t.history.outputsLabel}
          </h2>
          {result.ok ? (
            <div className="space-y-1">
              <MetricRow
                label={t.fx.convertedResult}
                value={
                  result.data.direction === 'usd_to_kes'
                    ? formatKES(result.data.convertedAmount, settings.roundingMode)
                    : `USD ${result.data.convertedAmount.toFixed(2)}`
                }
                highlight
                tone="positive"
              />
              <MetricRow
                label={t.fx.effectiveRateLabel}
                value={`1 USD = ${formatKES(result.data.effectiveRate, 'half_up')}`}
                tone="gold"
              />
              <MetricRow
                label={t.fx.exchangeRateLabel}
                value={`1 USD = ${formatKES(result.data.baseRate, 'half_up')}`}
              />
            </div>
          ) : (
            <div className="rounded-xl bg-[#F7FAF8] p-5 text-sm text-[#4B6358] dark:bg-[#0D1E17] dark:text-[#9BB5A8]">
              {t.errors[result.code]}
            </div>
          )}

          <div className="border-t border-[#EBF0EC] pt-3 text-xs text-[#4B6358] dark:border-[#1D352B] dark:text-[#9BB5A8]">
            <div>
              <span className="font-semibold">{t.fx.rateSourceLabel}:</span> {settings.usdKesSource}
            </div>
            <div className="mt-0.5">
              <span className="font-semibold">{t.fx.rateDateLabel}:</span> {settings.usdKesUpdatedAt}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

