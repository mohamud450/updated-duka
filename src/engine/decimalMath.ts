import Decimal from 'decimal.js';
import type { RoundingMode } from './types';

// Configure high-precision decimal arithmetic (28 significant digits, commercial half-up rounding)
Decimal.set({
  precision: 28,
  rounding: Decimal.ROUND_HALF_UP,
});

export type ValidationErrorCode =
  | 'empty'
  | 'invalid_number'
  | 'negative_not_allowed'
  | 'zero_not_allowed'
  | 'exceeds_max'
  | 'below_min'
  | 'division_by_zero'
  | 'invalid_expression'
  | 'rate_over_100';

export interface ParseResult {
  ok: true;
  value: Decimal;
}

export interface ParseError {
  ok: false;
  code: ValidationErrorCode;
}

export function parseDecimalInput(
  raw: string,
  options?: {
    allowZero?: boolean;
    allowNegative?: boolean;
    min?: number;
    max?: number;
  }
): ParseResult | ParseError {
  const trimmed = raw.trim().replace(/,/g, '');
  if (trimmed === '') {
    return { ok: false, code: 'empty' };
  }

  let num: Decimal;
  try {
    num = new Decimal(trimmed);
  } catch {
    return { ok: false, code: 'invalid_number' };
  }

  if (!num.isFinite()) {
    return { ok: false, code: 'invalid_number' };
  }

  if (!options?.allowNegative && num.isNegative()) {
    return { ok: false, code: 'negative_not_allowed' };
  }

  if (options?.allowZero === false && num.isZero()) {
    return { ok: false, code: 'zero_not_allowed' };
  }

  if (options?.min !== undefined && num.lessThan(options.min)) {
    return { ok: false, code: 'below_min' };
  }

  if (options?.max !== undefined && num.greaterThan(options.max)) {
    return { ok: false, code: 'exceeds_max' };
  }

  return { ok: true, value: num };
}

export function roundCurrency(value: Decimal, mode: RoundingMode = 'half_up'): Decimal {
  const decimals = mode === 'whole_kes' ? 0 : 2;
  return value.toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP);
}

export function formatKES(
  value: Decimal | string | number,
  mode: RoundingMode = 'half_up',
  showCurrency = true
): string {
  const dec = value instanceof Decimal ? value : new Decimal(value || 0);
  const rounded = roundCurrency(dec, mode);
  const decimals = mode === 'whole_kes' ? 0 : 2;
  const isNeg = rounded.isNegative();
  const absStr = rounded.abs().toFixed(decimals);
  const [intPart, decPart] = absStr.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const numStr = decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
  const prefix = isNeg ? '-' : '';
  return showCurrency ? `${prefix}KES ${numStr}` : `${prefix}${numStr}`;
}

export function formatPlainDecimal(value: Decimal): string {
  if (!value.isFinite()) return '0';
  const rounded = value.toDecimalPlaces(8, Decimal.ROUND_HALF_UP);
  return rounded.toString();
}

export function formatPercent(value: Decimal | string | number): string {
  const dec = value instanceof Decimal ? value : new Decimal(value || 0);
  const rounded = dec.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  return `${rounded.toFixed(2)}%`;
}

export { Decimal };
