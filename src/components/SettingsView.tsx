import React, { useState } from 'react';
import { AlertCircle, Check, Globe, Info, Moon, RotateCcw, Save, ShieldCheck, Sun } from 'lucide-react';
import { parseDecimalInput } from '../engine/decimalMath';
import { cloneDefaultTariffs, validateTariffBands } from '../engine/mpesaTariffs';
import type { AppSettings, Language, MpesaBand, MpesaTransactionType, RoundingMode } from '../engine/types';
import type { TranslationBundle } from '../i18n/translations';
import { ConfirmModal } from './ConfirmModal';

interface SettingsViewProps {
  t: TranslationBundle;
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onResetDefaults: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  t,
  settings,
  onUpdateSettings,
  onResetDefaults,
}) => {
  const [vatInput, setVatInput] = useState(settings.vatRate);
  const [markupInput, setMarkupInput] = useState(settings.defaultMarkup);
  const [usdKesInput, setUsdKesInput] = useState(settings.usdKesRate);
  const [ruleError, setRuleError] = useState<string | null>(null);
  const [ruleSaved, setRuleSaved] = useState(false);

  const [selectedTxType, setSelectedTxType] = useState<MpesaTransactionType>('send_money');
  const [editingBands, setEditingBands] = useState<MpesaBand[]>(
    settings.mpesaTariffs[selectedTxType].bands
  );
  const [effectiveDateInput, setEffectiveDateInput] = useState(
    settings.mpesaTariffs[selectedTxType].effectiveDate
  );
  const [tariffError, setTariffError] = useState<string | null>(null);
  const [tariffSaved, setTariffSaved] = useState(false);

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSelectTxType = (type: MpesaTransactionType) => {
    setSelectedTxType(type);
    setEditingBands(JSON.parse(JSON.stringify(settings.mpesaTariffs[type].bands)) as MpesaBand[]);
    setEffectiveDateInput(settings.mpesaTariffs[type].effectiveDate);
    setTariffError(null);
    setTariffSaved(false);
  };

  const handleSaveBusinessRules = () => {
    const vatRes = parseDecimalInput(vatInput, { allowZero: true, allowNegative: false, max: 100 });
    if (!vatRes.ok) {
      setRuleError(t.errors[vatRes.code === 'exceeds_max' ? 'rate_over_100' : vatRes.code]);
      return;
    }
    const markupRes = parseDecimalInput(markupInput, { allowZero: true, allowNegative: false });
    if (!markupRes.ok) {
      setRuleError(t.errors[markupRes.code]);
      return;
    }
    const usdRes = parseDecimalInput(usdKesInput, { allowZero: false, allowNegative: false });
    if (!usdRes.ok) {
      setRuleError(t.errors[usdRes.code]);
      return;
    }
    setRuleError(null);
    onUpdateSettings({
      ...settings,
      vatRate: vatRes.value.toString(),
      defaultMarkup: markupRes.value.toString(),
      usdKesRate: usdRes.value.toFixed(2),
      usdKesUpdatedAt:
        usdRes.value.toFixed(2) !== settings.usdKesRate
          ? new Date().toISOString().slice(0, 10)
          : settings.usdKesUpdatedAt,
      usdKesSource:
        usdRes.value.toFixed(2) !== settings.usdKesRate
          ? 'Custom Shopkeeper Rate'
          : settings.usdKesSource,
    });
    setRuleSaved(true);
    setTimeout(() => setRuleSaved(false), 2500);
  };

  const handleBandFeeChange = (idx: number, rawFee: string) => {
    const next = [...editingBands];
    const trimmed = rawFee.trim();
    if (trimmed === '' || trimmed.toLowerCase() === 'n/a') {
      next[idx] = { ...next[idx], fee: null };
    } else {
      const parsed = Number(trimmed);
      if (!Number.isNaN(parsed)) {
        next[idx] = { ...next[idx], fee: parsed };
      }
    }
    setEditingBands(next);
  };

  const handleSaveTariffTable = () => {
    const err = validateTariffBands(editingBands);
    if (err) {
      setTariffError(err);
      return;
    }
    setTariffError(null);
    const updatedTariffs = {
      ...settings.mpesaTariffs,
      [selectedTxType]: {
        ...settings.mpesaTariffs[selectedTxType],
        effectiveDate: effectiveDateInput.trim() || settings.mpesaTariffs[selectedTxType].effectiveDate,
        bands: editingBands,
      },
    };
    onUpdateSettings({
      ...settings,
      mpesaTariffs: updatedTariffs,
    });
    setTariffSaved(true);
    setTimeout(() => setTariffSaved(false), 2500);
  };

  const handleResetTariffsOnly = () => {
    const defaults = cloneDefaultTariffs();
    onUpdateSettings({
      ...settings,
      mpesaTariffs: defaults,
    });
    setEditingBands(defaults[selectedTxType].bands);
    setEffectiveDateInput(defaults[selectedTxType].effectiveDate);
    setTariffError(null);
    setTariffSaved(true);
    setTimeout(() => setTariffSaved(false), 2500);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0E241B] dark:text-[#EEF3EF]">
          {t.settings.title}
        </h1>
        <p className="mt-1 text-sm text-[#4B6358] dark:text-[#A2B8AD]">{t.settings.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Business Calculation Rules */}
        <section className="space-y-4 rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <h2 className="text-base font-bold text-[#0E241B] dark:text-[#EEF3EF]">
            {t.settings.businessRulesTitle}
          </h2>

          <div>
            <label
              htmlFor="set-vat"
              className="mb-1.5 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
            >
              {t.settings.defaultVatLabel}
            </label>
            <input
              id="set-vat"
              type="text"
              inputMode="decimal"
              value={vatInput}
              onChange={(e) => setVatInput(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#CFDCD3] bg-white px-3.5 font-mono-tabular text-base font-semibold text-[#0E241B] outline-none focus:border-[#0B4F35] dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
            />
          </div>

          <div>
            <label
              htmlFor="set-markup"
              className="mb-1.5 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
            >
              {t.settings.defaultMarkupLabel}
            </label>
            <input
              id="set-markup"
              type="text"
              inputMode="decimal"
              value={markupInput}
              onChange={(e) => setMarkupInput(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#CFDCD3] bg-white px-3.5 font-mono-tabular text-base font-semibold text-[#0E241B] outline-none focus:border-[#0B4F35] dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
            />
          </div>

          <div>
            <label
              htmlFor="set-usdkes"
              className="mb-1.5 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
            >
              {t.settings.defaultUsdKesLabel}
            </label>
            <input
              id="set-usdkes"
              type="text"
              inputMode="decimal"
              value={usdKesInput}
              onChange={(e) => setUsdKesInput(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#CFDCD3] bg-white px-3.5 font-mono-tabular text-base font-semibold text-[#0E241B] outline-none focus:border-[#0B4F35] dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
            />
          </div>

          <div>
            <label
              htmlFor="set-rounding"
              className="mb-1.5 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
            >
              {t.settings.roundingLabel}
            </label>
            <select
              id="set-rounding"
              value={settings.roundingMode}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  roundingMode: e.target.value as RoundingMode,
                })
              }
              className="min-h-[46px] w-full rounded-xl border border-[#CFDCD3] bg-white px-3.5 text-sm font-semibold text-[#0E241B] outline-none focus:border-[#0B4F35] dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
            >
              <option value="half_up">{t.settings.roundingHalfUp}</option>
              <option value="whole_kes">{t.settings.roundingWholeKes}</option>
            </select>
            <p className="mt-1.5 text-xs text-[#4B6358] dark:text-[#9BB5A8]">
              {t.settings.roundingExplain}
            </p>
          </div>

          {ruleError && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#B92525] dark:text-[#F58B8B]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{ruleError}</span>
            </p>
          )}

          {ruleSaved && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0B4F35] dark:text-[#6EE7B7]">
              <Check className="h-4 w-4 shrink-0" />
              <span>{t.common.savedToast}</span>
            </p>
          )}

          <button
            type="button"
            onClick={handleSaveBusinessRules}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0B4F35] px-5 py-2 text-sm font-semibold text-white hover:bg-[#083D29]"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{t.common.confirm}</span>
          </button>
        </section>

        {/* Language, Appearance & App Info */}
        <section className="space-y-5 rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 dark:border-[#243E32] dark:bg-[#11241C]">
          <h2 className="text-base font-bold text-[#0E241B] dark:text-[#EEF3EF]">
            {t.settings.languageTitle}
          </h2>

          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]">
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>{t.settings.languageLabel}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#EFF4F0] p-1.5 dark:bg-[#0D1E17]">
              {(['en', 'sw'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, language: lang })}
                  className={`min-h-[42px] rounded-lg px-3 py-2 text-sm font-bold transition-colors ${
                    settings.language === lang
                      ? 'bg-[#0B4F35] text-white'
                      : 'text-[#4B6358] hover:text-[#0E241B] dark:text-[#9BB5A8] dark:hover:text-white'
                  }`}
                >
                  {lang === 'en' ? 'English' : 'Kiswahili'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]">
              {t.settings.appearanceLabel}
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#EFF4F0] p-1.5 dark:bg-[#0D1E17]">
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, darkMode: false })}
                className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                  !settings.darkMode
                    ? 'bg-[#0B4F35] text-white'
                    : 'text-[#4B6358] hover:text-[#0E241B] dark:text-[#9BB5A8]'
                }`}
              >
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span>{t.settings.lightMode}</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, darkMode: true })}
                className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                  settings.darkMode
                    ? 'bg-[#0B4F35] text-white'
                    : 'text-[#4B6358] hover:text-[#0E241B] dark:text-[#9BB5A8]'
                }`}
              >
                <Moon className="h-4 w-4" aria-hidden="true" />
                <span>{t.settings.darkMode}</span>
              </button>
            </div>
          </div>

          {/* App Precision Info */}
          <div className="space-y-2 rounded-xl border border-[#E2EAE4] bg-[#F7FAF8] p-4 dark:border-[#243E32] dark:bg-[#0D1E17]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0B4F35] dark:text-[#6EE7B7]">
              <Info className="h-4 w-4" aria-hidden="true" />
              <span>{t.settings.appInfoTitle}</span>
            </div>
            <p className="text-xs leading-relaxed text-[#4B6358] dark:text-[#A2B8AD]">
              {t.settings.appInfoDesc}
            </p>
            <p className="flex items-center gap-1.5 font-mono-tabular text-[11px] font-semibold text-[#2E473B] dark:text-[#B8CEC3]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0B4F35] dark:text-[#6EE7B7]" />
              <span>{t.settings.precisionNote}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E6B8B8] bg-[#FCEAEA] px-4 py-2 text-xs font-bold text-[#9E1C1C] hover:bg-[#F8D7D7] dark:border-[#6A2B2B] dark:bg-[#3A1717] dark:text-[#F58B8B]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{t.settings.resetAllButton}</span>
          </button>
        </section>
      </div>

      {/* Configurable M-Pesa Tariff Editor */}
      <section className="space-y-4 rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 dark:border-[#243E32] dark:bg-[#11241C]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#0E241B] dark:text-[#EEF3EF]">
              {t.settings.mpesaRulesTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#4B6358] dark:text-[#A2B8AD]">
              {t.settings.mpesaRulesDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetTariffsOnly}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D4DFD7] bg-white px-3.5 py-2 text-xs font-semibold text-[#0E241B] hover:bg-[#F3F6F4] dark:border-[#243E32] dark:bg-[#162D23] dark:text-[#EEF3EF]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.settings.resetTariffs}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tariff-tx-select"
              className="mb-1.5 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
            >
              {t.mpesa.transactionType}
            </label>
            <select
              id="tariff-tx-select"
              value={selectedTxType}
              onChange={(e) => handleSelectTxType(e.target.value as MpesaTransactionType)}
              className="min-h-[46px] w-full rounded-xl border border-[#CFDCD3] bg-white px-3.5 text-sm font-semibold text-[#0E241B] outline-none dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
            >
              {(Object.keys(t.mpesa.types) as MpesaTransactionType[]).map((key) => (
                <option key={key} value={key}>
                  {t.mpesa.types[key]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="tariff-effective-date"
              className="mb-1.5 block text-xs font-semibold text-[#2E473B] dark:text-[#B8CEC3]"
            >
              {t.mpesa.effectiveDate}
            </label>
            <input
              id="tariff-effective-date"
              type="text"
              value={effectiveDateInput}
              onChange={(e) => setEffectiveDateInput(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#CFDCD3] bg-white px-3.5 text-sm font-semibold text-[#0E241B] outline-none dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
            />
          </div>
        </div>

        <div className="max-h-72 overflow-y-auto rounded-xl border border-[#E2EAE4] dark:border-[#223C30]">
          <table className="w-full text-left font-mono-tabular text-xs">
            <thead className="sticky top-0 bg-[#F3F7F4] text-[#2E473B] dark:bg-[#0D1E17] dark:text-[#B8CEC3]">
              <tr>
                <th className="px-4 py-2.5 font-semibold">{t.mpesa.bandRange}</th>
                <th className="px-4 py-2.5 text-right font-semibold">{t.mpesa.bandFee}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECF1ED] dark:divide-[#1D352B]">
              {editingBands.map((band, idx) => (
                <tr key={idx}>
                  <td className="px-4 py-2 font-medium">
                    {band.min.toLocaleString()} – {band.max.toLocaleString()}
                  </td>
                  <td className="px-4 py-1.5 text-right">
                    {band.percentageFee !== undefined ? (
                      <span className="font-semibold text-[#4B6358] dark:text-[#9BB5A8]">
                        {band.percentageFee}% (max KES {band.maxFeeCap})
                      </span>
                    ) : (
                      <input
                        type="text"
                        aria-label={`Fee for ${band.min} to ${band.max}`}
                        value={band.fee === null ? 'N/A' : String(band.fee)}
                        onChange={(e) => handleBandFeeChange(idx, e.target.value)}
                        className="w-24 rounded-lg border border-[#CFDCD3] bg-white px-2.5 py-1 text-right font-bold text-[#0E241B] outline-none focus:border-[#0B4F35] dark:border-[#284537] dark:bg-[#0D1E17] dark:text-[#EEF3EF]"
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {tariffError && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#B92525] dark:text-[#F58B8B]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{tariffError}</span>
          </p>
        )}

        {tariffSaved && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0B4F35] dark:text-[#6EE7B7]">
            <Check className="h-4 w-4 shrink-0" />
            <span>{t.common.savedToast}</span>
          </p>
        )}

        <button
          type="button"
          onClick={handleSaveTariffTable}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0B4F35] px-5 py-2 text-sm font-semibold text-white hover:bg-[#083D29]"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{t.settings.saveTariffChanges}</span>
        </button>
      </section>

      <ConfirmModal
        open={confirmResetOpen}
        title={t.settings.resetAllTitle}
        body={t.settings.resetAllBody}
        confirmLabel={t.common.reset}
        cancelLabel={t.common.cancel}
        destructive
        onConfirm={() => {
          onResetDefaults();
          setVatInput('16');
          setMarkupInput('25');
          setUsdKesInput('130.31');
          setConfirmResetOpen(false);
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
};
