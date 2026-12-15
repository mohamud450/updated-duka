import assert from 'node:assert/strict';
import {
  calculateBreakEven,
  calculateChange,
  calculateDiscount,
  calculateMarkup,
  calculateMpesaFee,
  calculateProfit,
  calculateUnitCost,
  calculateUsdKes,
  calculateVAT,
  DEFAULT_USD_KES_RATE,
  evaluateNormalExpression,
} from './calculators.ts';
import { formatKES } from './decimalMath.ts';
import { DEFAULT_MPESA_TARIFFS, validateTariffBands } from './mpesaTariffs.ts';

function runTests() {
  console.log('Running DukaCalc Financial Engine Verification Suite...');

  // 1. Normal Calculator: whole, decimal, commercial %, PEMDAS, division by zero, invalid input
  const n1 = evaluateNormalExpression('150 + 250 × 2');
  assert.equal(n1.ok, true);
  if (n1.ok) assert.equal(n1.data.result.toString(), '650');

  const n2 = evaluateNormalExpression('0.1 + 0.2');
  assert.equal(n2.ok, true);
  if (n2.ok) assert.equal(n2.data.result.toString(), '0.3'); // No floating-point drift!

  const n3 = evaluateNormalExpression('1000 + 16%');
  assert.equal(n3.ok, true);
  if (n3.ok) assert.equal(n3.data.result.toString(), '1160');

  const nDivZero = evaluateNormalExpression('500 ÷ 0');
  assert.equal(nDivZero.ok, false);
  if (!nDivZero.ok) assert.equal(nDivZero.code, 'division_by_zero');

  const nEmpty = evaluateNormalExpression('   ');
  assert.equal(nEmpty.ok, false);
  if (!nEmpty.ok) assert.equal(nEmpty.code, 'empty');

  const nInvalid = evaluateNormalExpression('12 + * 5');
  assert.equal(nInvalid.ok, false);
  if (!nInvalid.ok) assert.equal(nInvalid.code, 'invalid_expression');

  // 2. VAT Calculator: exclusive -> inclusive & inclusive -> exclusive (Kenya 16%)
  const vAdd = calculateVAT({ amount: '1000', rate: '16', mode: 'exclude_to_include' });
  assert.equal(vAdd.ok, true);
  if (vAdd.ok) {
    assert.equal(vAdd.data.originalExclVat.toFixed(2), '1000.00');
    assert.equal(vAdd.data.vatAmount.toFixed(2), '160.00');
    assert.equal(vAdd.data.finalInclVat.toFixed(2), '1160.00');
  }

  const vExt = calculateVAT({ amount: '1160', rate: '16', mode: 'include_to_exclude' });
  assert.equal(vExt.ok, true);
  if (vExt.ok) {
    assert.equal(vExt.data.originalExclVat.toFixed(2), '1000.00');
    assert.equal(vExt.data.vatAmount.toFixed(2), '160.00');
    assert.equal(vExt.data.finalInclVat.toFixed(2), '1160.00');
  }

  const vZero = calculateVAT({ amount: '0', rate: '16', mode: 'exclude_to_include' });
  assert.equal(vZero.ok, true);
  if (vZero.ok) assert.equal(vZero.data.finalInclVat.toFixed(2), '0.00');

  const vBadRate = calculateVAT({ amount: '500', rate: '120', mode: 'exclude_to_include' });
  assert.equal(vBadRate.ok, false);
  if (!vBadRate.ok) assert.equal(vBadRate.code, 'rate_over_100');

  // 3. Profit Calculator: profit, loss, break-even, decimals, large values, zero quantity
  const pGain = calculateProfit({ buyingPrice: '250', sellingPrice: '320', quantity: '10' });
  assert.equal(pGain.ok, true);
  if (pGain.ok) {
    assert.equal(pGain.data.totalBuyingCost.toFixed(2), '2500.00');
    assert.equal(pGain.data.totalSalesRevenue.toFixed(2), '3200.00');
    assert.equal(pGain.data.totalProfit.toFixed(2), '700.00');
    assert.equal(pGain.data.profitPerItem.toFixed(2), '70.00');
    assert.equal(pGain.data.profitMarginPercent.toFixed(2), '21.88');
    assert.equal(pGain.data.isLoss, false);
  }

  const pLoss = calculateProfit({ buyingPrice: '500', sellingPrice: '420', quantity: '4' });
  assert.equal(pLoss.ok, true);
  if (pLoss.ok) {
    assert.equal(pLoss.data.isLoss, true);
    assert.equal(pLoss.data.totalProfit.toFixed(2), '-320.00');
  }

  const pZeroQty = calculateProfit({ buyingPrice: '100', sellingPrice: '120', quantity: '0' });
  assert.equal(pZeroQty.ok, false);
  if (!pZeroQty.ok) assert.equal(pZeroQty.code, 'zero_not_allowed');

  // 4. Mark-up Calculator
  const m1 = calculateMarkup({ buyingPrice: '400', markupPercent: '25' });
  assert.equal(m1.ok, true);
  if (m1.ok) {
    assert.equal(m1.data.recommendedSellingPrice.toFixed(2), '500.00');
    assert.equal(m1.data.expectedProfit.toFixed(2), '100.00');
    assert.equal(m1.data.resultingMarginPercent.toFixed(2), '20.00');
  }

  // 5. Discount Calculator
  const d1 = calculateDiscount({ originalPrice: '1500', discountPercent: '15' });
  assert.equal(d1.ok, true);
  if (d1.ok) {
    assert.equal(d1.data.discountAmount.toFixed(2), '225.00');
    assert.equal(d1.data.finalPrice.toFixed(2), '1275.00');
  }

  // 6. M-Pesa Fee Estimator (Send Money, Agent Withdrawal, Merchant Till, Large cap)
  const mpSendFree = calculateMpesaFee({
    amount: '100',
    transactionType: 'send_money',
    tariffs: DEFAULT_MPESA_TARIFFS,
  });
  assert.equal(mpSendFree.ok, true);
  if (mpSendFree.ok) assert.equal(mpSendFree.data.fee.toFixed(0), '0');

  const mpSend1500 = calculateMpesaFee({
    amount: '1500',
    transactionType: 'send_money',
    tariffs: DEFAULT_MPESA_TARIFFS,
  });
  assert.equal(mpSend1500.ok, true);
  if (mpSend1500.ok) {
    assert.equal(mpSend1500.data.fee.toFixed(0), '23');
    assert.equal(mpSend1500.data.totalWithFee.toFixed(0), '1523');
  }

  const mpSendLarge = calculateMpesaFee({
    amount: '250000',
    transactionType: 'send_money',
    tariffs: DEFAULT_MPESA_TARIFFS,
  });
  assert.equal(mpSendLarge.ok, true);
  if (mpSendLarge.ok) assert.equal(mpSendLarge.data.fee.toFixed(0), '108');

  const mpWithdrawTooLow = calculateMpesaFee({
    amount: '40',
    transactionType: 'withdraw_agent',
    tariffs: DEFAULT_MPESA_TARIFFS,
  });
  assert.equal(mpWithdrawTooLow.ok, false);

  const mpTillCap = calculateMpesaFee({
    amount: '100000',
    transactionType: 'buy_goods_till',
    tariffs: DEFAULT_MPESA_TARIFFS,
  });
  assert.equal(mpTillCap.ok, true);
  if (mpTillCap.ok) assert.equal(mpTillCap.data.fee.toFixed(2), '200.00'); // 0.55% = 550, capped at 200

  const mpPaybill = calculateMpesaFee({
    amount: '2500',
    transactionType: 'paybill_customer',
    tariffs: DEFAULT_MPESA_TARIFFS,
  });
  assert.equal(mpPaybill.ok, true);
  if (mpPaybill.ok) assert.equal(mpPaybill.data.fee.toFixed(0), '33');

  assert.equal(validateTariffBands(DEFAULT_MPESA_TARIFFS.send_money.bands), null);

  // 7. Change Calculator: positive change, exact payment, insufficient payment
  const cOk = calculateChange({ totalPurchase: '345.50', amountReceived: '500' });
  assert.equal(cOk.ok, true);
  if (cOk.ok) {
    assert.equal(cOk.data.isInsufficient, false);
    assert.equal(cOk.data.change.toFixed(2), '154.50');
    assert.equal(formatKES(cOk.data.change), 'KES 154.50');
  }

  const cShort = calculateChange({ totalPurchase: '1000', amountReceived: '850' });
  assert.equal(cShort.ok, true);
  if (cShort.ok) {
    assert.equal(cShort.data.isInsufficient, true);
    assert.equal(cShort.data.shortfall.toFixed(2), '150.00');
  }

  // 8. USD <-> KES Currency Converter (CBK Dec 2026 default + spread + reverse)
  const fx1 = calculateUsdKes({
    amount: '100',
    rate: DEFAULT_USD_KES_RATE,
    direction: 'usd_to_kes',
    spreadPercent: '0',
  });
  assert.equal(fx1.ok, true);
  if (fx1.ok) {
    assert.equal(fx1.data.convertedAmount.toFixed(2), '13031.00');
  }

  const fxRev = calculateUsdKes({
    amount: '13031',
    rate: DEFAULT_USD_KES_RATE,
    direction: 'kes_to_usd',
    spreadPercent: '0',
  });
  assert.equal(fxRev.ok, true);
  if (fxRev.ok) {
    assert.equal(fxRev.data.convertedAmount.toFixed(2), '100.00');
  }

  // 9. Wholesale Unit Costing & Break-Even
  const uc = calculateUnitCost({
    bulkCost: '2400',
    extraCosts: '150',
    unitsPerPack: '24',
    markupPercent: '20',
  });
  assert.equal(uc.ok, true);
  if (uc.ok) {
    assert.equal(uc.data.totalLandedCost.toFixed(2), '2550.00');
    assert.equal(uc.data.trueCostPerUnit.toFixed(2), '106.25');
    assert.equal(uc.data.recommendedUnitPrice.toFixed(2), '127.50');
  }

  const be = calculateBreakEven({
    fixedCosts: '18000',
    sellingPrice: '150',
    variableCostPerUnit: '100',
  });
  assert.equal(be.ok, true);
  if (be.ok) {
    assert.equal(be.data.contributionPerUnit.toFixed(2), '50.00');
    assert.equal(be.data.breakEvenUnits.toString(), '360');
  }

  console.log('All DukaCalc calculation tests passed!');
}

runTests();
