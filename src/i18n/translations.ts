import type { ValidationErrorCode } from '../engine/decimalMath';
import type { CalculatorType, Language, MpesaTransactionType, SectionId } from '../engine/types';

export interface TranslationBundle {
  appName: string;
  tagline: string;
  offlineReady: string;
  offlineBanner: string;
  installApp: string;
  installIos: string;
  installIosTitle: string;
  installIosBody: string;
  close: string;
  nav: Record<SectionId | CalculatorType, string>;
  navShort: {
    home: string;
    calc: string;
    tools: string;
    history: string;
    settings: string;
  };
  common: {
    kes: string;
    calculate: string;
    saveToHistory: string;
    updateRevision: string;
    cancelEdit: string;
    clear: string;
    reset: string;
    back: string;
    delete: string;
    edit: string;
    open: string;
    confirm: string;
    cancel: string;
    savedToast: string;
    revisedToast: string;
    revisingBanner: string;
    originalPreservedNote: string;
    revisedBadge: string;
    noHistoryTitle: string;
    noHistoryBody: string;
    allTools: string;
    recentCalculations: string;
    viewAll: string;
    quickTools: string;
    currentRates: string;
  };
  dashboard: {
    greeting: string;
    subtitle: string;
    openNormalCalc: string;
    openChangeCalc: string;
    vatRateLabel: string;
    savedRecordsLabel: string;
    defaultMarkupLabel: string;
    toolDescriptions: Record<CalculatorType, string>;
  };
  normal: {
    title: string;
    subtitle: string;
    expressionHint: string;
    saveEntry: string;
    lastResult: string;
    clearAll: string;
    backspace: string;
  };
  vat: {
    title: string;
    subtitle: string;
    modeAdd: string;
    modeExtract: string;
    amountExclLabel: string;
    amountInclLabel: string;
    vatRateLabel: string;
    originalPrice: string;
    vatAmount: string;
    finalPrice: string;
  };
  profit: {
    title: string;
    subtitle: string;
    buyingPrice: string;
    sellingPrice: string;
    quantity: string;
    totalBuyingCost: string;
    totalSalesRevenue: string;
    totalProfit: string;
    totalLoss: string;
    breakEven: string;
    profitPerItem: string;
    profitMargin: string;
    markupPercent: string;
  };
  markup: {
    title: string;
    subtitle: string;
    buyingPrice: string;
    desiredMarkup: string;
    recommendedPrice: string;
    expectedProfit: string;
    resultingMargin: string;
  };
  discount: {
    title: string;
    subtitle: string;
    originalPrice: string;
    discountPercent: string;
    discountAmount: string;
    finalPrice: string;
    youSave: string;
  };
  mpesa: {
    title: string;
    subtitle: string;
    amountLabel: string;
    transactionType: string;
    types: Record<MpesaTransactionType, string>;
    estimatedFee: string;
    totalToSend: string;
    netReceived: string;
    merchantFeeNote: string;
    customerFeeNote: string;
    matchedBand: string;
    tariffSource: string;
    effectiveDate: string;
    viewTariffTable: string;
    hideTariffTable: string;
    bandRange: string;
    bandFee: string;
    paybillBouquetNote: string;
  };
  change: {
    title: string;
    subtitle: string;
    totalPurchase: string;
    amountReceived: string;
    quickCash: string;
    customerChange: string;
    exactPayment: string;
    insufficientTitle: string;
    insufficientBody: string;
    denominationGuide: string;
    notesCoinsUnit: string;
  };
  fx: {
    title: string;
    subtitle: string;
    usdToKes: string;
    kesToUsd: string;
    amountUsd: string;
    amountKes: string;
    exchangeRateLabel: string;
    spreadLabel: string;
    effectiveRateLabel: string;
    convertedResult: string;
    refreshLive: string;
    refreshing: string;
    liveUpdatedToast: string;
    liveOfflineError: string;
    rateSourceLabel: string;
    rateDateLabel: string;
  };
  guide: {
    title: string;
    subtitle: string;
    unitCostTitle: string;
    unitCostDesc: string;
    bulkCostLabel: string;
    extraCostsLabel: string;
    unitsPerPackLabel: string;
    targetMarkupLabel: string;
    totalLandedCost: string;
    trueCostPerUnit: string;
    recommendedUnitPrice: string;
    profitPerUnit: string;
    breakEvenTitle: string;
    breakEvenDesc: string;
    fixedCostsLabel: string;
    sellingPriceLabel: string;
    variableCostLabel: string;
    contributionPerUnit: string;
    breakEvenUnits: string;
    breakEvenRevenue: string;
    mustKnowTitle: string;
    lessons: Array<{
      title: string;
      formula: string;
      explanation: string;
    }>;
  };
  history: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    clearAll: string;
    clearAllConfirmTitle: string;
    clearAllConfirmBody: string;
    deleteConfirmTitle: string;
    deleteConfirmBody: string;
    editAndRecalculate: string;
    exportCsv: string;
    revisionHistory: string;
    originalEntry: string;
    revisedEntry: string;
    currentValues: string;
    inputsLabel: string;
    outputsLabel: string;
  };
  settings: {
    title: string;
    subtitle: string;
    businessRulesTitle: string;
    defaultVatLabel: string;
    defaultMarkupLabel: string;
    defaultUsdKesLabel: string;
    roundingLabel: string;
    roundingHalfUp: string;
    roundingWholeKes: string;
    roundingExplain: string;
    languageTitle: string;
    languageLabel: string;
    appearanceLabel: string;
    lightMode: string;
    darkMode: string;
    mpesaRulesTitle: string;
    mpesaRulesDesc: string;
    editTariffBand: string;
    resetTariffs: string;
    saveTariffChanges: string;
    resetAllTitle: string;
    resetAllBody: string;
    resetAllButton: string;
    appInfoTitle: string;
    appInfoDesc: string;
    precisionNote: string;
  };
  errors: Record<ValidationErrorCode, string>;
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    appName: 'DukaCalc',
    tagline: 'Smart Business Calculator for Kenyan Shopkeepers',
    offlineReady: 'Works Offline · KES',
    offlineBanner: 'Offline Mode — All calculators & history work without internet',
    installApp: 'Install App',
    installIos: 'Add to Home',
    installIosTitle: 'Install DukaCalc on iPhone / iPad',
    installIosBody:
      'Tap the Share button in Safari, scroll down, and select Add to Home Screen for instant offline access.',
    close: 'Close',
    nav: {
      dashboard: 'Home Dashboard',
      normal: 'Normal Calculator',
      vat: 'VAT Calculator',
      profit: 'Profit Calculator',
      markup: 'Mark-up Calculator',
      discount: 'Discount Calculator',
      mpesa: 'M-Pesa Fee Estimator',
      change: 'Change Calculator',
      fx: 'USD ↔ KES Exchange',
      unit_cost: 'Wholesale Unit Cost',
      break_even: 'Break-Even Calculator',
      guide: 'Business Math Guide',
      history: 'Calculation History',
      settings: 'Settings',
    },
    navShort: {
      home: 'Home',
      calc: 'Calc',
      tools: 'Tools',
      history: 'History',
      settings: 'Settings',
    },
    common: {
      kes: 'KES',
      calculate: 'Calculate',
      saveToHistory: 'Save to History',
      updateRevision: 'Save Revision',
      cancelEdit: 'Cancel Revision',
      clear: 'Clear',
      reset: 'Reset',
      back: 'Back',
      delete: 'Delete',
      edit: 'Edit',
      open: 'Open',
      confirm: 'Confirm',
      cancel: 'Cancel',
      savedToast: 'Saved to calculation history',
      revisedToast: 'Revision saved — original record preserved',
      revisingBanner: 'Revising saved calculation',
      originalPreservedNote: 'Original entry will be kept in revision history.',
      revisedBadge: 'Revised',
      noHistoryTitle: 'No saved calculations yet',
      noHistoryBody:
        'Calculate VAT, profits, M-Pesa fees, or customer change and save entries here to inspect or revise anytime.',
      allTools: 'Business Calculators',
      recentCalculations: 'Recent Saved Calculations',
      viewAll: 'View all',
      quickTools: 'Quick Counter Tools',
      currentRates: 'Active Business Rules',
    },
    dashboard: {
      greeting: 'Karibu, Shopkeeper',
      subtitle: 'Fast, accurate KES calculations for everyday shop sales, stock pricing, and M-Pesa.',
      openNormalCalc: 'Open Calculator',
      openChangeCalc: 'Customer Change',
      vatRateLabel: 'Standard VAT Rate',
      savedRecordsLabel: 'Saved Records',
      defaultMarkupLabel: 'Default Mark-up',
      toolDescriptions: {
        normal: 'Everyday counter math with continuous calculation & percentages',
        vat: 'Add or extract Kenyan VAT from any net or gross price',
        profit: 'Total cost, sales revenue, profit/loss & margin per item',
        markup: 'Set selling price from buying cost and target mark-up %',
        discount: 'Apply customer discounts and check final discounted price',
        mpesa: 'Verified Send, Agent Withdrawal, Till & Pochi fee estimates',
        change: 'Instant customer change, shortfall alert & note breakdown',
        fx: 'Updated USD to KES converter with offline saved rate & live refresh',
        unit_cost: 'Calculate landed cost per piece from wholesale cartons + transport',
        break_even: 'Find how many units cover rent, power & staff wages',
      },
    },
    normal: {
      title: 'Normal Calculator',
      subtitle: 'Supports continuous math, decimals, +/- sign, and commercial %.',
      expressionHint: 'Enter numbers using the keypad or keyboard',
      saveEntry: 'Save Result',
      lastResult: 'Result',
      clearAll: 'AC',
      backspace: 'DEL',
    },
    vat: {
      title: 'VAT Calculator',
      subtitle: 'Add VAT to an exclusive price or extract VAT from a VAT-inclusive price.',
      modeAdd: 'Add VAT (Excl. → Incl.)',
      modeExtract: 'Extract VAT (Incl. → Excl.)',
      amountExclLabel: 'Price Excluding VAT (KES)',
      amountInclLabel: 'Price Including VAT (KES)',
      vatRateLabel: 'VAT Rate (%)',
      originalPrice: 'Original Price (Excl. VAT)',
      vatAmount: 'VAT Amount',
      finalPrice: 'Final Price (Incl. VAT)',
    },
    profit: {
      title: 'Profit Calculator',
      subtitle: 'Check real profit or loss across quantity, cost, and selling price.',
      buyingPrice: 'Buying Price per Item (KES)',
      sellingPrice: 'Selling Price per Item (KES)',
      quantity: 'Quantity',
      totalBuyingCost: 'Total Buying Cost',
      totalSalesRevenue: 'Total Sales Revenue',
      totalProfit: 'Total Profit',
      totalLoss: 'Total Loss',
      breakEven: 'Break-even (Zero Profit)',
      profitPerItem: 'Profit per Item',
      profitMargin: 'Profit Margin',
      markupPercent: 'Mark-up on Cost',
    },
    markup: {
      title: 'Mark-up Calculator',
      subtitle: 'Find the recommended selling price from your buying cost and mark-up %.',
      buyingPrice: 'Buying Price (KES)',
      desiredMarkup: 'Desired Mark-up (%)',
      recommendedPrice: 'Recommended Selling Price',
      expectedProfit: 'Expected Profit',
      resultingMargin: 'Profit Margin %',
    },
    discount: {
      title: 'Discount Calculator',
      subtitle: 'Calculate exact KES discount and final customer price.',
      originalPrice: 'Original Price (KES)',
      discountPercent: 'Discount (%)',
      discountAmount: 'Discount Amount',
      finalPrice: 'Final Price After Discount',
      youSave: 'Customer Saves',
    },
    mpesa: {
      title: 'M-Pesa Fee Estimator',
      subtitle: 'Estimated charges using configurable Safaricom M-Pesa tariff bands.',
      amountLabel: 'Transaction Amount (KES)',
      transactionType: 'Transaction Type',
      types: {
        send_money: 'Send Money (M-Pesa / Other Mobile)',
        withdraw_agent: 'Withdraw at M-Pesa Agent',
        buy_goods_till: 'Buy Goods Till (Merchant Fee)',
        pochi_la_biashara: 'Pochi la Biashara (Customer Send)',
        paybill_customer: 'Paybill (Customer Bouquet)',
      },
      estimatedFee: 'Estimated M-Pesa Fee',
      totalToSend: 'Total Amount Needed (Amount + Fee)',
      netReceived: 'Net After Fee Deduction',
      merchantFeeNote: 'Customer pays KES 0 · Merchant absorbs this collection fee above KES 500.',
      customerFeeNote: 'Customer pays this transaction fee on top of the sent/withdrawn amount.',
      matchedBand: 'Matched Tariff Band',
      tariffSource: 'Tariff Source',
      effectiveDate: 'Effective Date',
      viewTariffTable: 'View Tariff Bands',
      hideTariffTable: 'Hide Tariff Bands',
      bandRange: 'Range (KES)',
      bandFee: 'Fee (KES)',
      paybillBouquetNote:
        'Shows Customer-Pays Paybill bands. Business Bouquet Paybills charge KES 0 to customers; Mgao splits the fee.',
    },
    change: {
      title: 'Change Calculator',
      subtitle: 'Fast counter change calculation with insufficient-payment warning.',
      totalPurchase: 'Total Purchase Amount (KES)',
      amountReceived: 'Amount Received from Customer (KES)',
      quickCash: 'Quick Cash Received',
      customerChange: 'Customer Change to Give',
      exactPayment: 'Exact Payment — No Change Needed',
      insufficientTitle: 'Insufficient Payment',
      insufficientBody: 'Customer still owes',
      denominationGuide: 'Suggested Notes & Coins',
      notesCoinsUnit: '×',
    },
    fx: {
      title: 'USD ↔ KES Currency Converter',
      subtitle: 'Convert US Dollars to Kenyan Shillings using the latest CBK reference rate or your bank/forex bureau rate.',
      usdToKes: 'USD → KES',
      kesToUsd: 'KES → USD',
      amountUsd: 'Amount in US Dollars (USD)',
      amountKes: 'Amount in Kenyan Shillings (KES)',
      exchangeRateLabel: 'Exchange Rate (1 USD = KES)',
      spreadLabel: 'Bank / Bureau Spread (%)',
      effectiveRateLabel: 'Effective Rate Applied',
      convertedResult: 'Converted Amount',
      refreshLive: 'Refresh Live Rate',
      refreshing: 'Refreshing...',
      liveUpdatedToast: 'Updated live USD/KES rate and saved for offline use',
      liveOfflineError: 'Could not reach live rate server — using saved offline rate',
      rateSourceLabel: 'Rate Source',
      rateDateLabel: 'Rate Date',
    },
    guide: {
      title: 'Shopkeeper Business Math & Costing',
      subtitle: 'Practical formulas and interactive costing tools every Kenyan shopkeeper needs to protect real profit.',
      unitCostTitle: 'Wholesale Pack → Single Unit Cost',
      unitCostDesc: 'Never forget boda transport, sacks, or delivery fees when pricing single pieces from a carton or bale.',
      bulkCostLabel: 'Carton / Bale Wholesale Price (KES)',
      extraCostsLabel: 'Transport, Packaging & Extra Costs (KES)',
      unitsPerPackLabel: 'Sellable Pieces in Pack',
      targetMarkupLabel: 'Target Mark-up (%)',
      totalLandedCost: 'Total Landed Cost',
      trueCostPerUnit: 'True Cost per Piece',
      recommendedUnitPrice: 'Recommended Selling Price / Piece',
      profitPerUnit: 'Net Profit per Piece',
      breakEvenTitle: 'Shop Break-Even Calculator',
      breakEvenDesc: 'Find out how many units you must sell to cover monthly rent, electricity, licenses, and wages.',
      fixedCostsLabel: 'Fixed Expenses (Rent, Wages, Power)',
      sellingPriceLabel: 'Average Selling Price per Item (KES)',
      variableCostLabel: 'Buying Cost per Item (KES)',
      contributionPerUnit: 'Gross Profit per Item',
      breakEvenUnits: 'Units Needed to Break Even',
      breakEvenRevenue: 'Break-Even Sales Revenue',
      mustKnowTitle: '6 Essential Calculations Every Shopkeeper Should Know',
      lessons: [
        {
          title: '1. Mark-up vs. Profit Margin (Avoid the Discount Trap)',
          formula: 'Margin % = (Profit ÷ Selling Price) × 100  |  Mark-up % = (Profit ÷ Cost) × 100',
          explanation:
            'If you buy sugar at KES 100 and add a 25% mark-up (selling at KES 125), your profit margin is only 20%. Giving a 25% discount on KES 125 drops your price to KES 93.75 — a KES 6.25 loss.',
        },
        {
          title: '2. True Landed Cost (Include Transport & Spoilage)',
          formula: 'Unit Cost = (Wholesale Price + Transport + Packaging) ÷ Good Sellable Units',
          explanation:
            'Boda delivery, market cess, carrier bags, and damaged items reduce real profit. Always divide total landed cost by actual sellable pieces before setting retail prices.',
        },
        {
          title: '3. Break-Even Point (Know When You Actually Earn)',
          formula: 'Break-Even Units = Fixed Monthly Costs ÷ (Selling Price − Cost per Unit)',
          explanation:
            'Gross profit on stock is not spendable profit until daily/monthly rent, electricity, county permits, and assistant wages are covered.',
        },
        {
          title: '4. VAT Extraction Rule (Never Subtract 16% Directly)',
          formula: 'Excl. VAT = Incl. VAT ÷ 1.16  |  VAT = Incl. VAT − Excl. VAT',
          explanation:
            'Taking 16% off KES 1,160 gives KES 974.40 (wrong). The true VAT-exclusive price is KES 1,160 ÷ 1.16 = KES 1,000.00.',
        },
        {
          title: '5. M-Pesa & Float Costs',
          formula: 'Real Cost = Supplier Price + M-Pesa Send/Withdrawal Fee',
          explanation:
            'When paying suppliers via Send Money or withdrawing agent cash for stock, factor the M-Pesa fee into your cost or encourage Buy Goods Till (0% for amounts up to KES 500).',
        },
        {
          title: '6. USD Exchange Buffer & Cash Separation',
          formula: 'Import Cost = USD Price × (CBK Rate + Bank/Forex Spread)',
          explanation:
            'Imported electronics, cosmetics, and spare parts follow the bank selling rate, not the mid-rate. Also separate daily shop cash float from personal drawings so working capital never shrinks.',
        },
      ],
    },
    history: {
      title: 'Calculation History',
      subtitle: 'Inspect, edit, and recalculate saved records without losing the original entry.',
      searchPlaceholder: 'Search calculations...',
      filterAll: 'All',
      clearAll: 'Clear All',
      clearAllConfirmTitle: 'Clear all calculation history?',
      clearAllConfirmBody:
        'This permanently deletes all saved calculations and their revision records from this device.',
      deleteConfirmTitle: 'Delete this calculation?',
      deleteConfirmBody: 'This entry and its revision trail will be removed from local storage.',
      editAndRecalculate: 'Edit & Recalculate',
      exportCsv: 'Export CSV',
      revisionHistory: 'Revision Trail',
      originalEntry: 'Original Record',
      revisedEntry: 'Revised',
      currentValues: 'Current Values',
      inputsLabel: 'Inputs',
      outputsLabel: 'Results',
    },
    settings: {
      title: 'Settings & Business Rules',
      subtitle: 'Configure VAT rate, mark-up, language, rounding, and M-Pesa tariff bands.',
      businessRulesTitle: 'Calculation Rules',
      defaultVatLabel: 'Standard VAT Rate (%)',
      defaultMarkupLabel: 'Default Mark-up (%)',
      defaultUsdKesLabel: 'Saved USD → KES Rate',
      roundingLabel: 'Currency Rounding Rule',
      roundingHalfUp: '2 Decimal Places (KES 1,250.50 · Half-Up)',
      roundingWholeKes: 'Nearest Whole Shilling (KES 1,251 · Half-Up)',
      roundingExplain:
        'All intermediate arithmetic uses 28-digit decimal precision before commercial HALF_UP rounding.',
      languageTitle: 'Language & Display',
      languageLabel: 'Application Language',
      appearanceLabel: 'Theme Mode',
      lightMode: 'Daylight (High Contrast)',
      darkMode: 'Dark Mode',
      mpesaRulesTitle: 'Configurable M-Pesa Tariff Table',
      mpesaRulesDesc:
        'Safely adjust M-Pesa tariff fees or effective dates when Safaricom updates charges.',
      editTariffBand: 'Edit Tariffs',
      resetTariffs: 'Reset Tariffs to Official Defaults',
      saveTariffChanges: 'Save Tariff Rules',
      resetAllTitle: 'Reset all settings to defaults?',
      resetAllBody:
        'Restores 16% VAT, 25% default mark-up, English language, and official M-Pesa tariff bands. History is kept.',
      resetAllButton: 'Reset Settings to Defaults',
      appInfoTitle: 'Application & Precision Info',
      appInfoDesc:
        'DukaCalc runs 100% offline using local device storage and decimal-safe financial arithmetic.',
      precisionNote:
        'Decimal Engine: 28-digit decimal arithmetic (ROUND_HALF_UP) · Zero floating-point drift.',
    },
    errors: {
      empty: 'Please enter a value to calculate.',
      invalid_number: 'Enter a valid number (digits and decimal point only).',
      negative_not_allowed: 'Negative values are not allowed here.',
      zero_not_allowed: 'Value must be greater than zero.',
      exceeds_max: 'Amount exceeds the allowed maximum limit.',
      below_min: 'Amount is below the minimum allowed limit.',
      division_by_zero: 'Cannot divide by zero.',
      invalid_expression: 'Check your calculation expression for missing numbers or operators.',
      rate_over_100: 'Percentage rate cannot exceed 100%.',
    },
  },
  sw: {
    appName: 'DukaCalc',
    tagline: 'Kikokotoo Bora cha Biashara kwa Wenye Duka Kenya',
    offlineReady: 'Inafanya Bila Mtandao · KES',
    offlineBanner: 'Hali ya Nje ya Mtandao — Mahesabu na historia vinafanya kazi',
    installApp: 'Sakinisha App',
    installIos: 'Weka Skrini',
    installIosTitle: 'Weka DukaCalc kwenye iPhone / iPad',
    installIosBody:
      'Bonyeza kitufe cha Share kwenye Safari, shuka chini, kisha chagua Add to Home Screen.',
    close: 'Funga',
    nav: {
      dashboard: 'Nyumbani',
      normal: 'Kikokotoo cha Kawaida',
      vat: 'Kikokotoo cha VAT',
      profit: 'Kikokotoo cha Faida',
      markup: 'Kikokotoo cha Mark-up',
      discount: 'Kikokotoo cha Punguzo',
      mpesa: 'Makadirio ya Ada ya M-Pesa',
      change: 'Kikokotoo cha Chenji',
      fx: 'Kubadilisha USD ↔ KES',
      unit_cost: 'Gharama ya Kitu Kimoja',
      break_even: 'Kikokotoo cha Break-Even',
      guide: 'Mwongozo wa Hesabu za Biashara',
      history: 'Historia ya Mahesabu',
      settings: 'Mipangilio',
    },
    navShort: {
      home: 'Nyumbani',
      calc: 'Kawaida',
      tools: 'Zana',
      history: 'Historia',
      settings: 'Mipangilio',
    },
    common: {
      kes: 'KES',
      calculate: 'Kokotoa',
      saveToHistory: 'Hifadhi Historia',
      updateRevision: 'Hifadhi Marekebisho',
      cancelEdit: 'Ghairi Marekebisho',
      clear: 'Futa',
      reset: 'Weka Upya',
      back: 'Rudi',
      delete: 'Futa',
      edit: 'Hariri',
      open: 'Fungua',
      confirm: 'Thibitisha',
      cancel: 'Ghairi',
      savedToast: 'Imehifadhiwa kwenye historia',
      revisedToast: 'Marekebisho yamehifadhiwa — rekodi ya awali imelindwa',
      revisingBanner: 'Unarekebisha hesabu iliyohifadhiwa',
      originalPreservedNote: 'Rekodi ya awali itahifadhiwa kwenye historia ya marekebisho.',
      revisedBadge: 'Imerekebishwa',
      noHistoryTitle: 'Hakuna mahesabu yaliyohifadhiwa bado',
      noHistoryBody:
        'Kokotoa VAT, faida, ada za M-Pesa, au chenji ya mteja na uhifadhi hapa ili kukagua au kurekebisha.',
      allTools: 'Zana za Biashara',
      recentCalculations: 'Mahesabu ya Hivi Karibuni',
      viewAll: 'Ona yote',
      quickTools: 'Zana za Haraka za Kaunta',
      currentRates: 'Sheria za Biashara Zinazotumika',
    },
    dashboard: {
      greeting: 'Karibu, Mfanyabiashara',
      subtitle: 'Mahesabu ya haraka na sahihi ya KES kwa mauzo ya duka, bei za bidhaa, na M-Pesa.',
      openNormalCalc: 'Fungua Kikokotoo',
      openChangeCalc: 'Chenji ya Mteja',
      vatRateLabel: 'Kiwango cha VAT',
      savedRecordsLabel: 'Rekodi Zilizohifadhiwa',
      defaultMarkupLabel: 'Mark-up Chaguo-msingi',
      toolDescriptions: {
        normal: 'Hesabu za kila siku za kaunta na asilimia (%)',
        vat: 'Ongeza au toa VAT ya Kenya kutoka bei yoyote',
        profit: 'Gharama ya jumla, mapato, faida/hasara na asilimia',
        markup: 'Panga bei ya kuuza kutoka bei ya kununua na mark-up %',
        discount: 'Kokotoa punguzo la bei na bei ya mwisho kwa mteja',
        mpesa: 'Makadirio ya ada za Kutuma, Kutoa kwa Wakala, Till na Pochi',
        change: 'Chenji ya papo hapo, tahadhari ya upungufu na noti',
        fx: 'Kiwango kipya cha Dola (USD) kwenda Shilingi (KES)',
        unit_cost: 'Kokotoa gharama ya kitu kimoja kutoka katoni ya jumla na usafiri',
        break_even: 'Jua idadi ya bidhaa zinazofidia kodi, umeme na mishahara',
      },
    },
    normal: {
      title: 'Kikokotoo cha Kawaida',
      subtitle: 'Kinakokotoa mfululizo, desimali, alama ya +/-, na asilimia (%).',
      expressionHint: 'Ingiza nambari kwa vitufe au kibodi',
      saveEntry: 'Hifadhi Matokeo',
      lastResult: 'Matokeo',
      clearAll: 'AC',
      backspace: 'FUTA',
    },
    vat: {
      title: 'Kikokotoo cha VAT',
      subtitle: 'Ongeza VAT kwenye bei bila kodi au toa VAT kutoka bei iliyo na kodi.',
      modeAdd: 'Ongeza VAT (Bila → Na VAT)',
      modeExtract: 'Toa VAT (Na VAT → Bila)',
      amountExclLabel: 'Bei Bila VAT (KES)',
      amountInclLabel: 'Bei Pamoja na VAT (KES)',
      vatRateLabel: 'Kiwango cha VAT (%)',
      originalPrice: 'Bei ya Awali (Bila VAT)',
      vatAmount: 'Kiasi cha VAT',
      finalPrice: 'Bei ya Mwisho (Na VAT)',
    },
    profit: {
      title: 'Kikokotoo cha Faida',
      subtitle: 'Jua faida au hasara halisi kwa idadi, bei ya kununua, na bei ya kuuza.',
      buyingPrice: 'Bei ya Kununua Kila Kitu (KES)',
      sellingPrice: 'Bei ya Kuuza Kila Kitu (KES)',
      quantity: 'Idadi (Quantity)',
      totalBuyingCost: 'Jumla ya Gharama ya Kununua',
      totalSalesRevenue: 'Jumla ya Mauzo',
      totalProfit: 'Jumla ya Faida',
      totalLoss: 'Jumla ya Hasara',
      breakEven: 'Hakuna Faida wala Hasara',
      profitPerItem: 'Faida kwa Kila Kitu',
      profitMargin: 'Asilimia ya Faida (Margin)',
      markupPercent: 'Mark-up juu ya Gharama',
    },
    markup: {
      title: 'Kikokotoo cha Mark-up',
      subtitle: 'Pata bei inayopendekezwa ya kuuza kutoka bei ya kununua na mark-up %.',
      buyingPrice: 'Bei ya Kununua (KES)',
      desiredMarkup: 'Mark-up Unayotaka (%)',
      recommendedPrice: 'Bei Inayopendekezwa ya Kuuza',
      expectedProfit: 'Faida Inayotarajiwa',
      resultingMargin: 'Asilimia ya Faida (Margin)',
    },
    discount: {
      title: 'Kikokotoo cha Punguzo',
      subtitle: 'Kokotoa punguzo kamili kwa KES na bei ya mwisho baada ya punguzo.',
      originalPrice: 'Bei ya Awali (KES)',
      discountPercent: 'Punguzo (%)',
      discountAmount: 'Kiasi cha Punguzo',
      finalPrice: 'Bei ya Mwisho Baada ya Punguzo',
      youSave: 'Mteja Anaokoa',
    },
    mpesa: {
      title: 'Makadirio ya Ada ya M-Pesa',
      subtitle: 'Makadirio ya ada kwa kutumia jedwali la Safaricom M-Pesa linaloweza kurekebishwa.',
      amountLabel: 'Kiasi cha Muamala (KES)',
      transactionType: 'Aina ya Muamala',
      types: {
        send_money: 'Tuma Pesa (M-Pesa / Mtandao Mwingine)',
        withdraw_agent: 'Toa Pesa kwa Wakala wa M-Pesa',
        buy_goods_till: 'Lipa na M-Pesa Till (Ada ya Mfanyabiashara)',
        pochi_la_biashara: 'Pochi la Biashara (Mteja Akituma)',
        paybill_customer: 'Paybill (Ada kwa Mteja)',
      },
      estimatedFee: 'Makadirio ya Ada ya M-Pesa',
      totalToSend: 'Jumla Inayohitajika (Kiasi + Ada)',
      netReceived: 'Kiasi Halisi Baada ya Ada',
      merchantFeeNote: 'Mteja analipa KES 0 · Mfanyabiashara anakatwa ada hii juu ya KES 500.',
      customerFeeNote: 'Mteja analipa ada hii juu ya kiasi kinachotumwa au kutolewa.',
      matchedBand: 'Kiwango cha Jedwali',
      tariffSource: 'Chanzo cha Ushuru',
      effectiveDate: 'Tarehe ya Kuanza Kutumika',
      viewTariffTable: 'Ona Jedwali la Ada',
      hideTariffTable: 'Ficha Jedwali la Ada',
      bandRange: 'Kiasi (KES)',
      bandFee: 'Ada (KES)',
      paybillBouquetNote:
        'Inaonyesha viwango vya Paybill vinavyolipwa na mteja. Business Bouquet haina ada kwa mteja; Mgao hugawanya ada.',
    },
    change: {
      title: 'Kikokotoo cha Chenji',
      subtitle: 'Hesabu ya haraka ya chenji ya mteja na tahadhari ikiwa pesa haitoshi.',
      totalPurchase: 'Jumla ya Ununuzi (KES)',
      amountReceived: 'Pesa Iliyopokelewa kutoka kwa Mteja (KES)',
      quickCash: 'Noti za Haraka',
      customerChange: 'Chenji ya Kumrudishia Mteja',
      exactPayment: 'Pesa Kamili — Hakuna Chenji',
      insufficientTitle: 'Pesa Haitoshi',
      insufficientBody: 'Mteja bado anadaiwa',
      denominationGuide: 'Mapendekezo ya Noti na Sarafu',
      notesCoinsUnit: '×',
    },
    fx: {
      title: 'Kubadilisha Dola (USD) ↔ Shilingi (KES)',
      subtitle: 'Badilisha Dola za Marekani kwenda Shilingi za Kenya kwa kiwango cha CBK au cha benki yako.',
      usdToKes: 'USD → KES',
      kesToUsd: 'KES → USD',
      amountUsd: 'Kiasi kwa Dola (USD)',
      amountKes: 'Kiasi kwa Shilingi (KES)',
      exchangeRateLabel: 'Kiwango cha Ubadilishaji (1 USD = KES)',
      spreadLabel: 'Ada / Tofauti ya Benki (%)',
      effectiveRateLabel: 'Kiwango Halisi Kinachotumika',
      convertedResult: 'Kiasi Kilichobadilishwa',
      refreshLive: 'Pakua Kiwango cha Sasa',
      refreshing: 'Inapakia...',
      liveUpdatedToast: 'Kiwango cha USD/KES kimesasishwa na kuhifadhiwa',
      liveOfflineError: 'Imeshindwa kufikia mtandao — inatumia kiwango kilichohifadhiwa',
      rateSourceLabel: 'Chanzo cha Kiwango',
      rateDateLabel: 'Tarehe ya Kiwango',
    },
    guide: {
      title: 'Mwongozo wa Hesabu za Biashara & Gharama',
      subtitle: 'Kanuni muhimu na vikokotoo vya gharama ambavyo kila mwenye duka anapaswa kujua ili kulinda faida.',
      unitCostTitle: 'Bei ya Jumla → Gharama ya Kitu Kimoja',
      unitCostDesc: 'Usisahau nauli ya bodaboda, mifuko, au usafiri unapopanga bei ya kuuza rejareja kutoka katoni.',
      bulkCostLabel: 'Bei ya Katoni / Bunda (KES)',
      extraCostsLabel: 'Usafiri, Mifuko & Gharama Nyingine (KES)',
      unitsPerPackLabel: 'Idadi ya Bidhaa Zinazouzika',
      targetMarkupLabel: 'Mark-up Unayolenga (%)',
      totalLandedCost: 'Jumla ya Gharama Yote',
      trueCostPerUnit: 'Gharama Halisi kwa Kila Kitu',
      recommendedUnitPrice: 'Bei Inayopendekezwa ya Kuuza',
      profitPerUnit: 'Faida Halisi kwa Kila Kitu',
      breakEvenTitle: 'Kikokotoo cha Break-Even (Kufidia Gharama)',
      breakEvenDesc: 'Jua idadi ya bidhaa unazopaswa kuuza ili kufidia kodi ya duka, umeme, leseni, na mishahara.',
      fixedCostsLabel: 'Gharama za Kudumu (Kodi, Mshahara, Umeme)',
      sellingPriceLabel: 'Bei ya Kuuza Kila Kitu (KES)',
      variableCostLabel: 'Bei ya Kununua Kila Kitu (KES)',
      contributionPerUnit: 'Faida ya Awali kwa Kitu',
      breakEvenUnits: 'Idadi ya Kufidia Gharama',
      breakEvenRevenue: 'Mauzo ya Kufidia Gharama',
      mustKnowTitle: 'Hesabu 6 Muhimu Kila Mwenye Duka Anapaswa Kujua',
      lessons: [
        {
          title: '1. Tofauti ya Mark-up na Profit Margin (Epuka Hasara ya Punguzo)',
          formula: 'Margin % = (Faida ÷ Bei ya Kuuza) × 100  |  Mark-up % = (Faida ÷ Gharama) × 100',
          explanation:
            'Ukinunua sukari kwa KES 100 na kuweka mark-up ya 25% (kuuza KES 125), margin yako ni 20% tu. Ukitoa punguzo la 25% kwenye KES 125 unauza KES 93.75 — unapata hasara ya KES 6.25.',
        },
        {
          title: '2. Gharama Halisi (Jumuisha Usafiri na Uharibifu)',
          formula: 'Gharama ya Kitu = (Bei ya Jumla + Usafiri + Mifuko) ÷ Idadi Nzima',
          explanation:
            'Bodaboda, ushuru wa soko, mifuko ya kubebea, na bidhaa zilizoharibika hupunguza faida. Gawanya gharama yote kwa bidhaa zinazouzika pekee.',
        },
        {
          title: '3. Kiwango cha Kufidia Gharama (Break-Even)',
          formula: 'Idadi = Gharama za Kudumu ÷ (Bei ya Kuuza − Bei ya Kununua)',
          explanation:
            'Faida ya bidhaa moja si pesa ya matumizi kabla hujafidia kodi ya chumba, stima, leseni ya kaunti, na mshahara.',
        },
        {
          title: '4. Kutoa VAT (Usitoe 16% Moja kwa Moja)',
          formula: 'Bila VAT = Pamoja na VAT ÷ 1.16  |  VAT = Pamoja na VAT − Bila VAT',
          explanation:
            'Kutoa 16% kwenye KES 1,160 kunatoa KES 974.40 (makosa). Bei halisi bila VAT ni KES 1,160 ÷ 1.16 = KES 1,000.00.',
        },
        {
          title: '5. Gharama za M-Pesa na Usafiri wa Mtaji',
          formula: 'Gharama Halisi = Bei ya Muuzaji + Ada ya Kutuma/Kutoa M-Pesa',
          explanation:
            'Unapolipa wasambazaji kwa Send Money au kutoa pesa kwa wakala, jumlisha ada ya M-Pesa au tumia Till (bure hadi KES 500).',
        },
        {
          title: '6. Tahadhari ya Dola (USD) na Kutenganisha Mtaji',
          formula: 'Gharama ya Kuagiza = Bei ya USD × (Kiwango cha CBK + Ada ya Benki)',
          explanation:
            'Bidhaa za kuagiza hufuata kiwango cha kuuza cha benki, si kiwango cha kati. Tenganisha pesa za mauzo ya duka na matumizi binafsi.',
        },
      ],
    },
    history: {
      title: 'Historia ya Mahesabu',
      subtitle: 'Kagua, hariri, na kokotoa upya rekodi zilizohifadhiwa bila kufuta rekodi ya awali.',
      searchPlaceholder: 'Tafuta mahesabu...',
      filterAll: 'Yote',
      clearAll: 'Futa Yote',
      clearAllConfirmTitle: 'Futa historia yote ya mahesabu?',
      clearAllConfirmBody:
        'Kitendo hiki kitafuta kabisa mahesabu yote yaliyohifadhiwa na marekebisho yake kwenye kifaa hiki.',
      deleteConfirmTitle: 'Futa hesabu hii?',
      deleteConfirmBody: 'Rekodi hii na historia yake ya marekebisho zitaondolewa.',
      editAndRecalculate: 'Hariri & Kokotoa Upya',
      exportCsv: 'Pakua CSV',
      revisionHistory: 'Historia ya Marekebisho',
      originalEntry: 'Rekodi ya Awali',
      revisedEntry: 'Imerekebishwa',
      currentValues: 'Matokeo ya Sasa',
      inputsLabel: 'Data Iliyoingizwa',
      outputsLabel: 'Matokeo',
    },
    settings: {
      title: 'Mipangilio & Sheria za Biashara',
      subtitle: 'Badilisha kiwango cha VAT, mark-up, lugha, ukadiriaji, na ada za M-Pesa.',
      businessRulesTitle: 'Sheria za Mahesabu',
      defaultVatLabel: 'Kiwango cha VAT (%)',
      defaultMarkupLabel: 'Mark-up Chaguo-msingi (%)',
      defaultUsdKesLabel: 'Kiwango cha USD → KES Kilichohifadhiwa',
      roundingLabel: 'Sheria ya Ukadiriaji wa Pesa',
      roundingHalfUp: 'Desimali 2 (KES 1,250.50 · Half-Up)',
      roundingWholeKes: 'Shilingi Kamili (KES 1,251 · Half-Up)',
      roundingExplain:
        'Mahesabu yote ya kati yanatumia usahihi wa tarakimu 28 kabla ya kukadiria HALF_UP.',
      languageTitle: 'Lugha & Mwonekano',
      languageLabel: 'Lugha ya Programu',
      appearanceLabel: 'Mwonekano',
      lightMode: 'Mwanga wa Mchana',
      darkMode: 'Hali ya Giza',
      mpesaRulesTitle: 'Jedwali la Ada za M-Pesa',
      mpesaRulesDesc:
        'Rekebisha ada au tarehe za M-Pesa kwa usalama pindi Safaricom inapobadilisha ushuru.',
      editTariffBand: 'Hariri Ada',
      resetTariffs: 'Rejesha Ada Rasmi',
      saveTariffChanges: 'Hifadhi Jedwali la Ada',
      resetAllTitle: 'Rejesha mipangilio yote kuwa ya awali?',
      resetAllBody:
        'Itarejesha VAT 16%, Mark-up 25%, Kiingereza, na ada rasmi za M-Pesa. Historia itabaki.',
      resetAllButton: 'Rejesha Mipangilio ya Awali',
      appInfoTitle: 'Taarifa za Programu & Usahihi',
      appInfoDesc:
        'DukaCalc inafanya kazi bila mtandao kwa kutumia hifadhi ya ndani na hesabu sahihi za desimali.',
      precisionNote:
        'Usahihi wa Desimali: Tarakimu 28 (ROUND_HALF_UP) · Hakuna makosa ya nukta inayoelea.',
    },
    errors: {
      empty: 'Tafadhali weka nambari ili kukokotoa.',
      invalid_number: 'Weka nambari sahihi (tarakimu na nukta pekee).',
      negative_not_allowed: 'Nambari hasi haziruhusiwi hapa.',
      zero_not_allowed: 'Thamani lazima iwe kubwa kuliko sifuri.',
      exceeds_max: 'Kiasi kimezidi kiwango cha juu kinachoruhusiwa.',
      below_min: 'Kiasi kiko chini ya kiwango cha chini kinachoruhusiwa.',
      division_by_zero: 'Haiwezekani kugawanya kwa sifuri.',
      invalid_expression: 'Kagua hesabu yako kwa nambari au alama zilizokosekana.',
      rate_over_100: 'Asilimia haiwezi kuzidi 100%.',
    },
  },
};
