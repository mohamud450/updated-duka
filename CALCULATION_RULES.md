# DukaCalc Calculation Rules & Maintenance Guide

This document explains how financial calculations, rounding rules, and configurable tariffs are structured in **DukaCalc** so maintainers can safely update business rules without modifying UI components.

---

## 1. Architecture Separation

| Layer | Directory | Responsibility |
| :--- | :--- | :--- |
| **Calculation Engine** | `src/engine/` | Pure decimal math, validation, VAT/Profit/Mark-up/Discount/Change logic, and M-Pesa tariff lookup. Zero React or DOM dependencies. |
| **Offline Persistence** | `src/storage/` | Local storage serialization, settings persistence, and non-destructive calculation revision tracking. |
| **Bilingual Copy** | `src/i18n/` | Complete English (`en`) and Kiswahili (`sw`) labels and validation messages. |
| **UI Components** | `src/components/` | Interactive screens consuming the engine and storage layers. |

---

## 2. Decimal Arithmetic & Rounding Rules

All financial calculations use **`decimal.js`** (`src/engine/decimalMath.ts`) configured with:

- **Precision**: `28` significant digits for intermediate steps (eliminates IEEE-754 floating-point errors such as `0.1 + 0.2 = 0.30000000000000004`).
- **Rounding Method**: `Decimal.ROUND_HALF_UP` (commercial Kenyan retail rounding: `0.5` rounds up).
- **Currency Modes** (configurable in **Settings**):
  1. `half_up` *(Default)*: Rounds final KES outputs to **2 decimal places** (e.g. `KES 1,250.50`).
  2. `whole_kes`: Rounds final KES outputs to the **nearest whole Kenyan Shilling** (e.g. `KES 1,251`).

---

## 3. Business Formulas

### A. VAT Calculator (`calculateVAT`)
Default rate: **16%** (editable per calculation or globally in Settings).
- **Add VAT (Exclusive → Inclusive)**:
  - `VAT = round(NetPrice × (Rate / 100))`
  - `FinalPrice = NetPrice + VAT`
- **Extract VAT (Inclusive → Exclusive)**:
  - `OriginalPrice = round(GrossPrice / (1 + Rate / 100))`
  - `VAT = GrossPrice - OriginalPrice`

### B. Profit Calculator (`calculateProfit`)
- `TotalBuyingCost = BuyingPrice × Quantity`
- `TotalSalesRevenue = SellingPrice × Quantity`
- `TotalProfit = TotalSalesRevenue - TotalBuyingCost` (negative values are flagged with `isLoss: true`)
- `ProfitPerItem = SellingPrice - BuyingPrice`
- `ProfitMargin (%) = (TotalProfit / TotalSalesRevenue) × 100` *(0% if revenue is 0)*
- `Mark-up (%) = (TotalProfit / TotalBuyingCost) × 100` *(0% if cost is 0)*

### C. Mark-up Calculator (`calculateMarkup`)
- `ExpectedProfit = BuyingPrice × (DesiredMarkup / 100)`
- `RecommendedSellingPrice = BuyingPrice + ExpectedProfit`

### D. Discount Calculator (`calculateDiscount`)
- `DiscountAmount = round(OriginalPrice × (DiscountPercent / 100))`
- `FinalPrice = OriginalPrice - DiscountAmount`

### E. Change Calculator (`calculateChange`)
- `Difference = AmountReceived - TotalPurchase`
- If `Difference < 0`: `isInsufficient = true`, `Shortfall = |Difference|`
- If `Difference >= 0`: Suggests Kenyan shilling notes and coins (`1000, 500, 200, 100, 50, 40, 20, 10, 5, 1`).

### F. USD ↔ KES Currency Converter (`calculateUsdKes`)
- Default Reference Rate: **1 USD = KES 130.31** (Central Bank of Kenya Indicative Rate, Dec 15, 2026; customizable and refreshable online with offline persistence).
- `EffectiveRate = BaseRate × (1 + SpreadPercent / 100)`
- `USD → KES`: `round(AmountUSD × EffectiveRate)`
- `KES → USD`: `AmountKES / EffectiveRate` (2 decimal places)

### G. Wholesale Pack → Single Unit Cost (`calculateUnitCost`)
- `TotalLandedCost = BulkCost + TransportAndExtraCosts`
- `TrueCostPerUnit = TotalLandedCost / SellableUnits`
- `RecommendedUnitPrice = TrueCostPerUnit × (1 + TargetMarkupPercent / 100)`

### H. Break-Even Calculator (`calculateBreakEven`)
- `ContributionPerUnit = SellingPrice - VariableCostPerUnit`
- `BreakEvenUnits = ceil(FixedShopCosts / ContributionPerUnit)`
- `BreakEvenRevenue = BreakEvenUnits × SellingPrice`

---

## 4. Updating M-Pesa Tariff Schedules

Default M-Pesa tariffs live in `src/engine/mpesaTariffs.ts` (`DEFAULT_MPESA_TARIFFS`) and include source citations and effective dates:
- **Send Money (`send_money`)** & **Agent Withdrawal (`withdraw_agent`)**: Official Safaricom KES 1–250,000 bands.
- **Buy Goods Merchant Till (`buy_goods_till`)**: Effective August 7, 2026 (Free up to KES 500; `0.55%` capped at `KES 200` above KES 500).
- **Pochi la Biashara (`pochi_la_biashara`)**: Effective August 1, 2026.

**To update tariffs safely:**
1. **In-App (Shopkeeper)**: Open **Settings → Configurable M-Pesa Tariff Table**, choose the transaction type, update any band fee or effective date, and click **Save Tariff Rules**. `validateTariffBands()` prevents negative fees or overlapping ranges.
2. **In Code (Developer)**: Update `DEFAULT_MPESA_TARIFFS` in `src/engine/mpesaTariffs.ts`, update `effectiveDate` and `source`, and run `npx tsx src/engine/calculators.test.ts` to verify all bands.

---

## 5. Non-Destructive History Revisions

Editing an entry via **History → Edit & Recalculate** calls `reviseCalculationRecord()` in `src/storage/repository.ts`:
- On the first edit, the initial entry is preserved verbatim in `originalSnapshot`.
- Every subsequent edit appends the prior version to `revisions[]` and sets `isRevised = true`.
- Original records are never silently overwritten.
