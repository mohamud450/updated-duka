export type CalculatorType =
  | 'normal'
  | 'vat'
  | 'profit'
  | 'markup'
  | 'discount'
  | 'mpesa'
  | 'change'
  | 'fx'
  | 'unit_cost'
  | 'break_even';

export type SectionId =
  | 'dashboard'
  | 'normal'
  | 'vat'
  | 'profit'
  | 'markup'
  | 'discount'
  | 'mpesa'
  | 'change'
  | 'fx'
  | 'guide'
  | 'history'
  | 'settings';

export type Language = 'en' | 'sw';

export type RoundingMode = 'half_up' | 'whole_kes';

export type MpesaTransactionType =
  | 'send_money'
  | 'withdraw_agent'
  | 'buy_goods_till'
  | 'pochi_la_biashara'
  | 'paybill_customer';

export interface MpesaBand {
  min: number;
  max: number;
  /** Fixed fee in KES. null means transaction is not available in this band. */
  fee: number | null;
  /** Optional percentage fee (e.g. 0.55 for 0.55%) */
  percentageFee?: number;
  /** Optional maximum fee cap in KES when percentageFee is used */
  maxFeeCap?: number;
}

export interface MpesaTariffSchedule {
  id: MpesaTransactionType;
  source: string;
  effectiveDate: string;
  minTransaction: number;
  maxTransaction: number;
  feeBearer: 'customer' | 'merchant';
  bands: MpesaBand[];
}

export interface AppSettings {
  vatRate: string;
  defaultMarkup: string;
  usdKesRate: string;
  usdKesUpdatedAt: string;
  usdKesSource: string;
  language: Language;
  roundingMode: RoundingMode;
  darkMode: boolean;
  mpesaTariffs: Record<MpesaTransactionType, MpesaTariffSchedule>;
}

export interface CalculationRevision {
  revisedAt: string;
  inputs: Record<string, string | number | boolean>;
  outputs: Record<string, string | number | boolean>;
  summary: string;
}

export interface CalculationRecord {
  id: string;
  type: CalculatorType;
  title: string;
  summary: string;
  inputs: Record<string, string | number | boolean>;
  outputs: Record<string, string | number | boolean>;
  createdAt: string;
  updatedAt: string;
  isRevised: boolean;
  originalSnapshot?: CalculationRevision;
  revisions: CalculationRevision[];
}
