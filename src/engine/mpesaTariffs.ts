import type { MpesaBand, MpesaTariffSchedule, MpesaTransactionType } from './types';

export const DEFAULT_MPESA_TARIFFS: Record<MpesaTransactionType, MpesaTariffSchedule> = {
  send_money: {
    id: 'send_money',
    source: 'Safaricom Official M-Pesa Tariff Schedule (Send to M-Pesa / Other Mobile)',
    effectiveDate: '2026-08-07 (Active Standard Consumer Bands)',
    minTransaction: 1,
    maxTransaction: 250000,
    feeBearer: 'customer',
    bands: [
      { min: 1, max: 49, fee: 0 },
      { min: 50, max: 100, fee: 0 },
      { min: 101, max: 500, fee: 7 },
      { min: 501, max: 1000, fee: 13 },
      { min: 1001, max: 1500, fee: 23 },
      { min: 1501, max: 2500, fee: 33 },
      { min: 2501, max: 3500, fee: 53 },
      { min: 3501, max: 5000, fee: 57 },
      { min: 5001, max: 7500, fee: 78 },
      { min: 7501, max: 10000, fee: 90 },
      { min: 10001, max: 15000, fee: 100 },
      { min: 15001, max: 20000, fee: 105 },
      { min: 20001, max: 35000, fee: 108 },
      { min: 35001, max: 50000, fee: 108 },
      { min: 50001, max: 250000, fee: 108 },
    ],
  },
  withdraw_agent: {
    id: 'withdraw_agent',
    source: 'Safaricom Official M-Pesa Tariff Schedule (Withdraw from M-Pesa Agent)',
    effectiveDate: '2026-08-07 (Active Standard Agent Withdrawal Bands)',
    minTransaction: 50,
    maxTransaction: 250000,
    feeBearer: 'customer',
    bands: [
      { min: 1, max: 49, fee: null },
      { min: 50, max: 100, fee: 11 },
      { min: 101, max: 500, fee: 29 },
      { min: 501, max: 1000, fee: 29 },
      { min: 1001, max: 1500, fee: 29 },
      { min: 1501, max: 2500, fee: 29 },
      { min: 2501, max: 3500, fee: 52 },
      { min: 3501, max: 5000, fee: 69 },
      { min: 5001, max: 7500, fee: 87 },
      { min: 7501, max: 10000, fee: 115 },
      { min: 10001, max: 15000, fee: 167 },
      { min: 15001, max: 20000, fee: 185 },
      { min: 20001, max: 35000, fee: 197 },
      { min: 35001, max: 50000, fee: 278 },
      { min: 50001, max: 250000, fee: 309 },
    ],
  },
  buy_goods_till: {
    id: 'buy_goods_till',
    source: 'Safaricom Lipa Na M-Pesa Business Tariff Revision (Merchant Till)',
    effectiveDate: 'August 7, 2026',
    minTransaction: 1,
    maxTransaction: 250000,
    feeBearer: 'merchant',
    bands: [
      { min: 1, max: 500, fee: 0 },
      { min: 501, max: 250000, fee: 0, percentageFee: 0.55, maxFeeCap: 200 },
    ],
  },
  pochi_la_biashara: {
    id: 'pochi_la_biashara',
    source: 'Safaricom Pochi la Biashara Promotional Tariff Schedule',
    effectiveDate: 'August 1, 2026 (Through Oct 31, 2026 · Configurable)',
    minTransaction: 1,
    maxTransaction: 250000,
    feeBearer: 'customer',
    bands: [
      { min: 1, max: 200, fee: 0 },
      { min: 201, max: 500, fee: 5 },
      { min: 501, max: 1000, fee: 10 },
      { min: 1001, max: 1500, fee: 18 },
      { min: 1501, max: 2500, fee: 25 },
      { min: 2501, max: 3500, fee: 40 },
      { min: 3501, max: 5000, fee: 45 },
      { min: 5001, max: 250000, fee: 50 },
    ],
  },
  paybill_customer: {
    id: 'paybill_customer',
    source: 'Safaricom Official M-Pesa Paybill Tariff (Customer Bouquet · Business Bouquet is KES 0)',
    effectiveDate: '2026-08-07 (Active Standard Customer-Pays Paybill Bands)',
    minTransaction: 1,
    maxTransaction: 250000,
    feeBearer: 'customer',
    bands: [
      { min: 1, max: 49, fee: 0 },
      { min: 50, max: 100, fee: 0 },
      { min: 101, max: 500, fee: 7 },
      { min: 501, max: 1000, fee: 13 },
      { min: 1001, max: 1500, fee: 23 },
      { min: 1501, max: 2500, fee: 33 },
      { min: 2501, max: 3500, fee: 53 },
      { min: 3501, max: 5000, fee: 57 },
      { min: 5001, max: 7500, fee: 78 },
      { min: 7501, max: 10000, fee: 90 },
      { min: 10001, max: 15000, fee: 100 },
      { min: 15001, max: 20000, fee: 105 },
      { min: 20001, max: 250000, fee: 108 },
    ],
  },
};

export function validateTariffBands(bands: MpesaBand[]): string | null {
  if (bands.length === 0) return 'At least one tariff band is required.';
  const sorted = [...bands].sort((a, b) => a.min - b.min);
  for (let i = 0; i < sorted.length; i++) {
    const b = sorted[i];
    if (b.min < 0 || b.max < b.min) {
      return `Invalid range: ${b.min} – ${b.max}`;
    }
    if (b.fee !== null && b.fee < 0) {
      return `Fee cannot be negative in band ${b.min} – ${b.max}`;
    }
    if (b.percentageFee !== undefined && (b.percentageFee < 0 || b.percentageFee > 100)) {
      return `Invalid percentage fee in band ${b.min} – ${b.max}`;
    }
    if (i > 0 && sorted[i - 1].max >= b.min) {
      return `Overlapping band ranges near KES ${b.min}`;
    }
  }
  return null;
}

export function cloneDefaultTariffs(): Record<MpesaTransactionType, MpesaTariffSchedule> {
  return JSON.parse(JSON.stringify(DEFAULT_MPESA_TARIFFS)) as Record<
    MpesaTransactionType,
    MpesaTariffSchedule
  >;
}
