import React, { useCallback, useEffect, useState } from 'react';
import { Check, Delete, RotateCcw, Save } from 'lucide-react';
import { evaluateNormalExpression } from '../engine/calculators';
import { formatKES, formatPlainDecimal } from '../engine/decimalMath';
import type { CalculationRecord, RoundingMode } from '../engine/types';
import type { TranslationBundle } from '../i18n/translations';

interface NormalCalculatorProps {
  t: TranslationBundle;
  roundingMode: RoundingMode;
  editingRecord: CalculationRecord | null;
  onSaveRecord: (draft: {
    type: 'normal';
    title: string;
    summary: string;
    inputs: Record<string, string | number | boolean>;
    outputs: Record<string, string | number | boolean>;
  }) => void;
  onCancelEdit: () => void;
}

const KEY_ROWS = [
  ['AC', 'DEL', '+/-', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '%', '='],
] as const;

export const NormalCalculator: React.FC<NormalCalculatorProps> = ({
  t,
  roundingMode,
  editingRecord,
  onSaveRecord,
  onCancelEdit,
}) => {
  const [expression, setExpression] = useState<string>('0');
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (editingRecord && editingRecord.type === 'normal') {
      const expr = String(editingRecord.inputs.expression ?? '0');
      setExpression(expr);
      setJustEvaluated(false);
      setErrorMsg(null);
    }
  }, [editingRecord]);

  const liveEval = evaluateNormalExpression(expression, roundingMode);
  const liveDisplay = liveEval.ok ? formatPlainDecimal(liveEval.data.result) : null;

  const isOperator = (ch: string) => ['+', '−', '×', '÷', '-', '*', '/'].includes(ch);

  const handleClear = useCallback(() => {
    setExpression('0');
    setJustEvaluated(false);
    setErrorMsg(null);
  }, []);

  const handleBackspace = useCallback(() => {
    setErrorMsg(null);
    setJustEvaluated(false);
    setExpression((prev) => {
      if (prev.length <= 1) return '0';
      const next = prev.slice(0, -1);
      return next === '' || next === '-' ? '0' : next;
    });
  }, []);

  const handleToggleSign = useCallback(() => {
    setErrorMsg(null);
    setExpression((prev) => {
      // Find last number segment
      const match = prev.match(/^(.*?)([+\-×÷]|^)(-?\d*\.?\d*%?)$/);
      if (!match) return prev.startsWith('-') ? prev.slice(1) : `-${prev}`;
      const prefix = match[1];
      const op = match[2];
      const num = match[3];
      if (!num || num === '0') return prev;
      if (num.startsWith('-')) {
        return `${prefix}${op}${num.slice(1)}`;
      }
      if (op === '+') return `${prefix}-${num}`;
      if (op === '−' || op === '-') return `${prefix}+${num}`;
      return `${prefix}${op}-${num}`;
    });
  }, []);

  const handleEquals = useCallback(() => {
    const res = evaluateNormalExpression(expression, roundingMode);
    if (!res.ok) {
      setErrorMsg(t.errors[res.code]);
      return;
    }
    setErrorMsg(null);
    setExpression(formatPlainDecimal(res.data.result));
    setJustEvaluated(true);
  }, [expression, roundingMode, t.errors]);

  const appendInput = useCallback(
    (key: string) => {
      setErrorMsg(null);
      if (key === 'AC') {
        handleClear();
        return;
      }
      if (key === 'DEL') {
        handleBackspace();
        return;
      }
      if (key === '+/-') {
        handleToggleSign();
        return;
      }
      if (key === '=') {
        handleEquals();
        return;
      }

      setExpression((prev) => {
        if (isOperator(key)) {
          setJustEvaluated(false);
          const last = prev[prev.length - 1];
          if (isOperator(last)) {
            return prev.slice(0, -1) + key;
          }
          return prev + key;
        }

        if (key === '%') {
          setJustEvaluated(false);
          const last = prev[prev.length - 1];
          if (isOperator(last) || last === '%') return prev;
          return prev + '%';
        }

        if (key === '.') {
          if (justEvaluated) {
            setJustEvaluated(false);
            return '0.';
          }
          // Check current number segment for existing decimal point
          const parts = prev.split(/[+−×÷\-*/]/);
          const lastSegment = parts[parts.length - 1];
          if (lastSegment.includes('.')) return prev;
          if (lastSegment === '' || lastSegment === '-') return prev + '0.';
          return prev + '.';
        }

        // Digit 0-9
        if (justEvaluated) {
          setJustEvaluated(false);
          return key;
        }
        if (prev === '0') return key;
        return prev + key;
      });
    },
    [handleBackspace, handleClear, handleEquals, handleToggleSign, justEvaluated]
  );

  // Physical keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
      ) {
        return;
      }
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        appendInput(e.key);
      } else if (e.key === '.') {
        e.preventDefault();
        appendInput('.');
      } else if (e.key === '+') {
        e.preventDefault();
        appendInput('+');
      } else if (e.key === '-') {
        e.preventDefault();
        appendInput('−');
      } else if (e.key === '*') {
        e.preventDefault();
        appendInput('×');
      } else if (e.key === '/') {
        e.preventDefault();
        appendInput('÷');
      } else if (e.key === '%') {
        e.preventDefault();
        appendInput('%');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        appendInput('=');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        appendInput('DEL');
      } else if (e.key === 'Escape') {
        e.preventDefault();
        appendInput('AC');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendInput]);

  const handleSave = () => {
    const res = evaluateNormalExpression(expression, roundingMode);
    if (!res.ok) {
      setErrorMsg(t.errors[res.code]);
      return;
    }
    const formatted = formatKES(res.data.roundedResult, roundingMode);
    onSaveRecord({
      type: 'normal',
      title: t.nav.normal,
      summary: `${expression} = ${formatted}`,
      inputs: { expression },
      outputs: {
        result: formatPlainDecimal(res.data.result),
        formattedResult: formatted,
      },
    });
    setSavedFeedback(editingRecord ? t.common.revisedToast : t.common.savedToast);
    setTimeout(() => setSavedFeedback(null), 3000);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0E241B] dark:text-[#EEF3EF]">
            {t.normal.title}
          </h1>
          <p className="mt-1 text-sm text-[#4B6358] dark:text-[#A2B8AD]">{t.normal.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          {editingRecord && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="min-h-[42px] rounded-xl border border-[#D4DFD7] bg-white px-4 py-2 text-xs font-semibold text-[#0E241B] hover:bg-[#F3F6F4] dark:border-[#243E32] dark:bg-[#162D23] dark:text-[#EEF3EF]"
            >
              {t.common.cancelEdit}
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0B4F35] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#083D29]"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{editingRecord ? t.common.updateRevision : t.normal.saveEntry}</span>
          </button>
        </div>
      </div>

      {editingRecord && (
        <div className="rounded-xl border border-[#E5A922]/50 bg-[#FEF7E6] px-4 py-3 text-xs font-medium text-[#7A5100] dark:border-[#E5A922]/30 dark:bg-[#2B210B] dark:text-[#F6C85F]">
          <span className="font-bold">{t.common.revisingBanner}:</span> {t.common.originalPreservedNote}
        </div>
      )}

      {savedFeedback && (
        <div className="flex items-center gap-2 rounded-xl border border-[#B7DEC8] bg-[#EAF7F0] px-4 py-3 text-xs font-semibold text-[#0B4F35] dark:border-[#255C42] dark:bg-[#123325] dark:text-[#6EE7B7]">
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{savedFeedback}</span>
        </div>
      )}

      {/* Calculator Body */}
      <div className="overflow-hidden rounded-3xl border border-[#DCE5DF] bg-white shadow-sm dark:border-[#243E32] dark:bg-[#11241C]">
        {/* Display */}
        <div className="border-b border-[#E5ECE7] bg-[#0B3926] p-6 text-right text-white dark:border-[#1E3B2E]">
          <div className="min-h-[28px] break-all font-mono-tabular text-base text-[#B6D7C7]">
            {expression}
          </div>
          <div className="mt-2 min-h-[48px] break-all font-mono-tabular text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {errorMsg ? (
              <span className="text-lg font-semibold text-[#F6C85F]">{errorMsg}</span>
            ) : (
              liveDisplay ?? expression
            )}
          </div>
          {liveEval.ok && (
            <div className="mt-2 font-mono-tabular text-xs text-[#F6C85F]">
              {formatKES(liveEval.data.roundedResult, roundingMode)}
            </div>
          )}
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-2.5 p-4 sm:gap-3 sm:p-6">
          {KEY_ROWS.flat().map((key) => {
            const isAction = key === 'AC' || key === 'DEL';
            const isOp = ['÷', '×', '−', '+'].includes(key);
            const isEq = key === '=';

            let btnStyle =
              'bg-[#F3F6F4] text-[#0E241B] hover:bg-[#E5ECE7] dark:bg-[#183126] dark:text-[#EEF3EF] dark:hover:bg-[#214234]';
            if (isAction) {
              btnStyle =
                'bg-[#FCEAEA] text-[#9E1C1C] hover:bg-[#F8D7D7] dark:bg-[#3A1919] dark:text-[#F59A9A] dark:hover:bg-[#4B2020]';
            } else if (isOp) {
              btnStyle =
                'bg-[#FEF6E2] text-[#8C5B00] hover:bg-[#FCEBBF] dark:bg-[#36280B] dark:text-[#F6C85F] dark:hover:bg-[#493610]';
            } else if (isEq) {
              btnStyle =
                'bg-[#0B4F35] text-white hover:bg-[#083D29] dark:bg-[#197851] dark:hover:bg-[#156644]';
            }

            return (
              <button
                key={key}
                type="button"
                onClick={() => appendInput(key)}
                className={`flex min-h-[58px] items-center justify-center rounded-2xl font-mono-tabular text-xl font-bold transition-transform active:scale-[0.97] sm:min-h-[64px] ${btnStyle}`}
              >
                {key === 'DEL' ? (
                  <span className="inline-flex items-center gap-1 text-sm font-sans font-bold">
                    <Delete className="h-5 w-5" aria-hidden="true" />
                  </span>
                ) : key === 'AC' ? (
                  <span className="inline-flex items-center gap-1 text-base font-sans font-extrabold">
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>{t.normal.clearAll}</span>
                  </span>
                ) : (
                  key
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
