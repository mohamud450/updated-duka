import {
  Decimal,
  parseDecimalInput,
  roundCurrency,
  type ValidationErrorCode,
} from './decimalMath';
import type { MpesaTariffSchedule, MpesaTransactionType, RoundingMode } from './types';

export type CalcResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: ValidationErrorCode; field?: string; message?: string };

// ---------------------------------------------------------------------------
// 1. Normal Calculator (Decimal-Safe Expression Evaluator)
// ---------------------------------------------------------------------------
export interface NormalCalcOutput {
  expression: string;
  result: Decimal;
  roundedResult: Decimal;
}

type Token =
  | { type: 'num'; value: Decimal; isPercent?: boolean }
  | { type: 'op'; value: '+' | '-' | '*' | '/' };

export function evaluateNormalExpression(
  rawExpr: string,
  roundingMode: RoundingMode = 'half_up'
): CalcResult<NormalCalcOutput> {
  const cleaned = rawExpr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/,/g, '')
    .replace(/\s+/g, '');

  if (!cleaned) {
    return { ok: false, code: 'empty' };
  }

  // Tokenize numbers (including unary +/-) and operators
  const tokens: Token[] = [];
  let i = 0;
  while (i < cleaned.length) {
    const ch = cleaned[i];
    const prev = tokens[tokens.length - 1];
    const expectUnary = !prev || prev.type === 'op';

    if (expectUnary && (ch === '+' || ch === '-' || ch === '.' || (ch >= '0' && ch <= '9'))) {
      let numStr = '';
      if (ch === '+' || ch === '-') {
        numStr += ch;
        i++;
      }
      let hasDot = false;
      let digitCount = 0;
      while (i < cleaned.length) {
        const c = cleaned[i];
        if (c >= '0' && c <= '9') {
          numStr += c;
          digitCount++;
          i++;
        } else if (c === '.' && !hasDot) {
          hasDot = true;
          numStr += c;
          i++;
        } else {
          break;
        }
      }
      if (digitCount === 0) {
        return { ok: false, code: 'invalid_expression' };
      }
      let isPercent = false;
      if (i < cleaned.length && cleaned[i] === '%') {
        isPercent = true;
        i++;
      }
      try {
        tokens.push({ type: 'num', value: new Decimal(numStr), isPercent });
      } catch {
        return { ok: false, code: 'invalid_expression' };
      }
    } else if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      if (!prev || prev.type === 'op') {
        return { ok: false, code: 'invalid_expression' };
      }
      tokens.push({ type: 'op', value: ch });
      i++;
    } else {
      return { ok: false, code: 'invalid_expression' };
    }
  }

  if (tokens.length === 0 || tokens[tokens.length - 1].type === 'op') {
    return { ok: false, code: 'invalid_expression' };
  }

  // Commercial % semantics:
  // For `A + B%` or `A - B%`, B% represents `(A * B / 100)` when preceded by + or -.
  // For standalone `B%` or `A * B%` or `A / B%`, B% represents `B / 100`.
  const resolved: Array<Decimal | '+' | '-' | '*' | '/'> = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const tok = tokens[idx];
    if (tok.type === 'op') {
      resolved.push(tok.value);
    } else if (tok.isPercent) {
      const prevOp = idx >= 2 ? tokens[idx - 1] : null;
      const prevNum = idx >= 2 ? resolved[resolved.length - 2] : null;
      if (
        prevOp &&
        prevOp.type === 'op' &&
        (prevOp.value === '+' || prevOp.value === '-') &&
        prevNum instanceof Decimal
      ) {
        resolved.push(prevNum.mul(tok.value).div(100));
      } else {
        resolved.push(tok.value.div(100));
      }
    } else {
      resolved.push(tok.value);
    }
  }

  // First pass: * and /
  const pass1: Array<Decimal | '+' | '-'> = [];
  let k = 0;
  while (k < resolved.length) {
    const item = resolved[k];
    if (item === '*' || item === '/') {
      const left = pass1.pop();
      const right = resolved[k + 1];
      if (!(left instanceof Decimal) || !(right instanceof Decimal)) {
        return { ok: false, code: 'invalid_expression' };
      }
      if (item === '/') {
        if (right.isZero()) {
          return { ok: false, code: 'division_by_zero' };
        }
        pass1.push(left.div(right));
      } else {
        pass1.push(left.mul(right));
      }
      k += 2;
    } else {
      pass1.push(item as Decimal | '+' | '-');
      k++;
    }
  }

  // Second pass: + and -
  let acc = pass1[0];
  if (!(acc instanceof Decimal)) {
    return { ok: false, code: 'invalid_expression' };
  }
  for (let m = 1; m < pass1.length; m += 2) {
    const op = pass1[m];
    const right = pass1[m + 1];
    if (!(right instanceof Decimal)) {
      return { ok: false, code: 'invalid_expression' };
    }
    acc = op === '+' ? acc.plus(right) : acc.minus(right);
  }

  return {
    ok: true,
    data: {
      expression: rawExpr,
      result: acc,
      roundedResult: roundCurrency(acc, roundingMode),
    },
  };
}

