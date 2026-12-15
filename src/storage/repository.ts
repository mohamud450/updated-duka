import {
  DEFAULT_USD_KES_DATE,
  DEFAULT_USD_KES_RATE,
  DEFAULT_USD_KES_SOURCE,
} from '../engine/calculators';
import { cloneDefaultTariffs } from '../engine/mpesaTariffs';
import type { AppSettings, CalculationRecord, CalculationRevision } from '../engine/types';

const SETTINGS_KEY = 'dukacalc_settings_v1';
const HISTORY_KEY = 'dukacalc_history_v1';

export function getDefaultSettings(): AppSettings {
  return {
    vatRate: '16',
    defaultMarkup: '25',
    usdKesRate: DEFAULT_USD_KES_RATE,
    usdKesUpdatedAt: DEFAULT_USD_KES_DATE,
    usdKesSource: DEFAULT_USD_KES_SOURCE,
    language: 'en',
    roundingMode: 'half_up',
    darkMode: false,
    mpesaTariffs: cloneDefaultTariffs(),
  };
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return getDefaultSettings();
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const defaults = getDefaultSettings();
    return {
      vatRate: typeof parsed.vatRate === 'string' && parsed.vatRate ? parsed.vatRate : defaults.vatRate,
      defaultMarkup:
        typeof parsed.defaultMarkup === 'string' && parsed.defaultMarkup
          ? parsed.defaultMarkup
          : defaults.defaultMarkup,
      usdKesRate:
        typeof parsed.usdKesRate === 'string' && parsed.usdKesRate
          ? parsed.usdKesRate
          : defaults.usdKesRate,
      usdKesUpdatedAt:
        typeof parsed.usdKesUpdatedAt === 'string' && parsed.usdKesUpdatedAt
          ? parsed.usdKesUpdatedAt
          : defaults.usdKesUpdatedAt,
      usdKesSource:
        typeof parsed.usdKesSource === 'string' && parsed.usdKesSource
          ? parsed.usdKesSource
          : defaults.usdKesSource,
      language: parsed.language === 'sw' ? 'sw' : 'en',
      roundingMode: parsed.roundingMode === 'whole_kes' ? 'whole_kes' : 'half_up',
      darkMode: Boolean(parsed.darkMode),
      mpesaTariffs: parsed.mpesaTariffs
        ? { ...defaults.mpesaTariffs, ...parsed.mpesaTariffs }
        : defaults.mpesaTariffs,
    };
  } catch {
    return getDefaultSettings();
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function resetSettingsToDefaults(): AppSettings {
  const defaults = getDefaultSettings();
  saveSettings(defaults);
  return defaults;
}

export function loadHistory(): CalculationRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as CalculationRecord[];
  } catch {
    return [];
  }
}

export function saveHistory(records: CalculationRecord[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(records));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function createRecordId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `calc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function addCalculationRecord(
  records: CalculationRecord[],
  draft: Omit<CalculationRecord, 'id' | 'createdAt' | 'updatedAt' | 'isRevised' | 'revisions'>
): CalculationRecord[] {
  const now = new Date().toISOString();
  const newRecord: CalculationRecord = {
    ...draft,
    id: createRecordId(),
    createdAt: now,
    updatedAt: now,
    isRevised: false,
    revisions: [],
  };
  const updated = [newRecord, ...records];
  saveHistory(updated);
  return updated;
}

/**
 * Non-destructive update: preserves the original calculation snapshot on first edit
 * and records every prior version in `revisions` so no history change is ever silent.
 */
export function reviseCalculationRecord(
  records: CalculationRecord[],
  recordId: string,
  nextData: {
    title: string;
    summary: string;
    inputs: Record<string, string | number | boolean>;
    outputs: Record<string, string | number | boolean>;
  }
): CalculationRecord[] {
  const now = new Date().toISOString();
  const updated = records.map((rec) => {
    if (rec.id !== recordId) return rec;

    const priorSnapshot: CalculationRevision = {
      revisedAt: rec.updatedAt,
      inputs: rec.inputs,
      outputs: rec.outputs,
      summary: rec.summary,
    };

    const originalSnapshot: CalculationRevision = rec.originalSnapshot ?? {
      revisedAt: rec.createdAt,
      inputs: rec.inputs,
      outputs: rec.outputs,
      summary: rec.summary,
    };

    return {
      ...rec,
      title: nextData.title,
      summary: nextData.summary,
      inputs: nextData.inputs,
      outputs: nextData.outputs,
      updatedAt: now,
      isRevised: true,
      originalSnapshot,
      revisions: [priorSnapshot, ...rec.revisions],
    };
  });
  saveHistory(updated);
  return updated;
}

export function deleteCalculationRecord(
  records: CalculationRecord[],
  recordId: string
): CalculationRecord[] {
  const updated = records.filter((r) => r.id !== recordId);
  saveHistory(updated);
  return updated;
}

export function clearAllHistory(): CalculationRecord[] {
  saveHistory([]);
  return [];
}
