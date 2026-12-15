import React, { useMemo, useState } from 'react';
import { Clock, Download, Edit3, History as HistoryIcon, Search, Trash2 } from 'lucide-react';
import type { CalculationRecord, CalculatorType } from '../engine/types';
import type { TranslationBundle } from '../i18n/translations';
import { ConfirmModal } from './ConfirmModal';

interface HistoryViewProps {
  t: TranslationBundle;
  records: CalculationRecord[];
  initialSelectedId?: string | null;
  onEditAndRecalculate: (record: CalculationRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
}

const FILTER_TYPES: Array<'all' | CalculatorType> = [
  'all',
  'normal',
  'vat',
  'profit',
  'markup',
  'discount',
  'mpesa',
  'change',
  'fx',
  'unit_cost',
  'break_even',
];

export const HistoryView: React.FC<HistoryViewProps> = ({
  t,
  records,
  initialSelectedId,
  onEditAndRecalculate,
  onDeleteRecord,
  onClearAll,
}) => {
  const [filterType, setFilterType] = useState<'all' | CalculatorType>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId ?? records[0]?.id ?? null
  );
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((rec) => {
      if (filterType !== 'all' && rec.type !== filterType) return false;
      if (!q) return true;
      return (
        rec.summary.toLowerCase().includes(q) ||
        t.nav[rec.type].toLowerCase().includes(q) ||
        JSON.stringify(rec.inputs).toLowerCase().includes(q)
      );
    });
  }, [records, filterType, query, t.nav]);

  const activeRecord =
    filtered.find((r) => r.id === selectedId) ??
    records.find((r) => r.id === selectedId) ??
    filtered[0] ??
    null;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0E241B] dark:text-[#EEF3EF]">
            {t.history.title}
          </h1>
          <p className="mt-1 text-sm text-[#4B6358] dark:text-[#A2B8AD]">{t.history.subtitle}</p>
        </div>

        {records.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
                const header = ['ID', 'Type', 'Summary', 'Inputs', 'Outputs', 'Revised', 'UpdatedAt'].join(',');
                const rows = records.map((r) =>
                  [
                    esc(r.id),
                    esc(t.nav[r.type]),
                    esc(r.summary),
                    esc(JSON.stringify(r.inputs)),
                    esc(JSON.stringify(r.outputs)),
                    esc(r.isRevised ? 'Yes' : 'No'),
                    esc(r.updatedAt),
                  ].join(',')
                );
                const csv = '\uFEFF' + [header, ...rows].join('\n');
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `dukacalc-history-${new Date().toISOString().slice(0, 10)}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#D4DFD7] bg-white px-4 py-2 text-xs font-bold text-[#0B4F35] transition-colors hover:bg-[#F1F5F2] dark:border-[#243E32] dark:bg-[#162D23] dark:text-[#6EE7B7]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{t.history.exportCsv}</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#E6B8B8] bg-[#FCEAEA] px-4 py-2 text-xs font-bold text-[#9E1C1C] transition-colors hover:bg-[#F8D7D7] dark:border-[#6A2B2B] dark:bg-[#3A1717] dark:text-[#F58B8B]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{t.history.clearAll}</span>
            </button>
          </div>
        )}
      </div>

      {/* Search & Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B8277]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.history.searchPlaceholder}
            className="min-h-[46px] w-full rounded-xl border border-[#CFDCD3] bg-white pr-4 pl-10 text-sm text-[#0E241B] outline-none focus:border-[#0B4F35] dark:border-[#284537] dark:bg-[#11241C] dark:text-[#EEF3EF]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTER_TYPES.map((ft) => {
            const label = ft === 'all' ? t.history.filterAll : t.nav[ft].replace(' Calculator', '');
            const active = filterType === ft;
            return (
              <button
                key={ft}
                type="button"
                onClick={() => setFilterType(ft)}
                className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0B4F35] text-white'
                    : 'border border-[#D4DFD7] bg-white text-[#4B6358] hover:text-[#0E241B] dark:border-[#243E32] dark:bg-[#11241C] dark:text-[#9BB5A8] dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {records.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD8CE] bg-white p-10 text-center dark:border-[#284437] dark:bg-[#11241C]">
          <Clock className="mx-auto h-9 w-9 text-[#718A7E] dark:text-[#7F9E8F]" aria-hidden="true" />
          <h2 className="mt-3 text-base font-bold text-[#0E241B] dark:text-[#EEF3EF]">
            {t.common.noHistoryTitle}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#4B6358] dark:text-[#A2B8AD]">
            {t.common.noHistoryBody}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Records List */}
          <div className="divide-y divide-[#E7EEE9] overflow-hidden rounded-2xl border border-[#DCE5DF] bg-white lg:col-span-6 dark:divide-[#1F372C] dark:border-[#243E32] dark:bg-[#11241C]">
            {filtered.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#4B6358] dark:text-[#A2B8AD]">
                {t.common.noHistoryTitle}
              </div>
            ) : (
              filtered.map((rec) => {
                const isSelected = activeRecord?.id === rec.id;
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => setSelectedId(rec.id)}
                    className={`flex min-h-[70px] w-full flex-col gap-1 px-5 py-3.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#EAF4EE] dark:bg-[#18382A]'
                        : 'hover:bg-[#F7FAF8] dark:hover:bg-[#162F24]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2 text-xs text-[#4B6358] dark:text-[#9BB5A8]">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[#0B4F35] dark:text-[#6EE7B7]">
                          {t.nav[rec.type]}
                        </span>
                        {rec.isRevised && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold text-[#9A6700] dark:text-[#F6C85F]">
                              {t.common.revisedBadge}
                            </span>
                          </>
                        )}
                      </div>
                      <span className="shrink-0">{new Date(rec.updatedAt).toLocaleDateString()}</span>
                    </div>
                    <div className="w-full truncate font-mono-tabular text-sm font-semibold text-[#0E241B] dark:text-[#EEF3EF]">
                      {rec.summary}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Detail & Revision Inspector */}
          <div className="rounded-2xl border border-[#DCE5DF] bg-white p-5 sm:p-6 lg:col-span-6 dark:border-[#243E32] dark:bg-[#11241C]">
            {activeRecord ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EBF0EC] pb-4 dark:border-[#1F372C]">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#4B6358] dark:text-[#9BB5A8]">
                      <span className="font-bold text-[#0B4F35] dark:text-[#6EE7B7]">
                        {t.nav[activeRecord.type]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{new Date(activeRecord.updatedAt).toLocaleString()}</span>
                      {activeRecord.isRevised && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-bold text-[#9A6700] dark:text-[#F6C85F]">
                            {t.common.revisedBadge}
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1 font-mono-tabular text-lg font-bold text-[#0E241B] dark:text-[#EEF3EF]">
                      {activeRecord.summary}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEditAndRecalculate(activeRecord)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0B4F35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#083D29]"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.history.editAndRecalculate}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDeleteId(activeRecord.id)}
                      aria-label={t.common.delete}
                      className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[#E6B8B8] bg-[#FCEAEA] text-[#9E1C1C] hover:bg-[#F8D7D7] dark:border-[#6A2B2B] dark:bg-[#3A1717] dark:text-[#F58B8B]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Current Inputs & Outputs */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#F7FAF8] p-4 dark:bg-[#0D1E17]">
                    <div className="mb-2 text-xs font-bold text-[#4B6358] dark:text-[#9BB5A8]">
                      {t.history.inputsLabel}
                    </div>
                    <dl className="space-y-1.5 text-xs">
                      {Object.entries(activeRecord.inputs).map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-2">
                          <dt className="text-[#4B6358] dark:text-[#9BB5A8]">{k}</dt>
                          <dd className="font-mono-tabular font-bold text-[#0E241B] dark:text-[#EEF3EF]">
                            {String(v)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="rounded-xl bg-[#F7FAF8] p-4 dark:bg-[#0D1E17]">
                    <div className="mb-2 text-xs font-bold text-[#4B6358] dark:text-[#9BB5A8]">
                      {t.history.outputsLabel}
                    </div>
                    <dl className="space-y-1.5 text-xs">
                      {Object.entries(activeRecord.outputs).map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-2">
                          <dt className="text-[#4B6358] dark:text-[#9BB5A8]">{k}</dt>
                          <dd className="font-mono-tabular font-bold text-[#0B4F35] dark:text-[#6EE7B7]">
                            {String(v)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>

                {/* Preserved Original & Revision Trail */}
                {activeRecord.isRevised && (
                  <div className="space-y-3 border-t border-[#EBF0EC] pt-4 dark:border-[#1F372C]">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#9A6700] dark:text-[#F6C85F]">
                      <HistoryIcon className="h-4 w-4" aria-hidden="true" />
                      <span>{t.history.revisionHistory}</span>
                    </div>

                    {activeRecord.originalSnapshot && (
                      <div className="rounded-xl border border-[#E5A922]/40 bg-[#FEF7E6] p-3.5 dark:border-[#E5A922]/25 dark:bg-[#2B210B]">
                        <div className="flex items-center justify-between text-xs font-bold text-[#7A5100] dark:text-[#F6C85F]">
                          <span>{t.history.originalEntry}</span>
                          <span>
                            {new Date(activeRecord.originalSnapshot.revisedAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-1 font-mono-tabular text-xs font-semibold text-[#5C3D00] dark:text-[#FCE19C]">
                          {activeRecord.originalSnapshot.summary}
                        </p>
                      </div>
                    )}

                    {activeRecord.revisions.map((rev, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#E2EAE4] bg-[#F9FBFA] p-3 text-xs dark:border-[#243E32] dark:bg-[#0D1E17]"
                      >
                        <div className="flex items-center justify-between text-[#4B6358] dark:text-[#9BB5A8]">
                          <span className="font-semibold">
                            {t.history.revisedEntry} #{activeRecord.revisions.length - idx}
                          </span>
                          <span>{new Date(rev.revisedAt).toLocaleString()}</span>
                        </div>
                        <p className="mt-1 font-mono-tabular font-semibold text-[#0E241B] dark:text-[#EEF3EF]">
                          {rev.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 text-center text-sm text-[#4B6358] dark:text-[#A2B8AD]">
                {t.common.noHistoryTitle}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={pendingDeleteId !== null}
        title={t.history.deleteConfirmTitle}
        body={t.history.deleteConfirmBody}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        destructive
        onConfirm={() => {
          if (pendingDeleteId) {
            onDeleteRecord(pendingDeleteId);
            setPendingDeleteId(null);
          }
        }}
        onCancel={() => setPendingDeleteId(null)}
      />

      <ConfirmModal
        open={confirmClearAll}
        title={t.history.clearAllConfirmTitle}
        body={t.history.clearAllConfirmBody}
        confirmLabel={t.history.clearAll}
        cancelLabel={t.common.cancel}
        destructive
        onConfirm={() => {
          onClearAll();
          setConfirmClearAll(false);
        }}
        onCancel={() => setConfirmClearAll(false)}
      />
    </div>
  );
};