// ---------------------------------------------------------------------------
// 2. VAT Calculator
// ---------------------------------------------------------------------------
export type VatMode = 'exclude_to_include' | 'include_to_exclude';

export interface VatOutput {
  mode: VatMode;
  rate: Decimal;
  originalExclVat: Decimal;
  vatAmount: Decimal;
  finalInclVat: Decimal;
}

export function calculateVAT(params: {
  amount: string;
  rate: string;
  mode: VatMode;
  roundingMode?: RoundingMode;
}): CalcResult<VatOutput> {
  const amtParsed = parseDecimalInput(params.amount, { allowZero: true, allowNegative: false });
  if (!amtParsed.ok) return { ok: false, code: amtParsed.code, field: 'amount' };

  const rateParsed = parseDecimalInput(params.rate, {
    allowZero: true,
    allowNegative: false,
    max: 100,
  });
  if (!rateParsed.ok) {
    return {
      ok: false,
      code: rateParsed.code === 'exceeds_max' ? 'rate_over_100' : rateParsed.code,
      field: 'rate',
    };
  }

  const rounding = params.roundingMode ?? 'half_up';
  const rateFrac = rateParsed.value.div(100);

  if (params.mode === 'exclude_to_include') {
    const net = roundCurrency(amtParsed.value, rounding);
    const vat = roundCurrency(amtParsed.value.mul(rateFrac), rounding);
    const gross = roundCurrency(net.plus(vat), rounding);
    return {
      ok: true,
      data: {
        mode: params.mode,
        rate: rateParsed.value,
        originalExclVat: net,
        vatAmount: vat,
        finalInclVat: gross,
      },
    };
  }

  // Extract VAT from VAT-inclusive price: Net = Gross / (1 + r)
  const divisor = new Decimal(1).plus(rateFrac);
  const gross = roundCurrency(amtParsed.value, rounding);
  const net = roundCurrency(amtParsed.value.div(divisor), rounding);
  const vat = roundCurrency(gross.minus(net), rounding);
  return {
    ok: true,
    data: {
      mode: params.mode,
      rate: rateParsed.value,
      originalExclVat: net,
      vatAmount: vat,
      finalInclVat: gross,
    },
  };
}

// ---------------------------------------------------------------------------
// 3. Profit Calculator
// ---------------------------------------------------------------------------
export interface ProfitOutput {
  buyingPrice: Decimal;
  sellingPrice: Decimal;
  quantity: Decimal;
  totalBuyingCost: Decimal;
  totalSalesRevenue: Decimal;
  profitPerItem: Decimal;
  totalProfit: Decimal;
  profitMarginPercent: Decimal;
  markupPercent: Decimal;
  isLoss: boolean;
  isBreakEven: boolean;
}

