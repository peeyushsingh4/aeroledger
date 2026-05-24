export interface Transaction {
  id: string;
  date: string;
  vendor: string;
  description: string;
  amount: number;
  currency: string;
  ledgerPlatform: 'Tally' | 'QuickBooks' | 'Zoho Books';
  classification: {
    scope: 'Scope 1' | 'Scope 2' | 'Scope 3';
    category: string;
    activityData: string;
    emissionFactor: string;
    factorSource: string;
    co2e: number; // in metric tons of CO2e
    isFallback: boolean;
    confidenceScore: number;
    auditorNotes: string;
  };
}

export const mockTransactions: Transaction[] = [
  {
    id: "TXN-84920",
    date: "2026-05-10",
    vendor: "Metro Fuels Ltd.",
    description: "Diesel fuel purchase for heavy backup generators - 1,500 liters",
    amount: 1950.00,
    currency: "USD",
    ledgerPlatform: "Tally",
    classification: {
      scope: "Scope 1",
      category: "Stationary Combustion",
      activityData: "1,500 Liters",
      emissionFactor: "2.68 kg CO2e / Liter",
      factorSource: "US EPA GHG Emission Factors (2025)",
      co2e: 4.02,
      isFallback: false,
      confidenceScore: 0.98,
      auditorNotes: "Verified via fuel delivery receipt #F-93021. Activity data present. Direct fuel combustion calculation."
    }
  },
  {
    id: "TXN-84921",
    date: "2026-05-12",
    vendor: "Pacific Power & Light",
    description: "Facility electricity consumption - Meter #A-301 - 4,800 kWh",
    amount: 720.00,
    currency: "USD",
    ledgerPlatform: "QuickBooks",
    classification: {
      scope: "Scope 2",
      category: "Purchased Electricity (Location-based)",
      activityData: "4,800 kWh",
      emissionFactor: "0.385 kg CO2e / kWh",
      factorSource: "eGRID Subregion WECC (2025)",
      co2e: 1.85,
      isFallback: false,
      confidenceScore: 0.96,
      auditorNotes: "Mapped to local utility provider using facility ZIP code. Utility statement matching invoice #UT-49201."
    }
  },
  {
    id: "TXN-84922",
    date: "2026-05-14",
    vendor: "Global Airways Corp",
    description: "Flight tickets: Mumbai (BOM) to Munich (MUC) round-trip for ESG audit team",
    amount: 1450.00,
    currency: "USD",
    ledgerPlatform: "Zoho Books",
    classification: {
      scope: "Scope 3",
      category: "Category 6: Business Travel",
      activityData: "12,680 Passenger-km",
      emissionFactor: "0.115 kg CO2e / Passenger-km (with RF)",
      factorSource: "UK DEFRA GHG Conversion Factors (2025)",
      co2e: 1.46,
      isFallback: false,
      confidenceScore: 0.92,
      auditorNotes: "Flight routing BOM-MUC mapped. Radiative Forcing (RF) multiplier applied for high-altitude emissions."
    }
  },
  {
    id: "TXN-84923",
    date: "2026-05-15",
    vendor: "Atlas Logistics & Shipping",
    description: "Ocean freight shipment of standard raw materials - Shanghai to Hamburg port",
    amount: 4300.00,
    currency: "USD",
    ledgerPlatform: "Tally",
    classification: {
      scope: "Scope 3",
      category: "Category 4: Upstream Transportation & Distribution",
      activityData: "18.5 Ton-kilometers",
      emissionFactor: "0.0161 kg CO2e / Ton-km",
      factorSource: "GLEC Framework v3.0 (2024)",
      co2e: 0.30,
      isFallback: false,
      confidenceScore: 0.89,
      auditorNotes: "Shipment bill of lading #BL-00492. Inferred ocean container vessel category. Distance calculated between coordinates."
    }
  },
  {
    id: "TXN-84924",
    date: "2026-05-18",
    vendor: "Apex Office Supplies",
    description: "Bulk purchase of stationary, print paper, and general office desks",
    amount: 1200.00,
    currency: "USD",
    ledgerPlatform: "QuickBooks",
    classification: {
      scope: "Scope 3",
      category: "Category 1: Purchased Goods & Services",
      activityData: "$1,200.00 USD (Spend)",
      emissionFactor: "0.245 kg CO2e / USD Spend",
      factorSource: "US EEIO Supply Chain Database v1.2 (EXIOBASE fallback)",
      co2e: 0.29,
      isFallback: true,
      confidenceScore: 0.74,
      auditorNotes: "WARNING: Activity data (paper weight/desk count) missing. Fallback to spend-based EEIO estimation. High uncertainty."
    }
  },
  {
    id: "TXN-84925",
    date: "2026-05-20",
    vendor: "Euro Gas Distribution",
    description: "LPG cylinders refilling for canteen cooking kitchen",
    amount: 320.00,
    currency: "USD",
    ledgerPlatform: "Zoho Books",
    classification: {
      scope: "Scope 1",
      category: "Stationary Combustion",
      activityData: "120 kg LPG",
      emissionFactor: "2.99 kg CO2e / kg",
      factorSource: "UK DEFRA GHG Conversion Factors (2025)",
      co2e: 0.36,
      isFallback: false,
      confidenceScore: 0.95,
      auditorNotes: "Verified via gas supply invoice #LPG-4902. Calculated using LPG mass conversions."
    }
  },
  {
    id: "TXN-84926",
    date: "2026-05-21",
    vendor: "Stellar Cloud Hosting",
    description: "Monthly server hosting charges and cloud database instances",
    amount: 850.00,
    currency: "USD",
    ledgerPlatform: "QuickBooks",
    classification: {
      scope: "Scope 3",
      category: "Category 1: Purchased Goods & Services",
      activityData: "$850.00 USD (Spend)",
      emissionFactor: "0.180 kg CO2e / USD Spend",
      factorSource: "US EEIO Supply Chain Database v1.2 (Cloud Services)",
      co2e: 0.15,
      isFallback: true,
      confidenceScore: 0.81,
      auditorNotes: "Activity data (CPU-hours/server region power mix) missing. Fallback to spend-based cloud infrastructure emission factor."
    }
  }
];
