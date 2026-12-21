export type Language = 'en' | 'bn';

export interface Translations {
  appName: string;
  nav: {
    overview: string;
    operations: string;
    finance: string;
    dashboard: string;
    lease: string;
    ponds: string;
    inventory: string;
    feeding: string;
    growth: string;
    water: string;
    health: string;
    mortality: string;
    equipment: string;
    expenses: string;
    investment: string;
    accounts: string;
    sales: string;
    reports: string;
    backupRestore: string;
    exportData: string;
    importData: string;
    backupReportsBtn: string;
  };
  titles: {
    dashboard: string;
    lease: string;
    inventory: string;
    feeding: string;
    growth: string;
    water: string;
    ponds: string;
    health: string;
    mortality: string;
    expenses: string;
    investment: string;
    accounts: string;
    sales: string;
    equipment: string;
    reports: string;
  };
  common: {
    date: string;
    notes: string;
    actions: string;
    edit: string;
    delete: string;
    saveChanges: string;
    cancel: string;
    close: string;
    remove: string;
    details: string;
    downloadPdf: string;
    downloadExcel: string;
    total: string;
    slNo: string;
    confirm: string;
    status: string;
    remarks: string;
    costBdt: string;
    amountBdt: string;
    species: string;
    pondTank: string;
    unassignedPond: string;
    selectPondOpt: string;
    openMenu: string;
    closeMenu: string;
    closeModal: string;
    dismissNotification: string;
  };
  pwa: {
    installApp: string;
    installOnIos: string;
    iosGuideTitle: string;
    iosStep1: string;
    iosStep2: string;
    offlineBanner: string;
  };
  statusLabels: Record<string, string>;
  dashboard: {
    stockPieces: string;
    stockKg: string;
    initialDeadSub: (initial: string, dead: string) => string;
    totalLeaseCost: string;
    totalInvestment: string;
    totalSales: string;
    totalExpenses: string;
    mortalityRecoverySub: (amount: string) => string;
    recentActivity: string;
    recentActivityDesc: string;
    noRecentActivity: string;
    colModule: string;
    colDescription: string;
    chartLiveDead: string;
    chartLiveDeadEmpty: string;
    chartLiveFish: string;
    chartDeadFish: string;
    chartSalesExpenses: string;
    chartSalesExpensesEmpty: string;
    chartInventoryDist: string;
    chartInventoryDistEmpty: string;
    chartInvestmentDist: string;
    chartInvestmentDistEmpty: string;
    chartExpenseCat: string;
    chartExpenseCatEmpty: string;
    chartFinancialOverview: string;
    chartFinancialOverviewEmpty: string;
    legendSales: string;
    legendExpenses: string;
    legendRevenue: string;
    legendProfit: string;
  };
  lease: {
    addTitle: string;
    recordsTitle: string;
    pondName: string;
    pondNamePh: string;
    pondArea: string;
    pondAreaPh: string;
    contractPeriod: string;
    contractPeriodPh: string;
    cost: string;
    costPh: string;
    paymentStatus: string;
    startDate: string;
    endDate: string;
    leasorNames: string;
    addLeasor: string;
    leasorPh: (n: number) => string;
    leaseeNames: string;
    addLeasee: string;
    leaseePh: (n: number) => string;
    notesPh: string;
    submit: string;
    searchPh: string;
    empty: string;
    colPond: string;
    colArea: string;
    colPeriod: string;
    colCost: string;
    colLeasors: string;
    colLeasees: string;
    editTitle: string;
    leasorComma: string;
    leaseeComma: string;
    totalLease: string;
    totalPaid: string;
    totalDue: string;
    paidAmount: string;
    dueAmount: string;
    colPaid: string;
    colDue: string;
    payDueBtn: string;
    payDueTitle: string;
    payDueAmount: string;
    leasorDueTitle: string;
    colPendingCount: string;
    dueHint: (due: string) => string;
  };
  inventory: {
    addTitle: string;
    recordsTitle: string;
    speciesPh: string;
    qtyKg: string;
    qtyKgPh: string;
    qtyPc: string;
    qtyPcPh: string;
    purchasePrice: string;
    purchasePricePh: string;
    vendor: string;
    vendorPh: string;
    notesPh: string;
    submit: string;
    searchPh: string;
    empty: string;
    colPrice: string;
    editTitle: string;
  };
  feeding: {
    addTitle: string;
    recordsTitle: string;
    feedType: string;
    feedTypePh: string;
    amountKg: string;
    timeOfDay: string;
    notesPh: string;
    submit: string;
    searchPh: string;
    empty: string;
    colPond: string;
    colTime: string;
    colCost: string;
    editTitle: string;
    godownTitle: string;
    godownDesc: string;
    thresholdLabel: string;
    totalPurchased: string;
    totalUsed: string;
    remainingStock: string;
    lowStockBanner: (count: number) => string;
    outOfStockText: (name: string) => string;
    lowStockText: (name: string, kg: string) => string;
    stockEmpty: string;
    colPurchased: string;
    colUsed: string;
    colRemaining: string;
    colAvgPrice: string;
    colStatus: string;
    statusOk: string;
    statusLow: string;
    statusOut: string;
    addPurchaseTitle: string;
    purchaseQtyKg: string;
    purchaseCost: string;
    supplier: string;
    supplierPh: string;
    savePurchaseBtn: string;
    purchaseHistoryTitle: string;
    purchaseEmpty: string;
    editPurchaseTitle: string;
    availableHint: (kg: string) => string;
    exceedsStockHint: (kg: string) => string;
    costOptionalHint: string;
  };
  growth: {
    pondFilterLabel: string;
    allPonds: string;
    addTitle: string;
    addDesc: string;
    sampleCount: string;
    avgWeightGrams: string;
    totalFishCountOpt: string;
    totalFishCountHint: string;
    notesPh: string;
    submit: string;
    kpiAvgWeight: string;
    kpiAdg: string;
    kpiBiomass: string;
    kpiFcr: string;
    kpiDaysSub: (days: number) => string;
    kpiFishSource: (count: string, source: string) => string;
    sourceSample: string;
    sourcePond: string;
    sourceInventory: string;
    fcrFeedSub: (feedKg: string, gainKg: string) => string;
    fcrNeedTwoSamples: string;
    fcrExcellent: string;
    fcrGood: string;
    fcrHigh: string;
    harvestCalcTitle: string;
    harvestCalcDesc: string;
    targetWeightGrams: string;
    survivalRate: string;
    expectedHarvestKg: string;
    estDaysToTarget: string;
    targetReached: string;
    needAdgHint: string;
    trendTitle: string;
    trendDesc: string;
    trendEmpty: string;
    historyTitle: string;
    empty: string;
    colSampleQty: string;
    colAvgGrams: string;
    colAvgKg: string;
    colEstBiomass: string;
    editTitle: string;
  };
  water: {
    addTitle: string;
    recordsTitle: string;
    ph: string;
    temp: string;
    oxygen: string;
    ammonia: string;
    tds: string;
    transparency: string;
    alkalinity: string;
    ec: string;
    salinity: string;
    notesPh: string;
    submit: string;
    searchPh: string;
    empty: string;
    editTitle: string;
    safeRangeLabel: (range: string) => string;
    warningTitle: (count: number, date: string) => string;
    allSafeTitle: (date: string) => string;
    statusSafe: string;
    statusWarning: (count: number) => string;
    colStatus: string;
    lowLabel: string;
    highLabel: string;
    safeLimitLabel: string;
    upperLimitLabel: string;
    lowerLimitLabel: string;
    trendTitle: string;
    trendDesc: string;
    trendEmpty: string;
    metricPh: string;
    metricOxygen: string;
    metricAmmonia: string;
    metricTemp: string;
    latestLabel: string;
    noValue: string;
    formWarningHint: (range: string) => string;
  };
  ponds: {
    addTitle: string;
    addDesc: string;
    overviewTitle: string;
    pondName: string;
    size: string;
    depth: string;
    currentSpecies: string;
    fishCount: string;
    notesPh: string;
    submit: string;
    empty: string;
    editTitle: string;
  };
  health: {
    addTitle: string;
    recordsTitle: string;
    type: string;
    affectedCount: string;
    treatment: string;
    symptomsNotes: string;
    notesPh: string;
    submit: string;
    searchPh: string;
    empty: string;
    colAffected: string;
    colCost: string;
    editTitle: string;
  };
  mortality: {
    totalDeadCount: string;
    totalDeadWeight: string;
    mortalityRate: string;
    mortalityRateSub: (initial: string) => string;
    addTitle: string;
    recordsTitle: string;
    dateOfEntry: string;
    deadCount: string;
    deadWeight: string;
    speciesOpt: string;
    costOpt: string;
    costPh: string;
    causeNotes: string;
    notesPh: string;
    submit: string;
    searchPh: string;
    empty: string;
    colDeadCount: string;
    colWeight: string;
    editTitle: string;
  };
  expenses: {
    addTitle: string;
    itemsTitle: string;
    addItem: string;
    category: string;
    categoryPh: string;
    subCategory: string;
    subCategoryPh: string;
    notesPh: string;
    saveAll: string;
    monthlyTitle: string;
    selectMonth: string;
    monthTotal: string;
    colDescription: string;
    colExpenditure: string;
    colCumulative: string;
    monthlyEmpty: (month: string) => string;
    allTitle: string;
    searchPh: string;
    allEmpty: string;
    editTitle: string;
  };
  investment: {
    addTitle: string;
    addInvestorTitle: string;
    investorNamePh: string;
    addInvestorBtn: string;
    investorsAmounts: string;
    noInvestors: string;
    investorAmountLabel: (name: string) => string;
    remarksPh: string;
    submit: string;
    summaryTitle: string;
    totalInvestment: string;
    investorTotalLabel: (name: string) => string;
    ownershipShare: (pct: string) => string;
    statementTitle: string;
    colTotalAmount: string;
    colCumulative: string;
    emptyNoInvestors: string;
    emptyNoEntries: string;
    editTitle: string;
    profitShareTitle: string;
    profitShareDesc: string;
    distributableProfitLabel: string;
    useFarmProfitBtn: string;
    farmProfitHint: (amount: string) => string;
    customProfitHint: string;
    totalDistributable: string;
    totalPaidOut: string;
    remainingBalance: string;
    colInvestor: string;
    colInvested: string;
    colSharePct: string;
    colProfitShare: string;
    colPaidOut: string;
    colRemaining: string;
    payBtn: string;
    recordPayoutTitle: string;
    selectInvestor: string;
    payoutAmount: string;
    paymentMethod: string;
    periodLabel: string;
    periodPh: string;
    payoutNotesPh: string;
    savePayoutBtn: string;
    payoutHistoryTitle: string;
    payoutEmpty: string;
    colPeriod: string;
    colMethod: string;
    editPayoutTitle: string;
    profitShareEmpty: string;
  };
  accounts: {
    cashInHand: string;
    totalCashIn: string;
    totalCashOut: string;
    breakdownTitle: string;
    cashInSources: string;
    cashOutSources: string;
    colSource: string;
    salesRevenue: string;
    investmentReceived: string;
    manualCashIn: string;
    totalCashInRow: string;
    leasePayments: string;
    inventoryPurchase: string;
    feedingCost: string;
    healthCost: string;
    mortalityRecovery: string;
    currentExpenses: string;
    equipmentCost: string;
    manualCashOut: string;
    totalCashOutRow: string;
    addManualTitle: string;
    addManualDesc: string;
    txType: string;
    cashInOpt: string;
    cashOutOpt: string;
    category: string;
    categoryPh: string;
    paymentMethod: string;
    party: string;
    partyPh: string;
    description: string;
    descriptionPh: string;
    submit: string;
    historyTitle: string;
    searchPh: string;
    empty: string;
    colType: string;
    colAmount: string;
    colBalance: string;
    colMethod: string;
    editTitle: string;
    pendingDueSub: (amt: string) => string;
  };
  sales: {
    addTitle: string;
    recordsTitle: string;
    customerName: string;
    customerContact: string;
    quantity: string;
    unit: string;
    unitKg: string;
    unitCount: string;
    pricePerUnit: string;
    totalAmount: string;
    paymentStatus: string;
    notesPh: string;
    submit: string;
    searchPh: string;
    empty: string;
    colTotal: string;
    colPayment: string;
    editTitle: string;
    totalSales: string;
    totalPaid: string;
    totalDue: string;
    paidAmount: string;
    dueAmount: string;
    colPaid: string;
    colDue: string;
    collectBtn: string;
    collectTitle: string;
    collectAmount: string;
    customerDueTitle: string;
    colPendingCount: string;
    dueHint: (due: string) => string;
  };
  equipment: {
    addTitle: string;
    recordsTitle: string;
    name: string;
    type: string;
    action: string;
    location: string;
    notesPh: string;
    submit: string;
    searchPh: string;
    empty: string;
    colEquipment: string;
    colCost: string;
    editTitle: string;
  };
  reminders: {
    bannerTitle: (count: number) => string;
    leaseExpired: (pond: string, date: string, days: number) => string;
    leaseExpiring: (pond: string, date: string, days: number) => string;
    leaseExpiringToday: (pond: string, date: string) => string;
    routineOverdue: (date: string, days: number) => string;
    routineMissing: string;
    waterOverdue: (date: string, days: number) => string;
    feedLow: (name: string, kg: string) => string;
    feedOut: (name: string) => string;
    viewLease: string;
    viewHealth: string;
    viewWater: string;
    viewFeeding: string;
    showAll: (count: number) => string;
    showLess: string;
    dismiss: string;
  };
  reports: {
    exportTitle: string;
    exportDesc: string;
    exportJsonBtn: string;
    printBtn: string;
    offlineNote: string;
    filterTitle: string;
    filterDesc: string;
    fromDate: string;
    toDate: string;
    clearFilter: string;
    presetAll: string;
    presetThisMonth: string;
    presetLast30: string;
    presetThisYear: string;
    presetLastYear: string;
    activeRange: (from: string, to: string, count: number) => string;
    allTimeSummary: (count: number) => string;
    invalidDateRange: string;
    financialSummary: string;
    totalRevenue: string;
    totalExpenses: string;
    netProfit: string;
    totalInvestment: string;
    totalLease: string;
    netCashFlow: string;
    expenseBreakdown: string;
    fishPurchase: string;
    feedCost: string;
    healthTreatment: string;
    mortalityRecovery: string;
    equipment: string;
    currentExpenses: string;
    periodSummaryTitle: string;
    periodSummaryDesc: string;
    monthly: string;
    yearly: string;
    chartPeriodTitle: (granularity: string) => string;
    colPeriod: string;
    colSales: string;
    colExpenses: string;
    colProfit: string;
    colInvestment: string;
    colLease: string;
    colCashFlow: string;
    noPeriodData: string;
    inventorySummary: string;
    inventoryEmpty: string;
    colTotalWeight: string;
    colTotalPieces: string;
    colTotalCost: string;
    pondReportTitle: string;
    pondReportDesc: string;
    pondReportEmpty: string;
    colPond: string;
    colLiveFish: string;
    colInvCost: string;
    colFeedCost: string;
    colHealthCost: string;
    colLeaseCost: string;
    colTotalCostPond: string;
    colNetProfitLoss: string;
    pondChartTitle: string;
    importTitle: string;
    importDesc: string;
    importBtn: string;
  };
  dialogs: {
    deleteTitle: (label: string) => string;
    deleteMsg: (label: string) => string;
    removeInvestorTitle: string;
    removeInvestorMsg: (name: string) => string;
    importTitle: string;
    importMsg: string;
    replaceDataBtn: string;
  };
  toasts: {
    recordDeleted: (label: string) => string;
    investorRemoved: string;
    dataExported: string;
    dataImported: string;
    invalidBackup: string;
    pdfReady: string;
    excelReady: string;
    noDataExport: string;
    leaseAdded: string;
    leaseUpdated: string;
    needLeasor: string;
    needLeasee: string;
    inventoryAdded: string;
    inventoryUpdated: string;
    feedingAdded: string;
    feedingUpdated: string;
    waterAdded: string;
    waterUpdated: string;
    pondAdded: string;
    pondUpdated: string;
    healthAdded: string;
    healthUpdated: string;
    mortalityAdded: string;
    mortalityUpdated: string;
    expensesAdded: (count: number) => string;
    expenseUpdated: string;
    needExpenseItem: string;
    investorAdded: string;
    needInvestorName: string;
    investorExists: string;
    needInvestorFirst: string;
    needInvestmentAmount: string;
    investmentAdded: string;
    investmentUpdated: string;
    cashAdded: string;
    cashUpdated: string;
    saleAdded: string;
    saleUpdated: string;
    equipmentAdded: string;
    equipmentUpdated: string;
    payoutAdded: string;
    payoutUpdated: string;
    feedPurchaseAdded: string;
    feedPurchaseUpdated: string;
    growthAdded: string;
    growthUpdated: string;
    needPayoutInvestor: string;
    needPayoutAmount: string;
    selectBackupFile: string;
    paymentCollected: string;
    leaseDuePaid: string;
    invalidPaymentAmount: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Fish Farm Manager',
    nav: {
      overview: 'Overview',
      operations: 'Operations',
      finance: 'Finance',
      dashboard: 'Dashboard',
      lease: 'Lease',
      ponds: 'Ponds',
      inventory: 'Fish Inventory',
      feeding: 'Feeding',
      growth: 'Growth & FCR',
      water: 'Water Quality',
      health: 'Health',
      mortality: 'Mortality',
      equipment: 'Equipment',
      expenses: 'Current Expense',
      investment: 'Investment',
      accounts: 'Accounts',
      sales: 'Sales',
      reports: 'Reports',
      backupRestore: 'Backup & Restore',
      exportData: 'Export Data',
      importData: 'Import Data',
      backupReportsBtn: 'Backup & Reports',
    },
    titles: {
      dashboard: 'Dashboard',
      lease: 'Lease Management',
      inventory: 'Fish Inventory',
      feeding: 'Feeding Records',
      growth: 'Fish Growth & FCR',
      water: 'Water Quality',
      ponds: 'Pond Management',
      health: 'Health & Disease',
      mortality: 'Fish Mortality Tracking',
      expenses: 'Current Expenses',
      investment: 'Investment Tracking',
      accounts: 'Cash in Hand & Accounts',
      sales: 'Sales & Customers',
      equipment: 'Equipment & Maintenance',
      reports: 'Reports & Analytics',
    },
    common: {
      date: 'Date',
      notes: 'Notes',
      actions: 'Actions',
      edit: 'Edit',
      delete: 'Delete',
      saveChanges: 'Save Changes',
      cancel: 'Cancel',
      close: 'Close',
      remove: 'Remove',
      details: 'Details',
      downloadPdf: 'Download PDF',
      downloadExcel: 'Download Excel',
      total: 'TOTAL',
      slNo: 'Sl No',
      confirm: 'Confirm',
      status: 'Status',
      remarks: 'Remarks',
      costBdt: 'Cost (BDT)',
      amountBdt: 'Amount (BDT)',
      species: 'Species',
      pondTank: 'Pond / Tank',
      unassignedPond: 'Unassigned / General',
      selectPondOpt: 'Select Pond (Optional)',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation',
      closeModal: 'Close modal',
      dismissNotification: 'Dismiss notification',
    },
    pwa: {
      installApp: 'Install App',
      installOnIos: 'Install on iOS',
      iosGuideTitle: 'Install on iPhone / iPad',
      iosStep1: '1. Tap the Share button in the Safari toolbar.',
      iosStep2: '2. Scroll down and tap Add to Home Screen.',
      offlineBanner: 'Offline mode — all saved farm records remain available locally.',
    },
    statusLabels: {
      Paid: 'Paid',
      Pending: 'Pending',
      Partial: 'Partial',
      Active: 'Active',
      Maintenance: 'Maintenance',
      Empty: 'Empty',
      'Routine Check': 'Routine Check',
      Disease: 'Disease',
      Mortality: 'Mortality',
      Treatment: 'Treatment',
      'Cash In': 'Cash In',
      'Cash Out': 'Cash Out',
      Cash: 'Cash',
      'Bank Transfer': 'Bank Transfer',
      'Mobile Banking': 'Mobile Banking',
      Check: 'Check',
      Aerator: 'Aerator',
      Pump: 'Pump',
      Filter: 'Filter',
      Feeder: 'Feeder',
      Net: 'Net',
      Other: 'Other',
      Purchase: 'Purchase',
      Repair: 'Repair',
      Replacement: 'Replacement',
      Lease: 'Lease',
      Inventory: 'Inventory',
      Investment: 'Investment',
      Sale: 'Sale',
      Health: 'Health',
      kg: 'kg',
      count: 'count',
    },
    dashboard: {
      stockPieces: 'Total Stock Fish (Pieces)',
      stockKg: 'Total Stock Fish (kg)',
      initialDeadSub: (initial, dead) => `Initial: ${initial} · Dead: ${dead}`,
      totalLeaseCost: 'Total Lease Cost',
      totalInvestment: 'Total Investment',
      totalSales: 'Total Sales',
      totalExpenses: 'Total Expenses',
      mortalityRecoverySub: (amt) => `Includes -${amt} mortality recovery`,
      recentActivity: 'Recent Activity',
      recentActivityDesc: 'Latest 10 records across leases, inventory, investments, sales, and health',
      noRecentActivity: 'No recent activity yet. Add records in any module to populate this feed.',
      colModule: 'Module',
      colDescription: 'Description',
      chartLiveDead: 'Live vs Dead Fish',
      chartLiveDeadEmpty: 'Add fish inventory or mortality entries to see survival distribution.',
      chartLiveFish: 'Live Fish',
      chartDeadFish: 'Dead Fish',
      chartSalesExpenses: 'Monthly Sales vs Expenses',
      chartSalesExpensesEmpty: 'Record sales or monthly expenses to visualize cash trends.',
      chartInventoryDist: 'Fish Inventory Distribution (kg)',
      chartInventoryDistEmpty: 'Add fish stock with weight in kg to view species breakdown.',
      chartInvestmentDist: 'Investment Distribution',
      chartInvestmentDistEmpty: 'Add investors and investment entries to compare contribution shares.',
      chartExpenseCat: 'Expense Breakdown by Category',
      chartExpenseCatEmpty: 'Add current expense items to inspect spending categories.',
      chartFinancialOverview: 'Financial Overview (Last 6 Months)',
      chartFinancialOverviewEmpty: 'Record sales and expenses to track monthly revenue, cost, and profit.',
      legendSales: 'Sales (BDT)',
      legendExpenses: 'Expenses (BDT)',
      legendRevenue: 'Revenue',
      legendProfit: 'Profit',
    },
    lease: {
      addTitle: 'Add Lease Information',
      recordsTitle: 'Lease Records',
      pondName: 'Leasing Pond Name',
      pondNamePh: 'e.g., Pond A, North Pond',
      pondArea: 'Leasing Pond Area',
      pondAreaPh: 'e.g., 5 Bigha, 2 Acres',
      contractPeriod: 'Lease Contract Period',
      contractPeriodPh: 'e.g., 1 Year, 6 Months',
      cost: 'Leasing Cost (BDT)',
      costPh: 'Total lease amount',
      paymentStatus: 'Payment Status',
      startDate: 'Start Date',
      endDate: 'End Date',
      leasorNames: 'Leasor Names (Property Owners)',
      addLeasor: 'Add Leasor',
      leasorPh: (n) => `Leasor ${n} name`,
      leaseeNames: 'Leasee Names (Tenants / Renters)',
      addLeasee: 'Add Leasee',
      leaseePh: (n) => `Leasee ${n} name`,
      notesPh: 'Additional terms, conditions, or remarks...',
      submit: 'Add Lease Record',
      searchPh: 'Search lease records...',
      empty: 'No lease records found.',
      colPond: 'Pond',
      colArea: 'Area',
      colPeriod: 'Period',
      colCost: 'Cost',
      colLeasors: 'Leasors',
      colLeasees: 'Leasees',
      editTitle: 'Edit Lease Record',
      leasorComma: 'Leasor Names (comma-separated)',
      leaseeComma: 'Leasee Names (comma-separated)',
      totalLease: 'Total Lease Amount',
      totalPaid: 'Total Paid',
      totalDue: 'Total Due (Baki)',
      paidAmount: 'Paid Amount (BDT)',
      dueAmount: 'Due Amount',
      colPaid: 'Paid',
      colDue: 'Due',
      payDueBtn: 'Pay Due',
      payDueTitle: 'Pay Lease Due',
      payDueAmount: 'Payment Amount (BDT)',
      leasorDueTitle: 'Leasor-wise Due (Baki) List',
      colPendingCount: 'Pending Records',
      dueHint: (due) => `Remaining due: ${due}`,
    },
    inventory: {
      addTitle: 'Add New Fish Stock',
      recordsTitle: 'Current Inventory',
      speciesPh: 'e.g., Tilapia, Rui, Catfish',
      qtyKg: 'Quantity (Kg)',
      qtyKgPh: 'Weight in kg',
      qtyPc: 'Quantity (Pc)',
      qtyPcPh: 'Number of pieces',
      purchasePrice: 'Purchase Price Total (BDT)',
      purchasePricePh: 'Total cost in BDT',
      vendor: 'Vendor Name (Optional)',
      vendorPh: 'Supplier or vendor name',
      notesPh: 'Additional information...',
      submit: 'Add to Inventory',
      searchPh: 'Search inventory...',
      empty: 'No inventory records yet.',
      colPrice: 'Price',
      editTitle: 'Edit Inventory',
    },
    feeding: {
      addTitle: 'Record Feeding',
      recordsTitle: 'Feeding History',
      feedType: 'Feed Type',
      feedTypePh: 'e.g., Pellets, Natural',
      amountKg: 'Amount (kg)',
      timeOfDay: 'Time of Day',
      notesPh: 'Fish appetite, behavior, etc.',
      submit: 'Record Feeding',
      searchPh: 'Search feeding records...',
      empty: 'No feeding records yet.',
      colPond: 'Pond',
      colTime: 'Time',
      colCost: 'Cost',
      editTitle: 'Edit Feeding Record',
      godownTitle: 'Feed Stock (Godown) Inventory',
      godownDesc: 'Buying feed increases stock; every daily feeding entry deducts stock automatically.',
      thresholdLabel: 'Low stock alert (kg)',
      totalPurchased: 'Total Purchased',
      totalUsed: 'Total Used',
      remainingStock: 'Remaining Stock',
      lowStockBanner: (count) =>
        count === 1 ? '1 feed type is low or out of stock' : `${count} feed types are low or out of stock`,
      outOfStockText: (name) => `${name} is out of stock.`,
      lowStockText: (name, kg) => `${name} is running low (${kg} kg left).`,
      stockEmpty: 'No feed purchases or feeding records yet.',
      colPurchased: 'Purchased (kg)',
      colUsed: 'Used (kg)',
      colRemaining: 'Remaining (kg)',
      colAvgPrice: 'Avg Price/kg',
      colStatus: 'Status',
      statusOk: 'In Stock',
      statusLow: 'Low Stock',
      statusOut: 'Out of Stock',
      addPurchaseTitle: 'Add Feed Purchase (Stock In)',
      purchaseQtyKg: 'Quantity (kg)',
      purchaseCost: 'Total Cost (BDT)',
      supplier: 'Supplier (Optional)',
      supplierPh: 'Dealer or mill name',
      savePurchaseBtn: 'Add to Feed Stock',
      purchaseHistoryTitle: 'Feed Purchase History',
      purchaseEmpty: 'No feed purchases recorded yet.',
      editPurchaseTitle: 'Edit Feed Purchase',
      availableHint: (kg) => `Available in godown: ${kg} kg`,
      exceedsStockHint: (kg) => `Warning: exceeds current stock (${kg} kg available)`,
      costOptionalHint: 'Optional when already recorded under Feed Purchase',
    },
    growth: {
      pondFilterLabel: 'Filter by Pond',
      allPonds: 'All Ponds',
      addTitle: 'Record Fish Growth Sample',
      addDesc: 'Weigh a sample of fish periodically to calculate growth rate, biomass, and FCR.',
      sampleCount: 'Sampled Fish Count',
      avgWeightGrams: 'Average Weight (g)',
      totalFishCountOpt: 'Total Fish Count (Optional)',
      totalFishCountHint: 'Auto-uses Pond or Inventory count if left blank',
      notesPh: 'Feed response, health condition, weather...',
      submit: 'Save Growth Sample',
      kpiAvgWeight: 'Latest Avg Weight',
      kpiAdg: 'Daily Growth Rate (ADG)',
      kpiBiomass: 'Est. Current Biomass',
      kpiFcr: 'FCR (Feed Conversion)',
      kpiDaysSub: (days) => `Over ${days} day(s)`,
      kpiFishSource: (count, source) => `Based on ${count} fish (${source})`,
      sourceSample: 'sample',
      sourcePond: 'pond',
      sourceInventory: 'inventory',
      fcrFeedSub: (feedKg, gainKg) => `${feedKg} kg feed ÷ ${gainKg} kg gain`,
      fcrNeedTwoSamples: 'Add at least 2 samples to calculate FCR',
      fcrExcellent: 'Excellent',
      fcrGood: 'Good',
      fcrHigh: 'High (check feed)',
      harvestCalcTitle: 'Expected Harvest Calculator',
      harvestCalcDesc: 'Estimate harvest weight and days left using your latest growth rate.',
      targetWeightGrams: 'Target Harvest Weight (g/fish)',
      survivalRate: 'Expected Survival (%)',
      expectedHarvestKg: 'Expected Harvest Weight',
      estDaysToTarget: 'Est. Days to Target',
      targetReached: 'Target reached',
      needAdgHint: 'Add 2+ samples on different dates',
      trendTitle: 'Average Weight Trend (g)',
      trendDesc: 'Tracks fish growth progress over sampling dates.',
      trendEmpty: 'Add growth samples to view the weight growth chart.',
      historyTitle: 'Growth Sampling History',
      empty: 'No growth samples recorded yet.',
      colSampleQty: 'Sample Qty',
      colAvgGrams: 'Avg Weight (g)',
      colAvgKg: 'Avg Weight (kg)',
      colEstBiomass: 'Est. Biomass (kg)',
      editTitle: 'Edit Growth Sample',
    },
    water: {
      addTitle: 'Record Water Quality',
      recordsTitle: 'Water Quality Records',
      ph: 'pH Level',
      temp: 'Temperature (°C)',
      oxygen: 'Dissolved Oxygen (mg/L)',
      ammonia: 'Ammonia (mg/L)',
      tds: 'TDS (mg/L)',
      transparency: 'Transparency (cm)',
      alkalinity: 'Alkalinity (mg/L)',
      ec: 'EC (μS/cm)',
      salinity: 'Salinity (ppt)',
      notesPh: 'Water clarity, smell, any treatments applied...',
      submit: 'Record Water Quality',
      searchPh: 'Search water records...',
      empty: 'No water quality records yet.',
      editTitle: 'Edit Water Quality',
      safeRangeLabel: (range) => `Safe: ${range}`,
      warningTitle: (count, date) =>
        `${count} parameter(s) outside safe range on latest test (${date})`,
      allSafeTitle: (date) => `Latest test (${date}) is within safe limits for checked parameters.`,
      statusSafe: 'Safe',
      statusWarning: (count) => `${count} Alert(s)`,
      colStatus: 'Status',
      lowLabel: 'Low',
      highLabel: 'High',
      safeLimitLabel: 'Safe limit',
      upperLimitLabel: 'Upper safe limit',
      lowerLimitLabel: 'Lower safe limit',
      trendTitle: 'Water Quality Trend Chart',
      trendDesc: 'Track pH, Dissolved Oxygen, Ammonia, and Temperature over time with safe limit lines.',
      trendEmpty: 'Add readings for this parameter to view its trend chart.',
      metricPh: 'pH',
      metricOxygen: 'DO (mg/L)',
      metricAmmonia: 'Ammonia (mg/L)',
      metricTemp: 'Temperature (°C)',
      latestLabel: 'Latest',
      noValue: 'Not recorded',
      formWarningHint: (range) => `Outside safe range (${range})`,
    },
    ponds: {
      addTitle: 'Add / Update Pond',
      addDesc: 'Entering an existing pond name updates its specs automatically.',
      overviewTitle: 'Pond Overview',
      pondName: 'Pond Name / ID',
      size: 'Size (m²)',
      depth: 'Depth (m)',
      currentSpecies: 'Current Species',
      fishCount: 'Fish Count',
      notesPh: 'Equipment, location, any issues...',
      submit: 'Save Pond',
      empty: 'No ponds added yet. Add your first pond above.',
      editTitle: 'Edit Pond',
    },
    health: {
      addTitle: 'Record Health Check / Disease',
      recordsTitle: 'Health Records',
      type: 'Type',
      affectedCount: 'Affected Fish Count',
      treatment: 'Treatment / Action',
      symptomsNotes: 'Symptoms / Notes',
      notesPh: 'Describe symptoms, observations, actions taken...',
      submit: 'Record Health Entry',
      searchPh: 'Search health records...',
      empty: 'No health records yet.',
      colAffected: 'Affected',
      colCost: 'Cost',
      editTitle: 'Edit Health Record',
    },
    mortality: {
      totalDeadCount: 'Total Dead Fish (Count)',
      totalDeadWeight: 'Total Dead Fish (Weight)',
      mortalityRate: 'Mortality Rate',
      mortalityRateSub: (initial) => `Based on ${initial} initial pieces`,
      addTitle: 'Record Fish Mortality',
      recordsTitle: 'Mortality Records',
      dateOfEntry: 'Date of Entry',
      deadCount: 'Number of Dead Fish',
      deadWeight: 'Total Weight of Dead Fish (kg)',
      speciesOpt: 'Species (Optional)',
      costOpt: 'Cost - BDT (Optional)',
      costPh: 'Treatment, disposal, or loss recovery',
      causeNotes: 'Cause / Notes',
      notesPh: 'Cause of death, observations, actions taken...',
      submit: 'Record Mortality',
      searchPh: 'Search mortality records...',
      empty: 'No mortality records yet.',
      colDeadCount: 'Dead Count',
      colWeight: 'Weight (kg)',
      editTitle: 'Edit Mortality Record',
    },
    expenses: {
      addTitle: 'Add Current Expenses',
      itemsTitle: 'Current Expense Items',
      addItem: 'Add Expense Item',
      category: 'Category',
      categoryPh: 'e.g., Lease, Feed, Labour',
      subCategory: 'Sub-Category',
      subCategoryPh: 'Optional sub-category',
      notesPh: 'Additional details...',
      saveAll: 'Save All Expenses',
      monthlyTitle: 'Monthly Current Expense View',
      selectMonth: 'Select Month to View',
      monthTotal: 'Total for Selected Month',
      colDescription: 'Description',
      colExpenditure: 'Expenditure',
      colCumulative: 'Cumulative',
      monthlyEmpty: (m) => `No expenses recorded for ${m}.`,
      allTitle: 'All Current Expenses',
      searchPh: 'Search expenses...',
      allEmpty: 'No expenses recorded yet.',
      editTitle: 'Edit Expense',
    },
    investment: {
      addTitle: 'Add Investment Entry',
      addInvestorTitle: 'Add New Investor',
      investorNamePh: 'Enter investor name',
      addInvestorBtn: 'Add Investor',
      investorsAmounts: 'Investors & Amounts',
      noInvestors: 'Add investors above to start recording investments.',
      investorAmountLabel: (name) => `${name} Amount (BDT)`,
      remarksPh: 'Additional notes...',
      submit: 'Add Investment Entry',
      summaryTitle: 'Investment Summary',
      totalInvestment: 'Total Investment',
      investorTotalLabel: (name) => `${name} Total`,
      ownershipShare: (pct) => `${pct}% ownership share`,
      statementTitle: 'Investment Statement',
      colTotalAmount: 'Total Amount',
      colCumulative: 'Cumulative',
      emptyNoInvestors: 'Please add investors first.',
      emptyNoEntries: 'No investment entries yet.',
      editTitle: 'Edit Investment',
      profitShareTitle: 'Investor Profit Sharing Calculator',
      profitShareDesc:
        'Automatically splits net profit (or loss) by each investor ownership share and tracks payouts.',
      distributableProfitLabel: 'Distributable Profit / Loss (BDT)',
      useFarmProfitBtn: 'Use Farm Net Profit',
      farmProfitHint: (amount) => `Auto-synced from farm Net Profit (${amount})`,
      customProfitHint: 'Using a custom calculation amount (does not alter farm accounts)',
      totalDistributable: 'Distributable Profit',
      totalPaidOut: 'Total Paid Out',
      remainingBalance: 'Remaining Balance',
      colInvestor: 'Investor',
      colInvested: 'Invested',
      colSharePct: 'Share %',
      colProfitShare: 'Profit Share',
      colPaidOut: 'Paid Out',
      colRemaining: 'Remaining',
      payBtn: 'Pay',
      recordPayoutTitle: 'Record Profit Payout',
      selectInvestor: 'Select investor',
      payoutAmount: 'Payout Amount (BDT)',
      paymentMethod: 'Payment Method',
      periodLabel: 'Period / Cycle (Optional)',
      periodPh: 'e.g., 2026-Q4, Harvest 1',
      payoutNotesPh: 'Reference or payment remarks...',
      savePayoutBtn: 'Record Payout',
      payoutHistoryTitle: 'Payout History',
      payoutEmpty: 'No profit payouts recorded yet.',
      colPeriod: 'Period',
      colMethod: 'Method',
      editPayoutTitle: 'Edit Profit Payout',
      profitShareEmpty: 'Add investors and investments to calculate profit shares.',
    },
    accounts: {
      cashInHand: 'Current Cash in Hand',
      totalCashIn: 'Total Cash In',
      totalCashOut: 'Total Cash Out',
      breakdownTitle: 'Cash Flow Breakdown',
      cashInSources: 'Cash In Sources',
      cashOutSources: 'Cash Out Sources',
      colSource: 'Source',
      salesRevenue: 'Sales Revenue',
      investmentReceived: 'Investment Received',
      manualCashIn: 'Manual Cash In',
      totalCashInRow: 'TOTAL CASH IN',
      leasePayments: 'Lease Payments',
      inventoryPurchase: 'Fish Inventory Purchase',
      feedingCost: 'Feeding Cost',
      healthCost: 'Health & Disease Cost',
      mortalityRecovery: 'Mortality Cost (Recovery)',
      currentExpenses: 'Current Expenses',
      equipmentCost: 'Equipment Cost',
      manualCashOut: 'Manual Cash Out',
      totalCashOutRow: 'TOTAL CASH OUT',
      addManualTitle: 'Add Manual Cash Transaction',
      addManualDesc: 'Record cash flows not tracked in other modules (e.g., loans, advances, personal expenses).',
      txType: 'Transaction Type',
      cashInOpt: 'Cash In (Received)',
      cashOutOpt: 'Cash Out (Paid)',
      category: 'Category',
      categoryPh: 'e.g., Sales, Purchase, Salary, Loan',
      paymentMethod: 'Payment Method',
      party: 'Received From / Paid To',
      partyPh: 'Person or entity name',
      description: 'Description',
      descriptionPh: 'Transaction details...',
      submit: 'Add Transaction',
      historyTitle: 'Cash Transaction History',
      searchPh: 'Search transactions...',
      empty: 'No manual cash transactions yet.',
      colType: 'Type',
      colAmount: 'Amount',
      colBalance: 'Balance',
      colMethod: 'Method',
      editTitle: 'Edit Cash Transaction',
      pendingDueSub: (amt) => `Pending Due: ${amt}`,
    },
    sales: {
      addTitle: 'Record Sale',
      recordsTitle: 'Sales Records',
      customerName: 'Customer Name',
      customerContact: 'Customer Contact',
      quantity: 'Quantity',
      unit: 'Unit',
      unitKg: 'Kilograms',
      unitCount: 'Count (pieces)',
      pricePerUnit: 'Price per Unit (BDT)',
      totalAmount: 'Total Amount (BDT)',
      paymentStatus: 'Payment Status',
      notesPh: 'Delivery details, special requests...',
      submit: 'Record Sale',
      searchPh: 'Search sales...',
      empty: 'No sales records yet.',
      colTotal: 'Total',
      colPayment: 'Payment',
      editTitle: 'Edit Sale',
      totalSales: 'Total Sales',
      totalPaid: 'Total Collected',
      totalDue: 'Total Due (Baki)',
      paidAmount: 'Paid Amount (BDT)',
      dueAmount: 'Due Amount',
      colPaid: 'Paid',
      colDue: 'Due',
      collectBtn: 'Collect',
      collectTitle: 'Collect Due Payment',
      collectAmount: 'Collection Amount (BDT)',
      customerDueTitle: 'Customer-wise Due (Baki) List',
      colPendingCount: 'Pending Invoices',
      dueHint: (due) => `Remaining due: ${due}`,
    },
    equipment: {
      addTitle: 'Add Equipment / Maintenance',
      recordsTitle: 'Equipment Records',
      name: 'Equipment Name',
      type: 'Type',
      action: 'Action',
      location: 'Location / Pond',
      notesPh: 'Details, warranty, supplier info...',
      submit: 'Save Equipment Record',
      searchPh: 'Search equipment...',
      empty: 'No equipment records yet.',
      colEquipment: 'Equipment',
      colCost: 'Cost',
      editTitle: 'Edit Equipment Record',
    },
    reminders: {
      bannerTitle: (count) =>
        count === 1 ? '1 Reminder Needs Attention' : `${count} Reminders Need Attention`,
      leaseExpired: (pond, date, days) =>
        `Lease for "${pond}" expired ${days} day(s) ago (${date}).`,
      leaseExpiring: (pond, date, days) =>
        `Lease for "${pond}" expires in ${days} day(s) (${date}).`,
      leaseExpiringToday: (pond, date) => `Lease for "${pond}" expires today (${date}).`,
      routineOverdue: (date, days) =>
        `Last routine health check was ${days} day(s) ago (${date}). Time for a checkup.`,
      routineMissing: 'No routine health check recorded yet. Consider scheduling a checkup.',
      waterOverdue: (date, days) =>
        `Last water quality test was ${days} day(s) ago (${date}). Time to test again.`,
      feedLow: (name, kg) => `Low feed stock: "${name}" has only ${kg} kg left.`,
      feedOut: (name) => `Feed out of stock: "${name}" needs restocking.`,
      viewLease: 'View Leases',
      viewHealth: 'View Health',
      viewWater: 'View Water',
      viewFeeding: 'View Feed Stock',
      showAll: (count) => `Show all (${count})`,
      showLess: 'Show less',
      dismiss: 'Dismiss',
    },
    reports: {
      exportTitle: 'Export & Backup Data',
      exportDesc: 'Download all farm records as a JSON backup or print the current report view.',
      exportJsonBtn: 'Export All Data (JSON)',
      printBtn: 'Print Current View',
      offlineNote:
        'All records are saved automatically in your browser for offline use. Keep periodic JSON backups to transfer data across browsers or devices safely.',
      filterTitle: 'Date Range Filter',
      filterDesc: 'Filter financial summaries, period breakdowns, and inventory by date range.',
      fromDate: 'From Date',
      toDate: 'To Date',
      clearFilter: 'Clear',
      presetAll: 'All Time',
      presetThisMonth: 'This Month',
      presetLast30: 'Last 30 Days',
      presetThisYear: 'This Year',
      presetLastYear: 'Last Year',
      activeRange: (from, to, count) =>
        `Showing ${from || 'start'} to ${to || 'today'} · ${count} record(s)`,
      allTimeSummary: (count) => `Showing all time · ${count} record(s)`,
      invalidDateRange: '"From Date" cannot be after "To Date".',
      financialSummary: 'Financial Summary',
      totalRevenue: 'Total Revenue',
      totalExpenses: 'Total Expenses',
      netProfit: 'Net Profit',
      totalInvestment: 'Total Investment',
      totalLease: 'Lease Cost',
      netCashFlow: 'Net Cash Flow',
      expenseBreakdown: 'Expense Breakdown',
      fishPurchase: 'Fish Purchase',
      feedCost: 'Feed Cost',
      healthTreatment: 'Health / Treatment',
      mortalityRecovery: 'Mortality Cost (Recovery)',
      equipment: 'Equipment',
      currentExpenses: 'Current Expenses',
      periodSummaryTitle: 'Monthly / Yearly Summary',
      periodSummaryDesc: 'Compare revenue, expenses, profit, investments, leases, and net cash flow.',
      monthly: 'Monthly',
      yearly: 'Yearly',
      chartPeriodTitle: (g) => `${g} Revenue, Expenses & Profit`,
      colPeriod: 'Period',
      colSales: 'Sales',
      colExpenses: 'Expenses',
      colProfit: 'Net Profit',
      colInvestment: 'Investment',
      colLease: 'Lease',
      colCashFlow: 'Cash Flow',
      noPeriodData: 'No dated records match the selected date range.',
      inventorySummary: 'Inventory Summary by Species',
      inventoryEmpty: 'No inventory data for the selected period.',
      colTotalWeight: 'Total Weight (Kg)',
      colTotalPieces: 'Total Pieces (Pc)',
      colTotalCost: 'Total Purchase Cost',
      pondReportTitle: 'Pond-wise Tracking & Profit Report',
      pondReportDesc: 'Compare live fish stock, expenses, sales, and net profit/loss for each pond.',
      pondReportEmpty: 'No pond-linked records found for the selected period.',
      colPond: 'Pond',
      colLiveFish: 'Live Fish (pc / kg)',
      colInvCost: 'Stock Cost',
      colFeedCost: 'Feed Cost',
      colHealthCost: 'Health Cost',
      colLeaseCost: 'Lease',
      colTotalCostPond: 'Total Cost',
      colNetProfitLoss: 'Net Profit / Loss',
      pondChartTitle: 'Pond-wise Sales, Expenses & Net Profit',
      importTitle: 'Restore / Import Data',
      importDesc: 'Restore a previously exported Fish Farm Manager JSON backup file.',
      importBtn: 'Import Data',
    },
    dialogs: {
      deleteTitle: (label) => `Delete ${label}`,
      deleteMsg: (label) => `Are you sure you want to delete this ${label}? This action cannot be undone.`,
      removeInvestorTitle: 'Remove Investor',
      removeInvestorMsg: (name) =>
        `Remove "${name}" and delete their amounts from all investment entries?`,
      importTitle: 'Import Backup Data',
      importMsg:
        'This will replace all current records in your browser with the selected backup file. Continue?',
      replaceDataBtn: 'Replace Data',
    },
    toasts: {
      recordDeleted: (label) => `${label.charAt(0).toUpperCase() + label.slice(1)} deleted successfully.`,
      investorRemoved: 'Investor removed successfully.',
      dataExported: 'Data exported successfully. Save this backup file safely.',
      dataImported: 'Data imported successfully. All records are restored.',
      invalidBackup: 'Invalid file. Please select a valid Fish Farm backup JSON file.',
      pdfReady: 'File ready. Open it and print to PDF (Ctrl+P).',
      excelReady: 'Excel file downloaded successfully.',
      noDataExport: 'No records to export.',
      leaseAdded: 'Lease record added successfully.',
      leaseUpdated: 'Lease updated successfully.',
      needLeasor: 'Please add at least one Leasor name.',
      needLeasee: 'Please add at least one Leasee name.',
      inventoryAdded: 'Fish inventory added successfully.',
      inventoryUpdated: 'Inventory updated successfully.',
      feedingAdded: 'Feeding record added successfully.',
      feedingUpdated: 'Feeding updated successfully.',
      waterAdded: 'Water quality record added successfully.',
      waterUpdated: 'Water Quality updated successfully.',
      pondAdded: 'Pond added successfully.',
      pondUpdated: 'Pond updated successfully.',
      healthAdded: 'Health record added successfully.',
      healthUpdated: 'Health updated successfully.',
      mortalityAdded: 'Mortality record added successfully.',
      mortalityUpdated: 'Mortality updated successfully.',
      expensesAdded: (count) => `${count} expense(s) added successfully.`,
      expenseUpdated: 'Expense updated successfully.',
      needExpenseItem: 'Please add at least one expense item with a category and amount.',
      investorAdded: 'Investor added successfully.',
      needInvestorName: 'Please enter an investor name.',
      investorExists: 'Investor already exists.',
      needInvestorFirst: 'Please add at least one investor first.',
      needInvestmentAmount: 'Please enter at least one investment amount.',
      investmentAdded: 'Investment entry added successfully.',
      investmentUpdated: 'Investment updated successfully.',
      cashAdded: 'Cash transaction added successfully.',
      cashUpdated: 'Cash Transaction updated successfully.',
      saleAdded: 'Sale recorded successfully.',
      saleUpdated: 'Sale updated successfully.',
      equipmentAdded: 'Equipment record added successfully.',
      equipmentUpdated: 'Equipment updated successfully.',
      payoutAdded: 'Profit payout recorded successfully.',
      payoutUpdated: 'Profit payout updated successfully.',
      feedPurchaseAdded: 'Feed purchase added to godown stock.',
      feedPurchaseUpdated: 'Feed purchase updated successfully.',
      growthAdded: 'Growth sample recorded successfully.',
      growthUpdated: 'Growth sample updated successfully.',
      needPayoutInvestor: 'Please select an investor.',
      needPayoutAmount: 'Please enter a payout amount greater than 0.',
      selectBackupFile: 'Please select a JSON backup file to import.',
      paymentCollected: 'Due payment collected and Accounts balance updated.',
      leaseDuePaid: 'Lease due paid and Accounts balance updated.',
      invalidPaymentAmount: 'Please enter a valid payment amount within the remaining due.',
    },
  },
  bn: {
    appName: 'ফিশ ফার্ম ম্যানেজার',
    nav: {
      overview: 'সারসংক্ষেপ',
      operations: 'খামার পরিচালনা',
      finance: 'হিসাব ও অর্থ',
      dashboard: 'ড্যাশবোর্ড',
      lease: 'লিজ',
      ponds: 'পুকুর',
      inventory: 'মাছের স্টক',
      feeding: 'খাবার প্রদান',
      growth: 'বৃদ্ধি ও FCR',
      water: 'পানির মান',
      health: 'স্বাস্থ্য',
      mortality: 'মৃত্যুহার',
      equipment: 'যন্ত্রপাতি',
      expenses: 'চলতি খরচ',
      investment: 'বিনিয়োগ',
      accounts: 'অ্যাকাউন্টস',
      sales: 'বিক্রয়',
      reports: 'রিপোর্ট',
      backupRestore: 'ব্যাকআপ ও রিস্টোর',
      exportData: 'ডাটা এক্সপোর্ট',
      importData: 'ডাটা ইমপোর্ট',
      backupReportsBtn: 'ব্যাকআপ ও রিপোর্ট',
    },
    titles: {
      dashboard: 'ড্যাশবোর্ড',
      lease: 'লিজ ব্যবস্থাপনা',
      inventory: 'মাছের স্টক (ইনভেন্টরি)',
      feeding: 'খাবার প্রদানের হিসাব',
      growth: 'মাছের বৃদ্ধি ও FCR হিসাব',
      water: 'পানির মান পরীক্ষা',
      ponds: 'পুকুর ব্যবস্থাপনা',
      health: 'স্বাস্থ্য ও রোগবালাই',
      mortality: 'মাছের মৃত্যুহার হিসাব',
      expenses: 'চলতি খরচ',
      investment: 'বিনিয়োগের হিসাব',
      accounts: 'হাতে নগদ ও অ্যাকাউন্টস',
      sales: 'বিক্রয় ও ক্রেতা',
      equipment: 'যন্ত্রপাতি ও রক্ষণাবেক্ষণ',
      reports: 'রিপোর্ট ও বিশ্লেষণ',
    },
    common: {
      date: 'তারিখ',
      notes: 'নোট',
      actions: 'অ্যাকশন',
      edit: 'এডিট',
      delete: 'মুছুন',
      saveChanges: 'পরিবর্তন সংরক্ষণ',
      cancel: 'বাতিল',
      close: 'বন্ধ করুন',
      remove: 'সরান',
      details: 'বিস্তারিত',
      downloadPdf: 'PDF ডাউনলোড',
      downloadExcel: 'Excel ডাউনলোড',
      total: 'মোট',
      slNo: 'ক্রমিক',
      confirm: 'নিশ্চিত করুন',
      status: 'অবস্থা',
      remarks: 'মন্তব্য',
      costBdt: 'খরচ (টাকা)',
      amountBdt: 'পরিমাণ (টাকা)',
      species: 'মাছের প্রজাতি',
      pondTank: 'পুকুর / ট্যাংক',
      unassignedPond: 'নির্দিষ্ট নয় / সাধারণ',
      selectPondOpt: 'পুকুর নির্বাচন করুন (ঐচ্ছিক)',
      openMenu: 'মেনু খুলুন',
      closeMenu: 'মেনু বন্ধ করুন',
      closeModal: 'বন্ধ করুন',
      dismissNotification: 'বিজ্ঞপ্তি বন্ধ করুন',
    },
    pwa: {
      installApp: 'অ্যাপ ইনস্টল',
      installOnIos: 'iOS-এ ইনস্টল',
      iosGuideTitle: 'iPhone / iPad-এ ইনস্টল করুন',
      iosStep1: '১. Safari টুলবারের Share বাটনে ট্যাপ করুন।',
      iosStep2: '২. নিচে স্ক্রোল করে Add to Home Screen ট্যাপ করুন।',
      offlineBanner: 'অফলাইন মোড — সংরক্ষিত সব খামারের তথ্য নিরাপদে ব্যবহারযোগ্য।',
    },
    statusLabels: {
      Paid: 'পরিশোধিত',
      Pending: 'বাকি',
      Partial: 'আংশিক',
      Active: 'সক্রিয়',
      Maintenance: 'রক্ষণাবেক্ষণ',
      Empty: 'খালি',
      'Routine Check': 'নিয়মিত পরীক্ষা',
      Disease: 'রোগবালাই',
      Mortality: 'মৃত্যু',
      Treatment: 'চিকিৎসা',
      'Cash In': 'ক্যাশ ইন',
      'Cash Out': 'ক্যাশ আউট',
      Cash: 'নগদ',
      'Bank Transfer': 'ব্যাংক ট্রান্সফার',
      'Mobile Banking': 'মোবাইল ব্যাংকিং',
      Check: 'চেক',
      Aerator: 'এয়ারেটর',
      Pump: 'পাম্প',
      Filter: 'ফিল্টার',
      Feeder: 'ফিডার',
      Net: 'জাল',
      Other: 'অন্যান্য',
      Purchase: 'ক্রয়',
      Repair: 'মেরামত',
      Replacement: 'প্রতিস্থাপন',
      Lease: 'লিজ',
      Inventory: 'স্টক',
      Investment: 'বিনিয়োগ',
      Sale: 'বিক্রয়',
      Health: 'স্বাস্থ্য',
      kg: 'কেজি',
      count: 'পিস',
    },
    dashboard: {
      stockPieces: 'মোট জীবিত মাছ (পিস)',
      stockKg: 'মোট জীবিত মাছ (কেজি)',
      initialDeadSub: (initial, dead) => `মোট মজুত: ${initial} · মৃত: ${dead}`,
      totalLeaseCost: 'মোট লিজ খরচ',
      totalInvestment: 'মোট বিনিয়োগ',
      totalSales: 'মোট বিক্রয়',
      totalExpenses: 'মোট খরচ',
      mortalityRecoverySub: (amt) => `-${amt} মৃত্যুহার রিকভারি বাদে`,
      recentActivity: 'সাম্প্রতিক কার্যক্রম',
      recentActivityDesc: 'লিজ, স্টক, বিনিয়োগ, বিক্রয় ও স্বাস্থ্যের সর্বশেষ ১০টি এন্ট্রি',
      noRecentActivity: 'এখনো কোনো কার্যক্রম নেই। যেকোনো মডিউলে তথ্য যোগ করলে এখানে দেখাবে।',
      colModule: 'মডিউল',
      colDescription: 'বিবরণ',
      chartLiveDead: 'জীবিত বনাম মৃত মাছ',
      chartLiveDeadEmpty: 'মাছের স্টক বা মৃত্যুহারের তথ্য যোগ করলে চার্ট দেখাবে।',
      chartLiveFish: 'জীবিত মাছ',
      chartDeadFish: 'মৃত মাছ',
      chartSalesExpenses: 'মাসিক বিক্রয় বনাম খরচ',
      chartSalesExpensesEmpty: 'বিক্রয় বা মাসিক খরচ যোগ করলে ট্রেন্ড দেখাবে।',
      chartInventoryDist: 'প্রজাতি অনুযায়ী মাছের স্টক (কেজি)',
      chartInventoryDistEmpty: 'কেজি অনুযায়ী মাছের স্টক যোগ করলে চার্ট দেখাবে।',
      chartInvestmentDist: 'বিনিয়োগের বণ্টন',
      chartInvestmentDistEmpty: 'বিনিয়োগকারী ও বিনিয়োগের তথ্য যোগ করলে চার্ট দেখাবে।',
      chartExpenseCat: 'খাত অনুযায়ী খরচের বিবরণ',
      chartExpenseCatEmpty: 'চলতি খরচ যোগ করলে খাতওয়ারি চার্ট দেখাবে।',
      chartFinancialOverview: 'আর্থিক সারসংক্ষেপ (শেষ ৬ মাস)',
      chartFinancialOverviewEmpty: 'বিক্রয় ও খরচ যোগ করলে মাসিক আয়, ব্যয় ও লাভ দেখাবে।',
      legendSales: 'বিক্রয় (টাকা)',
      legendExpenses: 'খরচ (টাকা)',
      legendRevenue: 'আয়',
      legendProfit: 'লাভ',
    },
    lease: {
      addTitle: 'লিজের তথ্য যোগ করুন',
      recordsTitle: 'লিজের তালিকা',
      pondName: 'লিজ নেওয়া পুকুরের নাম',
      pondNamePh: 'যেমন: পুকুর ক, উত্তর পুকুর',
      pondArea: 'পুকুরের আয়তন',
      pondAreaPh: 'যেমন: ৫ বিঘা, ২ একর',
      contractPeriod: 'লিজের মেয়াদ',
      contractPeriodPh: 'যেমন: ১ বছর, ৬ মাস',
      cost: 'লিজের খরচ (টাকা)',
      costPh: 'মোট লিজের টাকা',
      paymentStatus: 'পেমেন্ট অবস্থা',
      startDate: 'শুরুর তারিখ',
      endDate: 'শেষের তারিখ',
      leasorNames: 'জমির মালিকের নাম (লিজদাতা)',
      addLeasor: 'লিজদাতা যোগ করুন',
      leasorPh: (n) => `লিজদাতা ${n}-এর নাম`,
      leaseeNames: 'লিজগ্রহীতার নাম',
      addLeasee: 'লিজগ্রহীতা যোগ করুন',
      leaseePh: (n) => `লিজগ্রহীতা ${n}-এর নাম`,
      notesPh: 'অতিরিক্ত শর্তাবলী বা মন্তব্য...',
      submit: 'লিজ রেকর্ড যোগ করুন',
      searchPh: 'লিজের তথ্য খুঁজুন...',
      empty: 'কোনো লিজ রেকর্ড পাওয়া যায়নি।',
      colPond: 'পুকুর',
      colArea: 'আয়তন',
      colPeriod: 'মেয়াদ',
      colCost: 'খরচ',
      colLeasors: 'লিজদাতা',
      colLeasees: 'লিজগ্রহীতা',
      editTitle: 'লিজ রেকর্ড এডিট করুন',
      leasorComma: 'লিজদাতার নাম (কমা দিয়ে আলাদা করুন)',
      leaseeComma: 'লিজগ্রহীতার নাম (কমা দিয়ে আলাদা করুন)',
      totalLease: 'মোট লিজের টাকা',
      totalPaid: 'মোট পরিশোধিত',
      totalDue: 'মোট বাকি (বকেয়া)',
      paidAmount: 'পরিশোধিত টাকা',
      dueAmount: 'বাকি টাকা',
      colPaid: 'পরিশোধিত',
      colDue: 'বাকি',
      payDueBtn: 'বাকি দিন',
      payDueTitle: 'লিজের বাকি পরিশোধ করুন',
      payDueAmount: 'পরিশোধের পরিমাণ (টাকা)',
      leasorDueTitle: 'লিজদাতা অনুযায়ী বাকি তালিকা',
      colPendingCount: 'বাকি রেকর্ড',
      dueHint: (due) => `বাকি রয়েছে: ${due}`,
    },
    inventory: {
      addTitle: 'নতুন মাছের স্টক যোগ করুন',
      recordsTitle: 'বর্তমান স্টক তালিকা',
      speciesPh: 'যেমন: তেলাপিয়া, রুই, পাঙ্গাস',
      qtyKg: 'পরিমাণ (কেজি)',
      qtyKgPh: 'ওজন কেজিতে',
      qtyPc: 'পরিমাণ (পিস)',
      qtyPcPh: 'মাছের সংখ্যা',
      purchasePrice: 'মোট ক্রয়মূল্য (টাকা)',
      purchasePricePh: 'মোট খরচ টাকায়',
      vendor: 'বিক্রেতা / সরবরাহকারীর নাম (ঐচ্ছিক)',
      vendorPh: 'সরবরাহকারীর নাম',
      notesPh: 'অতিরিক্ত তথ্য...',
      submit: 'স্টকে যোগ করুন',
      searchPh: 'স্টক খুঁজুন...',
      empty: 'এখনো কোনো স্টক রেকর্ড নেই।',
      colPrice: 'মূল্য',
      editTitle: 'স্টক এডিট করুন',
    },
    feeding: {
      addTitle: 'খাবার প্রদান রেকর্ড করুন',
      recordsTitle: 'খাবার প্রদানের ইতিহাস',
      feedType: 'খাবারের ধরন',
      feedTypePh: 'যেমন: ফিড, ভুষি, প্রাকৃতিক',
      amountKg: 'পরিমাণ (কেজি)',
      timeOfDay: 'সময়',
      notesPh: 'মাছের খাওয়ার আগ্রহ, আচরণ ইত্যাদি...',
      submit: 'খাবার রেকর্ড করুন',
      searchPh: 'খাবার রেকর্ড খুঁজুন...',
      empty: 'এখনো কোনো খাবার রেকর্ড নেই।',
      colPond: 'পুকুর',
      colTime: 'সময়',
      colCost: 'খরচ',
      editTitle: 'খাবার রেকর্ড এডিট করুন',
      godownTitle: 'খাবারের গোডাউন (ফিড স্টক)',
      godownDesc: 'খাবার কিনলে স্টক বাড়বে এবং প্রতিদিন খাবার দিলে স্বয়ংক্রিয়ভাবে স্টক কমবে।',
      thresholdLabel: 'লো-স্টক সতর্কতা সীমা (কেজি)',
      totalPurchased: 'মোট ক্রয়কৃত খাবার',
      totalUsed: 'মোট ব্যবহৃত খাবার',
      remainingStock: 'বর্তমান মজুত (গোডাউন)',
      lowStockBanner: (count) => `${count}টি খাবারের স্টক কম বা শেষ হয়ে গেছে`,
      outOfStockText: (name) => `${name} শেষ হয়ে গেছে।`,
      lowStockText: (name, kg) => `${name} কম আছে (মাত্র ${kg} কেজি বাকি)।`,
      stockEmpty: 'এখনো কোনো খাবার ক্রয় বা ব্যবহারের রেকর্ড নেই।',
      colPurchased: 'ক্রয় (কেজি)',
      colUsed: 'ব্যবহৃত (কেজি)',
      colRemaining: 'মজুত (কেজি)',
      colAvgPrice: 'গড় দাম/কেজি',
      colStatus: 'অবস্থা',
      statusOk: 'পর্যাপ্ত',
      statusLow: 'স্টক কম',
      statusOut: 'স্টক শেষ',
      addPurchaseTitle: 'নতুন খাবার ক্রয় (স্টক ইন)',
      purchaseQtyKg: 'পরিমাণ (কেজি)',
      purchaseCost: 'মোট দাম (টাকা)',
      supplier: 'সরবরাহকারী / ডিলার (ঐচ্ছিক)',
      supplierPh: 'ডিলার বা মিলের নাম',
      savePurchaseBtn: 'গোডাউনে যোগ করুন',
      purchaseHistoryTitle: 'খাবার ক্রয়ের ইতিহাস',
      purchaseEmpty: 'এখনো কোনো খাবার ক্রয় রেকর্ড নেই।',
      editPurchaseTitle: 'খাবার ক্রয় এডিট করুন',
      availableHint: (kg) => `গোডাউনে মজুত আছে: ${kg} কেজি`,
      exceedsStockHint: (kg) => `সতর্কতা: মজুতের চেয়ে বেশি পরিমাণ (${kg} কেজি আছে)`,
      costOptionalHint: 'ক্রয়ের সময় দাম লিখে থাকলে এখানে না দিলেও হবে',
    },
    growth: {
      pondFilterLabel: 'পুকুর অনুযায়ী দেখুন',
      allPonds: 'সব পুকুর',
      addTitle: 'মাছের ওজন স্যাম্পলিং রেকর্ড করুন',
      addDesc: 'মাঝে মাঝে মাছের গড় ওজন লিখলে বৃদ্ধির হার, মোট ওজন ও FCR স্বয়ংক্রিয়ভাবে বের হবে।',
      sampleCount: 'পরীক্ষিত মাছের সংখ্যা',
      avgWeightGrams: 'গড় ওজন (গ্রাম)',
      totalFishCountOpt: 'মোট মাছের সংখ্যা (ঐচ্ছিক)',
      totalFishCountHint: 'ফাঁকা রাখলে পুকুর বা স্টকের সংখ্যা ব্যবহার হবে',
      notesPh: 'মাছের খাওয়ার আগ্রহ, স্বাস্থ্য ও পর্যবেক্ষণ...',
      submit: 'স্যাম্পলিং সেভ করুন',
      kpiAvgWeight: 'সর্বশেষ গড় ওজন',
      kpiAdg: 'দৈনিক বৃদ্ধির হার (ADG)',
      kpiBiomass: 'আনুমানিক বর্তমান ওজন',
      kpiFcr: 'FCR (খাবার রূপান্তর অনুপাত)',
      kpiDaysSub: (days) => `মোট ${days} দিনে`,
      kpiFishSource: (count, source) => `${count}টি মাছের হিসাবে (${source})`,
      sourceSample: 'স্যাম্পল',
      sourcePond: 'পুকুর',
      sourceInventory: 'স্টক',
      fcrFeedSub: (feedKg, gainKg) => `${feedKg} কেজি খাবার ÷ ${gainKg} কেজি বৃদ্ধি`,
      fcrNeedTwoSamples: 'FCR পেতে অন্তত ২টি স্যাম্পলিং দিন',
      fcrExcellent: 'চমৎকার',
      fcrGood: 'ভালো',
      fcrHigh: 'বেশি (খাবার যাচাই করুন)',
      harvestCalcTitle: 'সম্ভাব্য হারভেস্ট ক্যালকুলেটর',
      harvestCalcDesc: 'বর্তমান বৃদ্ধির হার অনুযায়ী বিক্রয়যোগ্য মোট ওজন ও আনুমানিক সময় জানুন।',
      targetWeightGrams: 'লক্ষ্যমাত্রা ওজন (গ্রাম/মাছ)',
      survivalRate: 'সম্ভাব্য বেঁচে থাকার হার (%)',
      expectedHarvestKg: 'সম্ভাব্য মোট হারভেস্ট ওজন',
      estDaysToTarget: 'লক্ষ্যে পৌঁছাতে বাকি দিন',
      targetReached: 'লক্ষ্য অর্জিত হয়েছে',
      needAdgHint: 'ভিন্ন তারিখে ২+ স্যাম্পল দিন',
      trendTitle: 'মাছের গড় ওজন বৃদ্ধির চার্ট (গ্রাম)',
      trendDesc: 'তারিখ অনুযায়ী মাছের ওজন বৃদ্ধির গতিবিধি দেখুন।',
      trendEmpty: 'গ্রোথ চার্ট দেখতে স্যাম্পলিং রেকর্ড যোগ করুন।',
      historyTitle: 'গ্রোথ স্যাম্পলিং তালিকা',
      empty: 'এখনো কোনো গ্রোথ স্যাম্পলিং রেকর্ড নেই।',
      colSampleQty: 'স্যাম্পল সংখ্যা',
      colAvgGrams: 'গড় ওজন (গ্রাম)',
      colAvgKg: 'গড় ওজন (কেজি)',
      colEstBiomass: 'আনুমানিক ওজন (কেজি)',
      editTitle: 'স্যাম্পলিং এডিট করুন',
    },
    water: {
      addTitle: 'পানির মান রেকর্ড করুন',
      recordsTitle: 'পানির মানের তালিকা',
      ph: 'pH মাত্রা',
      temp: 'তাপমাত্রা (°C)',
      oxygen: 'দ্রবীভূত অক্সিজেন (mg/L)',
      ammonia: 'অ্যামোনিয়া (mg/L)',
      tds: 'TDS (mg/L)',
      transparency: 'স্বচ্ছতা (cm)',
      alkalinity: 'ক্ষারত্ব (mg/L)',
      ec: 'EC (μS/cm)',
      salinity: 'লবণাক্ততা (ppt)',
      notesPh: 'পানির রঙ, গন্ধ বা প্রয়োগকৃত ওষুধ...',
      submit: 'পানির মান রেকর্ড করুন',
      searchPh: 'পানির মান রেকর্ড খুঁজুন...',
      empty: 'এখনো কোনো পানির মান রেকর্ড নেই।',
      editTitle: 'পানির মান এডিট করুন',
      safeRangeLabel: (range) => `নিরাপদ সীমা: ${range}`,
      warningTitle: (count, date) =>
        `সর্বশেষ পরীক্ষায় (${date}) ${count}টি মান নিরাপদ সীমার বাইরে`,
      allSafeTitle: (date) => `সর্বশেষ পরীক্ষা (${date}) নিরাপদ সীমার মধ্যে রয়েছে।`,
      statusSafe: 'নিরাপদ',
      statusWarning: (count) => `${count}টি সতর্কতা`,
      colStatus: 'অবস্থা',
      lowLabel: 'কম',
      highLabel: 'বেশি',
      safeLimitLabel: 'নিরাপদ সীমা',
      upperLimitLabel: 'সর্বোচ্চ নিরাপদ সীমা',
      lowerLimitLabel: 'সর্বনিম্ন নিরাপদ সীমা',
      trendTitle: 'পানির মানের ট্রেন্ড চার্ট',
      trendDesc: 'সময় অনুযায়ী pH, DO, অ্যামোনিয়া ও তাপমাত্রার পরিবর্তন নিরাপদ সীমাসহ দেখুন।',
      trendEmpty: 'এই মানের ট্রেন্ড চার্ট দেখতে অন্তত একটি রেকর্ড যোগ করুন।',
      metricPh: 'pH',
      metricOxygen: 'DO (mg/L)',
      metricAmmonia: 'অ্যামোনিয়া (mg/L)',
      metricTemp: 'তাপমাত্রা (°C)',
      latestLabel: 'সর্বশেষ',
      noValue: 'রেকর্ড নেই',
      formWarningHint: (range) => `নিরাপদ সীমার বাইরে (${range})`,
    },
    ponds: {
      addTitle: 'পুকুর যোগ / আপডেট করুন',
      addDesc: 'একই নামের পুকুর দিলে স্বয়ংক্রিয়ভাবে তথ্য আপডেট হবে।',
      overviewTitle: 'পুকুরের সারসংক্ষেপ',
      pondName: 'পুকুরের নাম / আইডি',
      size: 'আয়তন (m²)',
      depth: 'গভীরতা (m)',
      currentSpecies: 'বর্তমান মাছের প্রজাতি',
      fishCount: 'মাছের সংখ্যা',
      notesPh: 'যন্ত্রপাতি, অবস্থান বা কোনো সমস্যা...',
      submit: 'পুকুর সংরক্ষণ করুন',
      empty: 'এখনো কোনো পুকুর যোগ করা হয়নি।',
      editTitle: 'পুকুর এডিট করুন',
    },
    health: {
      addTitle: 'স্বাস্থ্য পরীক্ষা / রোগ রেকর্ড করুন',
      recordsTitle: 'স্বাস্থ্য রেকর্ডের তালিকা',
      type: 'ধরন',
      affectedCount: 'আক্রান্ত মাছের সংখ্যা',
      treatment: 'চিকিৎসা / পদক্ষেপ',
      symptomsNotes: 'লক্ষণ ও মন্তব্য',
      notesPh: 'লক্ষণ, পর্যবেক্ষণ ও গৃহীত পদক্ষেপ লিখুন...',
      submit: 'স্বাস্থ্য তথ্য যোগ করুন',
      searchPh: 'স্বাস্থ্য রেকর্ড খুঁজুন...',
      empty: 'এখনো কোনো স্বাস্থ্য রেকর্ড নেই।',
      colAffected: 'আক্রান্ত',
      colCost: 'খরচ',
      editTitle: 'স্বাস্থ্য রেকর্ড এডিট করুন',
    },
    mortality: {
      totalDeadCount: 'মোট মৃত মাছ (সংখ্যা)',
      totalDeadWeight: 'মোট মৃত মাছ (ওজন)',
      mortalityRate: 'মৃত্যুহার',
      mortalityRateSub: (initial) => `মোট ${initial}টি মাছের ভিত্তিতে`,
      addTitle: 'মাছের মৃত্যু রেকর্ড করুন',
      recordsTitle: 'মৃত্যুহারের তালিকা',
      dateOfEntry: 'এন্ট্রির তারিখ',
      deadCount: 'মৃত মাছের সংখ্যা',
      deadWeight: 'মৃত মাছের মোট ওজন (কেজি)',
      speciesOpt: 'মাছের প্রজাতি (ঐচ্ছিক)',
      costOpt: 'খরচ / ক্ষতি রিকভারি (টাকা, ঐচ্ছিক)',
      costPh: 'চিকিৎসা, অপসারণ বা রিকভারি মূল্য',
      causeNotes: 'কারণ ও মন্তব্য',
      notesPh: 'মৃত্যুর কারণ, পর্যবেক্ষণ বা পদক্ষেপ...',
      submit: 'মৃত্যু রেকর্ড করুন',
      searchPh: 'মৃত্যুহার রেকর্ড খুঁজুন...',
      empty: 'এখনো কোনো মৃত্যুহার রেকর্ড নেই।',
      colDeadCount: 'মৃত সংখ্যা',
      colWeight: 'ওজন (কেজি)',
      editTitle: 'মৃত্যুহার রেকর্ড এডিট করুন',
    },
    expenses: {
      addTitle: 'চলতি খরচ যোগ করুন',
      itemsTitle: 'খরচের খাতসমূহ',
      addItem: 'নতুন খাত যোগ করুন',
      category: 'খাত',
      categoryPh: 'যেমন: লিজ, খাবার, মজুরি',
      subCategory: 'উপ-খাত',
      subCategoryPh: 'ঐচ্ছিক উপ-খাত',
      notesPh: 'অতিরিক্ত বিবরণ...',
      saveAll: 'সব খরচ সংরক্ষণ করুন',
      monthlyTitle: 'মাসিক চলতি খরচের হিসাব',
      selectMonth: 'মাস নির্বাচন করুন',
      monthTotal: 'নির্বাচিত মাসের মোট খরচ',
      colDescription: 'বিবরণ',
      colExpenditure: 'খরচ',
      colCumulative: 'ক্রমযোজিত মোট',
      monthlyEmpty: (m) => `${m} মাসে কোনো খরচ রেকর্ড নেই।`,
      allTitle: 'সকল চলতি খরচ',
      searchPh: 'খরচ খুঁজুন...',
      allEmpty: 'এখনো কোনো খরচ রেকর্ড নেই।',
      editTitle: 'খরচ এডিট করুন',
    },
    investment: {
      addTitle: 'বিনিয়োগ এন্ট্রি যোগ করুন',
      addInvestorTitle: 'নতুন বিনিয়োগকারী যোগ করুন',
      investorNamePh: 'বিনিয়োগকারীর নাম লিখুন',
      addInvestorBtn: 'বিনিয়োগকারী যোগ',
      investorsAmounts: 'বিনিয়োগকারী ও টাকার পরিমাণ',
      noInvestors: 'বিনিয়োগ যোগ করতে প্রথমে উপরে বিনিয়োগকারীর নাম যোগ করুন।',
      investorAmountLabel: (name) => `${name}-এর পরিমাণ (টাকা)`,
      remarksPh: 'অতিরিক্ত মন্তব্য...',
      submit: 'বিনিয়োগ যোগ করুন',
      summaryTitle: 'বিনিয়োগ সারসংক্ষেপ',
      totalInvestment: 'মোট বিনিয়োগ',
      investorTotalLabel: (name) => `${name}-এর মোট`,
      ownershipShare: (pct) => `${pct}% অংশীদারিত্ব`,
      statementTitle: 'বিনিয়োগ বিবরণী',
      colTotalAmount: 'মোট পরিমাণ',
      colCumulative: 'ক্রমযোজিত',
      emptyNoInvestors: 'প্রথমে বিনিয়োগকারী যোগ করুন।',
      emptyNoEntries: 'এখনো কোনো বিনিয়োগ এন্ট্রি নেই।',
      editTitle: 'বিনিয়োগ এডিট করুন',
      profitShareTitle: 'বিনিয়োগকারী লাভ বণ্টন ক্যালকুলেটর',
      profitShareDesc:
        'নিট লাভ (বা ক্ষতি) থেকে প্রত্যেকের মালিকানার শতাংশ অনুযায়ী লাভ স্বয়ংক্রিয়ভাবে হিসাব করুন ও পেমেন্ট রেকর্ড রাখুন।',
      distributableProfitLabel: 'বণ্টনযোগ্য লাভ / ক্ষতি (টাকা)',
      useFarmProfitBtn: 'খামারের নিট লাভ ব্যবহার করুন',
      farmProfitHint: (amount) => `খামারের নিট লাভ (${amount}) থেকে স্বয়ংক্রিয়ভাবে নেওয়া হয়েছে`,
      customProfitHint: 'কাস্টম হিসাব চলছে (মূল খামার হিসাবে কোনো পরিবর্তন হবে না)',
      totalDistributable: 'বণ্টনযোগ্য লাভ',
      totalPaidOut: 'মোট পরিশোধিত',
      remainingBalance: 'বাকি বকেয়া',
      colInvestor: 'বিনিয়োগকারী',
      colInvested: 'মোট বিনিয়োগ',
      colSharePct: 'অংশ %',
      colProfitShare: 'লাভের অংশ',
      colPaidOut: 'পরিশোধিত',
      colRemaining: 'বাকি',
      payBtn: 'পরিশোধ',
      recordPayoutTitle: 'লাভের পেমেন্ট রেকর্ড করুন',
      selectInvestor: 'বিনিয়োগকারী নির্বাচন করুন',
      payoutAmount: 'পেমেন্ট পরিমাণ (টাকা)',
      paymentMethod: 'পেমেন্ট মাধ্যম',
      periodLabel: 'সময়কাল / সিজন (ঐচ্ছিক)',
      periodPh: 'যেমন: ২০২৬-শেষ, হার্ভেস্ট ১',
      payoutNotesPh: 'রেফারেন্স বা মন্তব্য...',
      savePayoutBtn: 'পেমেন্ট রেকর্ড করুন',
      payoutHistoryTitle: 'পেমেন্ট ইতিহাস',
      payoutEmpty: 'এখনো কোনো লাভের পেমেন্ট রেকর্ড নেই।',
      colPeriod: 'সময়কাল',
      colMethod: 'মাধ্যম',
      editPayoutTitle: 'লাভের পেমেন্ট এডিট করুন',
      profitShareEmpty: 'লাভ বণ্টন হিসাব করতে প্রথমে বিনিয়োগকারী ও বিনিয়োগ যোগ করুন।',
    },
    accounts: {
      cashInHand: 'বর্তমান হাতে নগদ',
      totalCashIn: 'মোট ক্যাশ ইন',
      totalCashOut: 'মোট ক্যাশ আউট',
      breakdownTitle: 'নগদ প্রবাহের বিবরণ',
      cashInSources: 'ক্যাশ ইন উৎস',
      cashOutSources: 'ক্যাশ আউট উৎস',
      colSource: 'উৎস',
      salesRevenue: 'বিক্রয় আয়',
      investmentReceived: 'প্রাপ্ত বিনিয়োগ',
      manualCashIn: 'ম্যানুয়াল ক্যাশ ইন',
      totalCashInRow: 'মোট ক্যাশ ইন',
      leasePayments: 'লিজ পরিশোধ',
      inventoryPurchase: 'মাছ ক্রয় খরচ',
      feedingCost: 'খাবার খরচ',
      healthCost: 'স্বাস্থ্য ও চিকিৎসা খরচ',
      mortalityRecovery: 'মৃত্যুহার খরচ (রিকভারি)',
      currentExpenses: 'চলতি খরচ',
      equipmentCost: 'যন্ত্রপাতি খরচ',
      manualCashOut: 'ম্যানুয়াল ক্যাশ আউট',
      totalCashOutRow: 'মোট ক্যাশ আউট',
      addManualTitle: 'ম্যানুয়াল ক্যাশ লেনদেন যোগ করুন',
      addManualDesc: 'অন্যান্য মডিউলের বাইরের লেনদেন (যেমন: ঋণ, অগ্রিম, ব্যক্তিগত খরচ) এখানে লিখুন।',
      txType: 'লেনদেনের ধরন',
      cashInOpt: 'ক্যাশ ইন (জমা)',
      cashOutOpt: 'ক্যাশ আউট (খরচ)',
      category: 'খাত',
      categoryPh: 'যেমন: বিক্রয়, ক্রয়, বেতন, ঋণ',
      paymentMethod: 'পেমেন্ট মাধ্যম',
      party: 'যার কাছ থেকে / যাকে দেওয়া হয়েছে',
      partyPh: 'ব্যক্তি বা প্রতিষ্ঠানের নাম',
      description: 'বিবরণ',
      descriptionPh: 'লেনদেনের বিস্তারিত...',
      submit: 'লেনদেন যোগ করুন',
      historyTitle: 'ক্যাশ লেনদেনের ইতিহাস',
      searchPh: 'লেনদেন খুঁজুন...',
      empty: 'এখনো কোনো ম্যানুয়াল লেনদেন নেই।',
      colType: 'ধরন',
      colAmount: 'পরিমাণ',
      colBalance: 'ব্যালেন্স',
      colMethod: 'মাধ্যম',
      editTitle: 'ক্যাশ লেনদেন এডিট করুন',
      pendingDueSub: (amt) => `বাকি (বকেয়া): ${amt}`,
    },
    sales: {
      addTitle: 'বিক্রয় রেকর্ড করুন',
      recordsTitle: 'বিক্রয়ের তালিকা',
      customerName: 'ক্রেতার নাম',
      customerContact: 'ক্রেতার মোবাইল / যোগাযোগ',
      quantity: 'পরিমাণ',
      unit: 'একক',
      unitKg: 'কেজি',
      unitCount: 'পিস (সংখ্যা)',
      pricePerUnit: 'একক মূল্য (টাকা)',
      totalAmount: 'মোট টাকা',
      paymentStatus: 'পেমেন্ট অবস্থা',
      notesPh: 'ডেলিভারি বিবরণ বা বিশেষ নোট...',
      submit: 'বিক্রয় রেকর্ড করুন',
      searchPh: 'বিক্রয় রেকর্ড খুঁজুন...',
      empty: 'এখনো কোনো বিক্রয় রেকর্ড নেই।',
      colTotal: 'মোট',
      colPayment: 'পেমেন্ট',
      editTitle: 'বিক্রয় এডিট করুন',
      totalSales: 'মোট বিক্রয়',
      totalPaid: 'মোট আদায়',
      totalDue: 'মোট বাকি (পাওনা)',
      paidAmount: 'প্রাপ্ত টাকা',
      dueAmount: 'বাকি টাকা',
      colPaid: 'পরিশোধিত',
      colDue: 'বাকি',
      collectBtn: 'আদায় করুন',
      collectTitle: 'বাকি টাকা আদায় করুন',
      collectAmount: 'আদায়ের পরিমাণ (টাকা)',
      customerDueTitle: 'ক্রেতা অনুযায়ী বাকি (পাওনা) তালিকা',
      colPendingCount: 'বাকি চালান',
      dueHint: (due) => `বাকি রয়েছে: ${due}`,
    },
    equipment: {
      addTitle: 'যন্ত্রপাতি / রক্ষণাবেক্ষণ যোগ করুন',
      recordsTitle: 'যন্ত্রপাতির তালিকা',
      name: 'যন্ত্রপাতির নাম',
      type: 'ধরন',
      action: 'কার্যক্রম',
      location: 'অবস্থান / পুকুর',
      notesPh: 'বিবরণ, ওয়ারেন্টি বা সরবরাহকারীর তথ্য...',
      submit: 'যন্ত্রপাতি সংরক্ষণ করুন',
      searchPh: 'যন্ত্রপাতি খুঁজুন...',
      empty: 'এখনো কোনো যন্ত্রপাতি রেকর্ড নেই।',
      colEquipment: 'যন্ত্রপাতি',
      colCost: 'খরচ',
      editTitle: 'যন্ত্রপাতি এডিট করুন',
    },
    reminders: {
      bannerTitle: (count) => `${count}টি গুরুত্বপূর্ণ রিমাইন্ডার রয়েছে`,
      leaseExpired: (pond, date, days) =>
        `"${pond}"-এর লিজের মেয়াদ ${days} দিন আগে শেষ হয়েছে (${date})।`,
      leaseExpiring: (pond, date, days) =>
        `"${pond}"-এর লিজের মেয়াদ আর ${days} দিন বাকি (${date})।`,
      leaseExpiringToday: (pond, date) => `"${pond}"-এর লিজের মেয়াদ আজ শেষ হচ্ছে (${date})।`,
      routineOverdue: (date, days) =>
        `সর্বশেষ নিয়মিত স্বাস্থ্য পরীক্ষা হয়েছে ${days} দিন আগে (${date})। আবার পরীক্ষা করুন।`,
      routineMissing: 'এখনো কোনো নিয়মিত স্বাস্থ্য পরীক্ষা রেকর্ড করা হয়নি।',
      waterOverdue: (date, days) =>
        `সর্বশেষ পানির মান পরীক্ষা হয়েছে ${days} দিন আগে (${date})। পুনরায় পরীক্ষা করুন।`,
      feedLow: (name, kg) => `খাবারের স্টক কম: "${name}" মাত্র ${kg} কেজি বাকি।`,
      feedOut: (name) => `খাবারের স্টক শেষ: "${name}" দ্রুত কিনুন।`,
      viewLease: 'লিজ দেখুন',
      viewHealth: 'স্বাস্থ্য দেখুন',
      viewWater: 'পানির মান দেখুন',
      viewFeeding: 'ফিড স্টক দেখুন',
      showAll: (count) => `সব দেখুন (${count})`,
      showLess: 'সংক্ষেপে দেখুন',
      dismiss: 'লুকান',
    },
    reports: {
      exportTitle: 'এক্সপোর্ট ও ব্যাকআপ',
      exportDesc: 'সব খামারের তথ্য JSON ব্যাকআপ হিসেবে ডাউনলোড করুন অথবা বর্তমান রিপোর্ট প্রিন্ট করুন।',
      exportJsonBtn: 'সব ডাটা এক্সপোর্ট (JSON)',
      printBtn: 'বর্তমান পাতা প্রিন্ট করুন',
      offlineNote:
        'সব তথ্য আপনার ব্রাউজারে স্বয়ংক্রিয়ভাবে অফলাইনে সংরক্ষিত থাকে। নিরাপদ রাখতে নিয়মিত JSON ব্যাকআপ ডাউনলোড করে রাখুন।',
      filterTitle: 'তারিখ অনুযায়ী ফিল্টার',
      filterDesc: 'নির্দিষ্ট তারিখ সীমার মধ্যে আর্থিক সারসংক্ষেপ, মাসিক/বার্ষিক হিসাব ও স্টক দেখুন।',
      fromDate: 'শুরুর তারিখ',
      toDate: 'শেষের তারিখ',
      clearFilter: 'রিসেট',
      presetAll: 'সব সময়',
      presetThisMonth: 'এই মাস',
      presetLast30: 'শেষ ৩০ দিন',
      presetThisYear: 'এই বছর',
      presetLastYear: 'গত বছর',
      activeRange: (from, to, count) =>
        `${from || 'শুরু'} থেকে ${to || 'আজ'} · ${count}টি রেকর্ড`,
      allTimeSummary: (count) => `সব সময়ের হিসাব · ${count}টি রেকর্ড`,
      invalidDateRange: 'শুরুর তারিখ শেষের তারিখের পরে হতে পারে না।',
      financialSummary: 'আর্থিক সারসংক্ষেপ',
      totalRevenue: 'মোট আয়',
      totalExpenses: 'মোট খরচ',
      netProfit: 'নিট লাভ',
      totalInvestment: 'মোট বিনিয়োগ',
      totalLease: 'লিজ খরচ',
      netCashFlow: 'নিট ক্যাশ ফ্লো',
      expenseBreakdown: 'খরচের বিবরণ',
      fishPurchase: 'মাছ ক্রয়',
      feedCost: 'খাবার খরচ',
      healthTreatment: 'স্বাস্থ্য ও চিকিৎসা',
      mortalityRecovery: 'মৃত্যুহার খরচ (রিকভারি)',
      equipment: 'যন্ত্রপাতি',
      currentExpenses: 'চলতি খরচ',
      periodSummaryTitle: 'মাসিক / বার্ষিক সারসংক্ষেপ',
      periodSummaryDesc: 'মাস বা বছর অনুযায়ী আয়, খরচ, লাভ, বিনিয়োগ, লিজ ও ক্যাশ ফ্লো তুলনা করুন।',
      monthly: 'মাসিক',
      yearly: 'বার্ষিক',
      chartPeriodTitle: (g) => `${g} আয়, খরচ ও লাভ`,
      colPeriod: 'সময়কাল',
      colSales: 'বিক্রয়',
      colExpenses: 'খরচ',
      colProfit: 'নিট লাভ',
      colInvestment: 'বিনিয়োগ',
      colLease: 'লিজ',
      colCashFlow: 'ক্যাশ ফ্লো',
      noPeriodData: 'নির্বাচিত তারিখ সীমায় কোনো তথ্য পাওয়া যায়নি।',
      inventorySummary: 'প্রজাতি অনুযায়ী স্টক সারসংক্ষেপ',
      inventoryEmpty: 'নির্বাচিত সময়কালে কোনো স্টক তথ্য নেই।',
      colTotalWeight: 'মোট ওজন (কেজি)',
      colTotalPieces: 'মোট সংখ্যা (পিস)',
      colTotalCost: 'মোট ক্রয়মূল্য',
      pondReportTitle: 'পুকুরভিত্তিক হিসাব ও লাভ-ক্ষতি রিপোর্ট',
      pondReportDesc: 'প্রতিটি পুকুরে জীবিত মাছ, খরচ, বিক্রয় ও নিট লাভ-ক্ষতি আলাদাভাবে দেখুন।',
      pondReportEmpty: 'নির্বাচিত সময়ে পুকুরভিত্তিক কোনো তথ্য পাওয়া যায়নি।',
      colPond: 'পুকুর',
      colLiveFish: 'জীবিত মাছ (পিস / কেজি)',
      colInvCost: 'মাছ ক্রয়',
      colFeedCost: 'খাবার খরচ',
      colHealthCost: 'স্বাস্থ্য খরচ',
      colLeaseCost: 'লিজ',
      colTotalCostPond: 'মোট খরচ',
      colNetProfitLoss: 'নিট লাভ / ক্ষতি',
      pondChartTitle: 'পুকুরভিত্তিক বিক্রয়, খরচ ও নিট লাভ',
      importTitle: 'ডাটা রিস্টোর / ইমপোর্ট',
      importDesc: 'আগে এক্সপোর্ট করা JSON ব্যাকআপ ফাইল থেকে সব তথ্য ফিরিয়ে আনুন।',
      importBtn: 'ডাটা ইমপোর্ট করুন',
    },
    dialogs: {
      deleteTitle: (label) => `${label} মুছে ফেলুন`,
      deleteMsg: (label) => `আপনি কি নিশ্চিতভাবে এই ${label} মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা যাবে না।`,
      removeInvestorTitle: 'বিনিয়োগকারী সরান',
      removeInvestorMsg: (name) =>
        `"${name}"-কে সরিয়ে সব বিনিয়োগ এন্ট্রি থেকে তাঁর হিসাব মুছে ফেলবেন?`,
      importTitle: 'ব্যাকআপ ডাটা ইমপোর্ট',
      importMsg: 'এটি আপনার বর্তমান সব তথ্য মুছে নির্বাচিত ব্যাকআপ ফাইলের তথ্য বসাবে। চালিয়ে যাবেন?',
      replaceDataBtn: 'ডাটা প্রতিস্থাপন করুন',
    },
    toasts: {
      recordDeleted: (label) => `${label} সফলভাবে মুছে ফেলা হয়েছে।`,
      investorRemoved: 'বিনিয়োগকারী সরানো হয়েছে।',
      dataExported: 'ডাটা সফলভাবে এক্সপোর্ট হয়েছে। ফাইলটি নিরাপদে সংরক্ষণ করুন।',
      dataImported: 'ডাটা সফলভাবে ইমপোর্ট হয়েছে। সব রেকর্ড ফিরে এসেছে।',
      invalidBackup: 'ভুল ফাইল। সঠিক Fish Farm ব্যাকআপ JSON ফাইল নির্বাচন করুন।',
      pdfReady: 'ফাইল প্রস্তুত। খুলে Print থেকে PDF হিসেবে সংরক্ষণ করুন (Ctrl+P)।',
      excelReady: 'Excel ফাইল সফলভাবে ডাউনলোড হয়েছে।',
      noDataExport: 'এক্সপোর্ট করার মতো কোনো তথ্য নেই।',
      leaseAdded: 'লিজ রেকর্ড সফলভাবে যোগ হয়েছে।',
      leaseUpdated: 'লিজ রেকর্ড আপডেট হয়েছে।',
      needLeasor: 'অন্তত একজন লিজদাতার নাম যোগ করুন।',
      needLeasee: 'অন্তত একজন লিজগ্রহীতার নাম যোগ করুন।',
      inventoryAdded: 'মাছের স্টক সফলভাবে যোগ হয়েছে।',
      inventoryUpdated: 'স্টক সফলভাবে আপডেট হয়েছে।',
      feedingAdded: 'খাবার রেকর্ড সফলভাবে যোগ হয়েছে।',
      feedingUpdated: 'খাবার রেকর্ড আপডেট হয়েছে।',
      waterAdded: 'পানির মান রেকর্ড সফলভাবে যোগ হয়েছে।',
      waterUpdated: 'পানির মান আপডেট হয়েছে।',
      pondAdded: 'পুকুর সফলভাবে যোগ হয়েছে।',
      pondUpdated: 'পুকুরের তথ্য আপডেট হয়েছে।',
      healthAdded: 'স্বাস্থ্য রেকর্ড সফলভাবে যোগ হয়েছে।',
      healthUpdated: 'স্বাস্থ্য রেকর্ড আপডেট হয়েছে।',
      mortalityAdded: 'মৃত্যুহার রেকর্ড সফলভাবে যোগ হয়েছে।',
      mortalityUpdated: 'মৃত্যুহার রেকর্ড আপডেট হয়েছে।',
      expensesAdded: (count) => `${count}টি খরচ সফলভাবে যোগ হয়েছে।`,
      expenseUpdated: 'খরচ সফলভাবে আপডেট হয়েছে।',
      needExpenseItem: 'অন্তত একটি খরচের খাত ও পরিমাণ লিখুন।',
      investorAdded: 'বিনিয়োগকারী সফলভাবে যোগ হয়েছে।',
      needInvestorName: 'বিনিয়োগকারীর নাম লিখুন।',
      investorExists: 'এই বিনিয়োগকারী আগেই যোগ করা আছে।',
      needInvestorFirst: 'প্রথমে অন্তত একজন বিনিয়োগকারী যোগ করুন।',
      needInvestmentAmount: 'অন্তত একটি বিনিয়োগের পরিমাণ লিখুন।',
      investmentAdded: 'বিনিয়োগ এন্ট্রি সফলভাবে যোগ হয়েছে।',
      investmentUpdated: 'বিনিয়োগ সফলভাবে আপডেট হয়েছে।',
      cashAdded: 'ক্যাশ লেনদেন সফলভাবে যোগ হয়েছে।',
      cashUpdated: 'ক্যাশ লেনদেন আপডেট হয়েছে।',
      saleAdded: 'বিক্রয় সফলভাবে রেকর্ড হয়েছে।',
      saleUpdated: 'বিক্রয় তথ্য আপডেট হয়েছে।',
      equipmentAdded: 'যন্ত্রপাতি রেকর্ড সফলভাবে যোগ হয়েছে।',
      equipmentUpdated: 'যন্ত্রপাতি তথ্য আপডেট হয়েছে।',
      payoutAdded: 'লাভের পেমেন্ট সফলভাবে রেকর্ড হয়েছে।',
      payoutUpdated: 'লাভের পেমেন্ট আপডেট হয়েছে।',
      feedPurchaseAdded: 'খাবার ক্রয় গোডাউন স্টকে যোগ হয়েছে।',
      feedPurchaseUpdated: 'খাবার ক্রয়ের তথ্য আপডেট হয়েছে।',
      growthAdded: 'গ্রোথ স্যাম্পলিং সফলভাবে সেভ হয়েছে।',
      growthUpdated: 'গ্রোথ স্যাম্পলিং আপডেট হয়েছে।',
      needPayoutInvestor: 'একজন বিনিয়োগকারী নির্বাচন করুন।',
      needPayoutAmount: '০-এর বেশি পেমেন্ট পরিমাণ লিখুন।',
      selectBackupFile: 'ইমপোর্ট করার জন্য একটি JSON ব্যাকআপ ফাইল নির্বাচন করুন।',
      paymentCollected: 'বাকি টাকা আদায় হয়েছে এবং অ্যাকাউন্টস ব্যালেন্স আপডেট হয়েছে।',
      leaseDuePaid: 'লিজের বাকি পরিশোধ হয়েছে এবং অ্যাকাউন্টস ব্যালেন্স আপডেট হয়েছে।',
      invalidPaymentAmount: 'বাকি টাকার মধ্যে সঠিক পরিমাণ লিখুন।',
    },
  },
};