export function calculateProfit(params: {
  buyingPrice: string;
  sellingPrice: string;
  quantity: string;
  roundingMode?: RoundingMode;
}): CalcResult<ProfitOutput> {
  const buyParsed = parseDecimalInput(params.buyingPrice, { allowZero: true, allowNegative: false });
  if (!buyParsed.ok) return { ok: false, code: buyParsed.code, field: 'buyingPrice' };

  const sellParsed = parseDecimalInput(params.sellingPrice, { allowZero: true, allowNegative: false });
  if (!sellParsed.ok) return { ok: false, code: sellParsed.code, field: 'sellingPrice' };

  const qtyParsed = parseDecimalInput(params.quantity, { allowZero: false, allowNegative: false });
  if (!qtyParsed.ok) return { ok: false, code: qtyParsed.code, field: 'quantity' };

  const rounding = params.roundingMode ?? 'half_up';
  const totalCostRaw = buyParsed.value.mul(qtyParsed.value);
  const totalRevRaw = sellParsed.value.mul(qtyParsed.value);
  const profitPerItemRaw = sellParsed.value.minus(buyParsed.value);
  const totalProfitRaw = totalRevRaw.minus(totalCostRaw);

  const marginPct = totalRevRaw.isZero()
    ? new Decimal(0)
    : totalProfitRaw.div(totalRevRaw).mul(100);
  const markupPct = totalCostRaw.isZero()
    ? new Decimal(0)
    : totalProfitRaw.div(totalCostRaw).mul(100);

  return {
    ok: true,
    data: {
      buyingPrice: roundCurrency(buyParsed.value, rounding),
      sellingPrice: roundCurrency(sellParsed.value, rounding),
      quantity: qtyParsed.value,
      totalBuyingCost: roundCurrency(totalCostRaw, rounding),
      totalSalesRevenue: roundCurrency(totalRevRaw, rounding),
      profitPerItem: roundCurrency(profitPerItemRaw, rounding),
      totalProfit: roundCurrency(totalProfitRaw, rounding),
      profitMarginPercent: marginPct.toDecimalPlaces(2, Decimal.ROUND_HALF_UP),
      markupPercent: markupPct.toDecimalPlaces(2, Decimal.ROUND_HALF_UP),
      isLoss: totalProfitRaw.isNegative(),
      isBreakEven: totalProfitRaw.isZero(),
    },
  };
}

// ---------------------------------------------------------------------------
// 4. Mark-up Calculator
// ---------------------------------------------------------------------------
export interface MarkupOutput {
  buyingPrice: Decimal;
  markupPercent: Decimal;
  recommendedSellingPrice: Decimal;
  expectedProfit: Decimal;
  resultingMarginPercent: Decimal;
}

export function calculateMarkup(params: {
  buyingPrice: string;
  markupPercent: string;
  roundingMode?: RoundingMode;
}): CalcResult<MarkupOutput> {
  const buyParsed = parseDecimalInput(params.buyingPrice, { allowZero: true, allowNegative: false });
  if (!buyParsed.ok) return { ok: false, code: buyParsed.code, field: 'buyingPrice' };

  const markupParsed = parseDecimalInput(params.markupPercent, {
    allowZero: true,
    allowNegative: false,
  });
  if (!markupParsed.ok) return { ok: false, code: markupParsed.code, field: 'markupPercent' };

  const rounding = params.roundingMode ?? 'half_up';
  const profitRaw = buyParsed.value.mul(markupParsed.value).div(100);
  const sellRaw = buyParsed.value.plus(profitRaw);
  const marginPct = sellRaw.isZero() ? new Decimal(0) : profitRaw.div(sellRaw).mul(100);

  return {
    ok: true,
    data: {
      buyingPrice: roundCurrency(buyParsed.value, rounding),
      markupPercent: markupParsed.value,
      recommendedSellingPrice: roundCurrency(sellRaw, rounding),
      expectedProfit: roundCurrency(profitRaw, rounding),
      resultingMarginPercent: marginPct.toDecimalPlaces(2, Decimal.ROUND_HALF_UP),
    },
  };
}

// ---------------------------------------------------------------------------
// 5. Discount Calculator
// ---------------------------------------------------------------------------
export interface DiscountOutput {
  originalPrice: Decimal;
  discountPercent: Decimal;
  discountAmount: Decimal;
  finalPrice: Decimal;
}

export function calculateDiscount(params: {
  originalPrice: string;
  discountPercent: string;
  roundingMode?: RoundingMode;
}): CalcResult<DiscountOutput> {
  const priceParsed = parseDecimalInput(params.originalPrice, { allowZero: true, allowNegative: false });
  if (!priceParsed.ok) return { ok: false, code: priceParsed.code, field: 'originalPrice' };

  const discParsed = parseDecimalInput(params.discountPercent, {
    allowZero: true,
    allowNegative: false,
    max: 100,
  });
  if (!discParsed.ok) {
    return {
      ok: false,
      code: discParsed.code === 'exceeds_max' ? 'rate_over_100' : discParsed.code,
      field: 'discountPercent',
    };
  }

  const rounding = params.roundingMode ?? 'half_up';
  const discAmtRaw = priceParsed.value.mul(discParsed.value).div(100);
  const discAmt = roundCurrency(discAmtRaw, rounding);
  const origRounded = roundCurrency(priceParsed.value, rounding);
  const finalPrice = roundCurrency(origRounded.minus(discAmt), rounding);

  return {
    ok: true,
    data: {
      originalPrice: origRounded,
      discountPercent: discParsed.value,
      discountAmount: discAmt,
      finalPrice,
    },
  };
}

// ---------------------------------------------------------------------------
// 6. M-Pesa Fee Estimator
// ---------------------------------------------------------------------------
export interface MpesaOutput {
  transactionType: MpesaTransactionType;
  amount: Decimal;
  fee: Decimal;
  totalWithFee: Decimal;
  netAfterFee: Decimal;
  feeBearer: 'customer' | 'merchant';
  bandLabel: string;
  source: string;
  effectiveDate: string;
}

export function calculateMpesaFee(params: {
  amount: string;
  transactionType: MpesaTransactionType;
  tariffs: Record<MpesaTransactionType, MpesaTariffSchedule>;
  roundingMode?: RoundingMode;
}): CalcResult<MpesaOutput> {
  const schedule = params.tariffs[params.transactionType];
  const amtParsed = parseDecimalInput(params.amount, { allowZero: false, allowNegative: false });
  if (!amtParsed.ok) return { ok: false, code: amtParsed.code, field: 'amount' };

  if (amtParsed.value.lessThan(schedule.minTransaction)) {
    return {
      ok: false,
      code: 'below_min',
      field: 'amount',
      message: `Minimum for this transaction type is KES ${schedule.minTransaction}`,
    };
  }

  if (amtParsed.value.greaterThan(schedule.maxTransaction)) {
    return {
      ok: false,
      code: 'exceeds_max',
      field: 'amount',
      message: `Maximum single transaction limit is KES ${schedule.maxTransaction.toLocaleString()}`,
    };
  }

  // Round to nearest shilling for band matching when decimal cents are entered, or match inclusive bounds
  const matchVal = amtParsed.value.floor();
  const band = schedule.bands.find(
    (b) => matchVal.greaterThanOrEqualTo(b.min) && matchVal.lessThanOrEqualTo(b.max)
  );

  if (!band || band.fee === null) {
    return {
      ok: false,
      code: 'below_min',
      field: 'amount',
      message: `Transaction not available in band KES ${amtParsed.value.toFixed(0)}`,
    };
  }

  const rounding = params.roundingMode ?? 'half_up';
  let feeDec: Decimal;
  if (band.percentageFee !== undefined && band.percentageFee > 0) {
    feeDec = amtParsed.value.mul(band.percentageFee).div(100);
    if (band.maxFeeCap !== undefined && feeDec.greaterThan(band.maxFeeCap)) {
      feeDec = new Decimal(band.maxFeeCap);
    }
    feeDec = roundCurrency(feeDec, rounding);
  } else {
    feeDec = new Decimal(band.fee);
  }

  const roundedAmt = roundCurrency(amtParsed.value, rounding);
  return {
    ok: true,
    data: {
      transactionType: params.transactionType,
      amount: roundedAmt,
      fee: feeDec,
      totalWithFee: roundedAmt.plus(feeDec),
      netAfterFee: Decimal.max(0, roundedAmt.minus(feeDec)),
      feeBearer: schedule.feeBearer,
      bandLabel: `KES ${band.min.toLocaleString()} – ${band.max.toLocaleString()}`,
      source: schedule.source,
      effectiveDate: schedule.effectiveDate,
    },
  };
}

// ---------------------------------------------------------------------------
// 7. Customer Change Calculator
// ---------------------------------------------------------------------------
export interface ChangeDenomination {
  value: number;
  count: number;
}

export interface ChangeOutput {
  totalPurchase: Decimal;
  amountReceived: Decimal;
  change: Decimal;
  isInsufficient: boolean;
  shortfall: Decimal;
  isExact: boolean;
  denominations: ChangeDenomination[];
}

const KENYAN_DENOMINATIONS = [1000, 500, 200, 100, 50, 40, 20, 10, 5, 1];

export function calculateChange(params: {
  totalPurchase: string;
  amountReceived: string;
  roundingMode?: RoundingMode;
}): CalcResult<ChangeOutput> {
  const totalParsed = parseDecimalInput(params.totalPurchase, {
    allowZero: true,
    allowNegative: false,
  });
  if (!totalParsed.ok) return { ok: false, code: totalParsed.code, field: 'totalPurchase' };

  const recParsed = parseDecimalInput(params.amountReceived, {
    allowZero: true,
    allowNegative: false,
  });
  if (!recParsed.ok) return { ok: false, code: recParsed.code, field: 'amountReceived' };

  const rounding = params.roundingMode ?? 'half_up';
  const total = roundCurrency(totalParsed.value, rounding);
  const received = roundCurrency(recParsed.value, rounding);
  const diff = received.minus(total);
  const isInsufficient = diff.isNegative();
  const shortfall = isInsufficient ? diff.abs() : new Decimal(0);

  // Suggest Kenyan currency notes/coins for positive whole KES portion of change
  const denominations: ChangeDenomination[] = [];
  if (!isInsufficient && diff.greaterThan(0)) {
    let rem = diff.floor().toNumber();
    for (const denom of KENYAN_DENOMINATIONS) {
      if (rem >= denom) {
        const count = Math.floor(rem / denom);
        denominations.push({ value: denom, count });
        rem -= count * denom;
      }
    }
  }

  return {
    ok: true,
    data: {
      totalPurchase: total,
      amountReceived: received,
      change: isInsufficient ? new Decimal(0) : diff,
      isInsufficient,
      shortfall,
      isExact: diff.isZero(),
      denominations,
    },
  };
}

// ---------------------------------------------------------------------------
// 8. USD ↔ KES Currency Converter
// ---------------------------------------------------------------------------
export const DEFAULT_USD_KES_RATE = '130.31';
export const DEFAULT_USD_KES_DATE = '2026-12-15';
export const DEFAULT_USD_KES_SOURCE = 'Central Bank of Kenya (CBK) Indicative Rate';

export type FxDirection = 'usd_to_kes' | 'kes_to_usd';

export interface UsdKesOutput {
  direction: FxDirection;
  inputAmount: Decimal;
  baseRate: Decimal;
  spreadPercent: Decimal;
  effectiveRate: Decimal;
  convertedAmount: Decimal;
}

export function calculateUsdKes(params: {
  amount: string;
  rate: string;
  direction: FxDirection;
  spreadPercent?: string;
  roundingMode?: RoundingMode;
}): CalcResult<UsdKesOutput> {
  const amtParsed = parseDecimalInput(params.amount, { allowZero: true, allowNegative: false });
  if (!amtParsed.ok) return { ok: false, code: amtParsed.code, field: 'amount' };

  const rateParsed = parseDecimalInput(params.rate, { allowZero: false, allowNegative: false });
  if (!rateParsed.ok) return { ok: false, code: rateParsed.code, field: 'rate' };

  const spreadParsed = parseDecimalInput(params.spreadPercent ?? '0', {
    allowZero: true,
    allowNegative: false,
    max: 100,
  });
  if (!spreadParsed.ok) {
    return {
      ok: false,
      code: spreadParsed.code === 'exceeds_max' ? 'rate_over_100' : spreadParsed.code,
      field: 'spreadPercent',
    };
  }

  const rounding = params.roundingMode ?? 'half_up';
  const spreadFactor = new Decimal(1).plus(spreadParsed.value.div(100));
  // Spread adds to effective KES per USD (typical bank/bureau selling rate when buying USD goods)
  const effectiveRate = rateParsed.value.mul(spreadFactor);

  if (params.direction === 'usd_to_kes') {
    const kesRaw = amtParsed.value.mul(effectiveRate);
    return {
      ok: true,
      data: {
        direction: params.direction,
        inputAmount: amtParsed.value.toDecimalPlaces(2, Decimal.ROUND_HALF_UP),
        baseRate: rateParsed.value,
        spreadPercent: spreadParsed.value,
        effectiveRate: effectiveRate.toDecimalPlaces(2, Decimal.ROUND_HALF_UP),
        convertedAmount: roundCurrency(kesRaw, rounding),
      },
    };
  }

  // kes_to_usd
  const usdRaw = amtParsed.value.div(effectiveRate);
  return {
    ok: true,
    data: {
      direction: params.direction,
      inputAmount: roundCurrency(amtParsed.value, rounding),
      baseRate: rateParsed.value,
      spreadPercent: spreadParsed.value,
      effectiveRate: effectiveRate.toDecimalPlaces(2, Decimal.ROUND_HALF_UP),
      convertedAmount: usdRaw.toDecimalPlaces(2, Decimal.ROUND_HALF_UP),
    },
  };
}

// ---------------------------------------------------------------------------
// 9. Wholesale Pack -> Single Unit Cost & Break-Even Calculators
// ---------------------------------------------------------------------------
export interface UnitCostOutput {
  totalLandedCost: Decimal;
  trueCostPerUnit: Decimal;
  recommendedUnitPrice: Decimal;
  profitPerUnit: Decimal;
}

export function calculateUnitCost(params: {
  bulkCost: string;
  extraCosts: string;
  unitsPerPack: string;
  markupPercent: string;
  roundingMode?: RoundingMode;
}): CalcResult<UnitCostOutput> {
  const bulk = parseDecimalInput(params.bulkCost, { allowZero: true, allowNegative: false });
  if (!bulk.ok) return { ok: false, code: bulk.code, field: 'bulkCost' };

  const extra = parseDecimalInput(params.extraCosts || '0', {
    allowZero: true,
    allowNegative: false,
  });
  if (!extra.ok) return { ok: false, code: extra.code, field: 'extraCosts' };

  const units = parseDecimalInput(params.unitsPerPack, { allowZero: false, allowNegative: false });
  if (!units.ok) return { ok: false, code: units.code, field: 'unitsPerPack' };

  const markup = parseDecimalInput(params.markupPercent || '0', {
    allowZero: true,
    allowNegative: false,
  });
  if (!markup.ok) return { ok: false, code: markup.code, field: 'markupPercent' };

  const rounding = params.roundingMode ?? 'half_up';
  const totalLanded = bulk.value.plus(extra.value);
  const unitCostRaw = totalLanded.div(units.value);
  const unitProfitRaw = unitCostRaw.mul(markup.value).div(100);
  const unitSellRaw = unitCostRaw.plus(unitProfitRaw);

  return {
    ok: true,
    data: {
      totalLandedCost: roundCurrency(totalLanded, rounding),
      trueCostPerUnit: roundCurrency(unitCostRaw, rounding),
      recommendedUnitPrice: roundCurrency(unitSellRaw, rounding),
      profitPerUnit: roundCurrency(unitProfitRaw, rounding),
    },
  };
}

export interface BreakEvenOutput {
  contributionPerUnit: Decimal;
  breakEvenUnits: Decimal;
  breakEvenRevenue: Decimal;
}

export function calculateBreakEven(params: {
  fixedCosts: string;
  sellingPrice: string;
  variableCostPerUnit: string;
  roundingMode?: RoundingMode;
}): CalcResult<BreakEvenOutput> {
  const fixed = parseDecimalInput(params.fixedCosts, { allowZero: true, allowNegative: false });
  if (!fixed.ok) return { ok: false, code: fixed.code, field: 'fixedCosts' };

  const sell = parseDecimalInput(params.sellingPrice, { allowZero: false, allowNegative: false });
  if (!sell.ok) return { ok: false, code: sell.code, field: 'sellingPrice' };

  const variable = parseDecimalInput(params.variableCostPerUnit, {
    allowZero: true,
    allowNegative: false,
  });
  if (!variable.ok) return { ok: false, code: variable.code, field: 'variableCostPerUnit' };

  const contribution = sell.value.minus(variable.value);
  if (contribution.lessThanOrEqualTo(0)) {
    return {
      ok: false,
      code: 'below_min',
      field: 'sellingPrice',
      message: 'Selling price must exceed cost per unit to break even.',
    };
  }

  const rounding = params.roundingMode ?? 'half_up';
  const unitsExact = fixed.value.div(contribution);
  const unitsRoundedUp = unitsExact.ceil();
  const revenue = unitsRoundedUp.mul(sell.value);

  return {
    ok: true,
    data: {
      contributionPerUnit: roundCurrency(contribution, rounding),
      breakEvenUnits: unitsRoundedUp,
      breakEvenRevenue: roundCurrency(revenue, rounding),
    },
  };
}

