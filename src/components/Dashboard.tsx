import React, { useState } from 'react';
import type { Transaction } from '../data/mockTransactions';
import { 
  Leaf, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  TrendingUp,
  Zap,
  SlidersHorizontal,
  DollarSign,
  Sparkles
} from 'lucide-react';

interface CompanyYearData {
  year: string;
  scope1: number; // in mtCO2e
  scope2Market: number;
  scope2Location: number;
  scope3: number;
  revenueBillions: number;
  scope3Categories: {
    category: string;
    value: number;
  }[];
}

// Real Google LLC Sustainability Data (FY20 - FY24)
const googleData: CompanyYearData[] = [
  {
    year: "2020",
    scope1: 42000,
    scope2Market: 144000,
    scope2Location: 3200000,
    scope3: 7020000,
    revenueBillions: 182.5,
    scope3Categories: [
      { category: "Purchased Goods & Services", value: 3900000 },
      { category: "Capital Goods (Data Centers)", value: 1800000 },
      { category: "Use of Sold Products", value: 1100000 },
      { category: "Other Scope 3 Categories", value: 220000 }
    ]
  },
  {
    year: "2021",
    scope1: 48000,
    scope2Market: 157000,
    scope2Location: 4100000,
    scope3: 8150000,
    revenueBillions: 257.6,
    scope3Categories: [
      { category: "Purchased Goods & Services", value: 4300000 },
      { category: "Capital Goods (Data Centers)", value: 2100000 },
      { category: "Use of Sold Products", value: 1400000 },
      { category: "Other Scope 3 Categories", value: 350000 }
    ]
  },
  {
    year: "2022",
    scope1: 53000,
    scope2Market: 162000,
    scope2Location: 4700000,
    scope3: 9940000,
    revenueBillions: 282.8,
    scope3Categories: [
      { category: "Purchased Goods & Services", value: 5200000 },
      { category: "Capital Goods (Data Centers)", value: 2800000 },
      { category: "Use of Sold Products", value: 1500000 },
      { category: "Other Scope 3 Categories", value: 440000 }
    ]
  },
  {
    year: "2023",
    scope1: 52000,
    scope2Market: 158000,
    scope2Location: 5300000,
    scope3: 14104800,
    revenueBillions: 307.4,
    scope3Categories: [
      { category: "Purchased Goods & Services", value: 7800000 },
      { category: "Capital Goods (Data Centers)", value: 4200000 },
      { category: "Use of Sold Products", value: 1600000 },
      { category: "Other Scope 3 Categories", value: 504800 }
    ]
  },
  {
    year: "2024",
    scope1: 61000,
    scope2Market: 168000,
    scope2Location: 6100000,
    scope3: 17671000,
    revenueBillions: 328.2,
    scope3Categories: [
      { category: "Purchased Goods & Services", value: 9500000 },
      { category: "Capital Goods (Data Centers)", value: 5600000 },
      { category: "Use of Sold Products", value: 1900000 },
      { category: "Other Scope 3 Categories", value: 671000 }
    ]
  }
];

export const Dashboard: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => {
  // Dataset options: 'sme' (mock ledger) | 'google' (Google LLC)
  const [selectedDataset, setSelectedDataset] = useState<'sme' | 'google'>('sme');
  
  // PowerBI Slicers
  const [selectedYear, setSelectedYear] = useState<string>('2024');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'scope1' | 'scope2' | 'scope3'>('all');
  const [scope2Method, setScope2Method] = useState<'market' | 'location'>('market');
  const [intensityMode, setIntensityMode] = useState<boolean>(false);

  // Carbon Forecasting Simulator States
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [targetYear, setTargetYear] = useState<string>('2030');
  const [targetPct, setTargetPct] = useState<number>(50);
  const [renewablesActive, setRenewablesActive] = useState<boolean>(false);
  const [fleetElectrificationActive, setFleetElectrificationActive] = useState<boolean>(false);
  const [supplyChainActive, setSupplyChainActive] = useState<boolean>(false);

  // Aggregates for SME Ledger
  const smeTotalScope1 = transactions
    .filter(t => t.classification.scope === 'Scope 1')
    .reduce((acc, t) => acc + t.classification.co2e, 0);
  const smeTotalScope2 = transactions
    .filter(t => t.classification.scope === 'Scope 2')
    .reduce((acc, t) => acc + t.classification.co2e, 0);
  const smeTotalScope3 = transactions
    .filter(t => t.classification.scope === 'Scope 3')
    .reduce((acc, t) => acc + t.classification.co2e, 0);
  const smeTotalSpend = transactions.reduce((acc, t) => acc + t.amount, 0);
  
  // Determine corporate dataset references
  const isSme = selectedDataset === 'sme';
  const activeCorpDataset = googleData;
  const activeCorpYearData = activeCorpDataset.find(d => d.year === selectedYear) || activeCorpDataset[4];
  
  // Resolve active scope 2 values
  const activeSmeScope2 = smeTotalScope2;
  const activeCorpScope2 = scope2Method === 'market' ? activeCorpYearData.scope2Market : activeCorpYearData.scope2Location;

  // Resolve base values for simulation (from last actual point: FY24 for Google, May for SME)
  const baseScope1 = isSme ? smeTotalScope1 : googleData[4].scope1;
  const baseScope2 = isSme ? activeSmeScope2 : (scope2Method === 'market' ? googleData[4].scope2Market : googleData[4].scope2Location);
  const baseScope3 = isSme ? smeTotalScope3 : googleData[4].scope3;
  const baseTotal = baseScope1 + baseScope2 + baseScope3;

  // Simulated reductions based on interactive checkboxes
  const simulatedScope1 = fleetElectrificationActive ? baseScope1 * 0.2 : baseScope1;
  const simulatedScope2 = renewablesActive 
    ? (isSme ? activeSmeScope2 * 0.05 : (scope2Method === 'market' ? 0 : googleData[4].scope2Location * 0.05))
    : baseScope2;
  // Reduce Category 1 (Purchased Goods) by 30% if supplyChainActive is on
  const category1Value = isSme ? smeTotalScope3 * 0.6 : 9500000;
  const simulatedScope3 = supplyChainActive ? baseScope3 - (category1Value * 0.3) : baseScope3;
  const simulatedTotal = Math.max(0, simulatedScope1 + simulatedScope2 + simulatedScope3);

  // Target reduction values
  const targetTotal = baseTotal * (1 - targetPct / 100);
  const targetGap = simulatedTotal - targetTotal;
  const isGoalMet = targetGap <= 0;

  // Compile final active figures
  const getActiveMetrics = () => {
    if (isSme) {
      const s1 = scopeFilter === 'all' || scopeFilter === 'scope1' ? (isSimulating ? simulatedScope1 : smeTotalScope1) : 0;
      const s2 = scopeFilter === 'all' || scopeFilter === 'scope2' ? (isSimulating ? simulatedScope2 : activeSmeScope2) : 0;
      const s3 = scopeFilter === 'all' || scopeFilter === 'scope3' ? (isSimulating ? simulatedScope3 : smeTotalScope3) : 0;
      const absoluteVal = s1 + s2 + s3;
      const intensityVal = (absoluteVal / (smeTotalSpend / 1000));
      return {
        scope1: s1,
        scope2: s2,
        scope3: s3,
        total: absoluteVal,
        displayVal: intensityMode ? intensityVal : absoluteVal,
        unit: intensityMode ? "kg CO2e / $1k Spend" : "t CO2e",
        label: intensityMode ? "Carbon Intensity Index" : "Absolute Carbon Footprint"
      };
    } else {
      const s1 = scopeFilter === 'all' || scopeFilter === 'scope1' ? (isSimulating ? simulatedScope1 : activeCorpYearData.scope1) : 0;
      const s2 = scopeFilter === 'all' || scopeFilter === 'scope2' ? (isSimulating ? simulatedScope2 : activeCorpScope2) : 0;
      const s3 = scopeFilter === 'all' || scopeFilter === 'scope3' ? (isSimulating ? simulatedScope3 : activeCorpYearData.scope3) : 0;
      const absoluteVal = s1 + s2 + s3;
      const intensityVal = absoluteVal / activeCorpYearData.revenueBillions;
      return {
        scope1: s1,
        scope2: s2,
        scope3: s3,
        total: absoluteVal,
        displayVal: intensityMode ? intensityVal : absoluteVal,
        unit: intensityMode ? "t CO2e / $M Revenue" : "mt CO2e",
        label: intensityMode ? "Revenue-Based Intensity" : "Absolute Corporate Emissions"
      };
    }
  };

  const metrics = getActiveMetrics();

  // Draw Dynamic SVG Timelines based on Dataset selection
  const getTimelinePoints = () => {
    if (isSme) {
      let points = [1.2, 0.95, 1.1, 0.8, 0.4, smeTotalScope1 + activeSmeScope2 + smeTotalScope3];
      let xLabels = ["Dec", "Jan", "Feb", "Mar", "Apr", "May"];

      if (isSimulating) {
        // If we filter, display proportional simulated metric on the last simulated point
        let simVal = simulatedTotal;
        if (scopeFilter === 'scope1') simVal = simulatedScope1;
        else if (scopeFilter === 'scope2') simVal = simulatedScope2;
        else if (scopeFilter === 'scope3') simVal = simulatedScope3;

        points = [...points, simVal];
        xLabels = [...xLabels, "Target (Sim)"];
      }

      const chartValues = points.map(val => {
        if (intensityMode) {
          return val / (smeTotalSpend / 1000);
        }
        return val;
      });

      const targetValForChart = intensityMode ? (targetTotal / (smeTotalSpend / 1000)) : targetTotal;
      const maxVal = Math.max(...chartValues, isSimulating ? targetValForChart : 0);
      
      const scaledCoords = chartValues.map((val, index) => {
        const pct = maxVal > 0 ? (val / maxVal) : 0;
        const y = 160 - (pct * 120);
        const spacing = isSimulating ? 78 : 96;
        const x = 15 + (index * spacing);
        const isSimPoint = index === 6;
        return { x, y, val, isSimPoint };
      });

      let pathStr = `M ${scaledCoords[0].x} ${scaledCoords[0].y}`;
      for (let i = 1; i < scaledCoords.length; i++) {
        pathStr += ` L ${scaledCoords[i].x} ${scaledCoords[i].y}`;
      }
      const areaStr = `${pathStr} L ${scaledCoords[scaledCoords.length - 1].x} 170 L ${scaledCoords[0].x} 170 Z`;

      const targetPctVal = maxVal > 0 ? (targetValForChart / maxVal) : 0;
      const targetY = 160 - (targetPctVal * 120);

      return {
        path: pathStr,
        area: areaStr,
        yCoords: scaledCoords.map(p => p.y),
        points: scaledCoords,
        xLabels,
        targetY
      };
    } else {
      const historicalVals = activeCorpDataset.map(d => {
        const s2Val = scope2Method === 'market' ? d.scope2Market : d.scope2Location;
        return scopeFilter === 'all' ? (d.scope1 + s2Val + d.scope3) :
               scopeFilter === 'scope1' ? d.scope1 :
               scopeFilter === 'scope2' ? s2Val : d.scope3;
      });

      let values = historicalVals;
      let xLabels = activeCorpDataset.map(d => `FY${d.year.substring(2)}`);

      if (isSimulating) {
        let simVal = simulatedTotal;
        if (scopeFilter === 'scope1') simVal = simulatedScope1;
        else if (scopeFilter === 'scope2') simVal = simulatedScope2;
        else if (scopeFilter === 'scope3') simVal = simulatedScope3;

        values = [...values, simVal];
        xLabels = [...xLabels, `FY${targetYear.substring(2)} (Sim)`];
      }

      const chartValues = values.map((val, idx) => {
        if (intensityMode) {
          const rev = idx < activeCorpDataset.length ? activeCorpDataset[idx].revenueBillions : activeCorpDataset[4].revenueBillions;
          return val / rev;
        }
        return val;
      });

      const targetValForChart = intensityMode ? (targetTotal / activeCorpDataset[4].revenueBillions) : targetTotal;
      const maxVal = Math.max(...chartValues, isSimulating ? targetValForChart : 0);

      const points = chartValues.map((val, index) => {
        const pct = maxVal > 0 ? (val / maxVal) : 0;
        const y = 160 - (pct * 120);
        const spacing = isSimulating ? 80 : 100;
        const x = 50 + (index * spacing);
        const isSimPoint = index === activeCorpDataset.length;
        return { x, y, label: xLabels[index], val, isSimPoint };
      });

      let pathStr = `M ${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length; i++) {
        pathStr += ` L ${points[i].x} ${points[i].y}`;
      }
      const areaStr = `${pathStr} L ${points[points.length - 1].x} 170 L ${points[0].x} 170 Z`;

      const targetPctVal = maxVal > 0 ? (targetValForChart / maxVal) : 0;
      const targetY = 160 - (targetPctVal * 120);

      return {
        path: pathStr,
        area: areaStr,
        yCoords: points.map(p => p.y),
        points,
        xLabels,
        targetY
      };
    }
  };

  const timeline = getTimelinePoints();


  // Checklist states
  const [cbamItems, setCbamItems] = useState([
    { id: 1, label: "Map ledger transactions to EU CBAM product codes (Iron, Steel, Cement, Aluminum)", completed: true },
    { id: 2, label: "Calculate embedded direct and indirect emissions using localized factors", completed: true },
    { id: 3, label: "Identify countries of origin for taxable materials in supply chains", completed: false },
    { id: 4, label: "Export standard-compliant quarterly CBAM declarations", completed: false }
  ]);

  const [brsrItems, setBrsrItems] = useState([
    { id: 1, label: "Classify and isolate Scope 1 (Direct fuel combustion, company fleet emissions)", completed: true },
    { id: 2, label: "Classify and isolate Scope 2 (Purchased utility electricity and heating)", completed: true },
    { id: 3, label: "Establish inventory boundary for Scope 3 upstream activities (goods, transport)", completed: true },
    { id: 4, label: "Generate trace logs linking computed carbon data back to original source invoices", completed: true },
    { id: 5, label: "Obtain independent third-party reasonable assurance certificate", completed: false }
  ]);

  const toggleCbam = (id: number) => {
    setCbamItems(prev => prev.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

  const toggleBrsr = (id: number) => {
    setBrsrItems(prev => prev.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

  const cbamScore = Math.round((cbamItems.filter(i => i.completed).length / cbamItems.length) * 100);
  const brsrScore = Math.round((brsrItems.filter(i => i.completed).length / brsrItems.length) * 100);

  const fallbackTxns = transactions.filter(t => t.classification.isFallback);
  const fallbackPercentage = transactions.length > 0 ? Math.round((fallbackTxns.length / transactions.length) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Top Controller Panel - Dataset Selector & PowerBI Slicers */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', borderLeft: '4px solid var(--brand-primary)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <SlidersHorizontal className="text-brand" size={20} />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>PowerBI Dynamic Report Slicers</h2>
          </div>
          
          {/* Dataset Switcher */}
          <div style={{ display: 'flex', background: 'var(--bg-surface-subtle)', padding: '0.25rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
            <button
              onClick={() => { setSelectedDataset('sme'); setScopeFilter('all'); }}
              className="btn"
              style={{
                padding: '0.4rem 0.8rem',
                fontSize: '0.8rem',
                borderRadius: '6px',
                backgroundColor: isSme ? 'var(--bg-surface)' : 'transparent',
                color: isSme ? 'var(--brand-primary)' : 'var(--text-secondary)',
                boxShadow: isSme ? 'var(--shadow-sm)' : 'none'
              }}
            >
              QuickBooks SME Ledger
            </button>
            <button
              onClick={() => { setSelectedDataset('google'); setScopeFilter('all'); }}
              className="btn"
              style={{
                padding: '0.4rem 0.8rem',
                fontSize: '0.8rem',
                borderRadius: '6px',
                backgroundColor: selectedDataset === 'google' ? 'var(--bg-surface)' : 'transparent',
                color: selectedDataset === 'google' ? 'var(--brand-primary)' : 'var(--text-secondary)',
                boxShadow: selectedDataset === 'google' ? 'var(--shadow-sm)' : 'none'
              }}
            >
              Google LLC (Real)
            </button>
          </div>
        </div>

        {/* Slicers Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
          
          {/* Slicer 1: Year (Corporate Only) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Fiscal Year Slicer</span>
            {!isSme ? (
              <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                {activeCorpDataset.map(d => (
                  <button
                    key={d.year}
                    onClick={() => setSelectedYear(d.year)}
                    style={{
                      padding: '0.35rem 0.6rem',
                      fontSize: '0.75rem',
                      borderRadius: '4px',
                      backgroundColor: selectedYear === d.year ? 'var(--brand-primary)' : 'var(--bg-surface-subtle)',
                      color: selectedYear === d.year ? '#000' : 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                      fontWeight: 600
                    }}
                  >
                    FY{d.year.substring(2)}
                  </button>
                ))}
              </div>
            ) : (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Locked: SME Ledger Sync Q2 2026</span>
            )}
          </div>

          {/* Slicer 2: Scope Filter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Emissions Boundary Slicer</span>
            <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
              {(['all', 'scope1', 'scope2', 'scope3'] as const).map(scope => (
                <button
                  key={scope}
                  onClick={() => setScopeFilter(scope)}
                  style={{
                    padding: '0.35rem 0.6rem',
                    fontSize: '0.75rem',
                    borderRadius: '4px',
                    backgroundColor: scopeFilter === scope ? 'var(--brand-secondary)' : 'var(--bg-surface-subtle)',
                    color: scopeFilter === scope ? '#000' : 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                    fontWeight: 600
                  }}
                >
                  {scope === 'all' ? 'All Scopes' : scope === 'scope1' ? 'Scope 1' : scope === 'scope2' ? 'Scope 2' : 'Scope 3'}
                </button>
              ))}
            </div>
          </div>

          {/* Slicer 3: Electricity Reporting (Corporate Only) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Electricity Reporting Method</span>
            {!isSme ? (
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                <button
                  onClick={() => setScope2Method('market')}
                  style={{
                    flex: 1,
                    padding: '0.35rem',
                    fontSize: '0.75rem',
                    borderRadius: '4px',
                    backgroundColor: scope2Method === 'market' ? 'var(--border-strong)' : 'var(--bg-surface-subtle)',
                    border: '1px solid var(--border-subtle)',
                    fontWeight: 600
                  }}
                >
                  Market-based (PPAs)
                </button>
                <button
                  onClick={() => setScope2Method('location')}
                  style={{
                    flex: 1,
                    padding: '0.35rem',
                    fontSize: '0.75rem',
                    borderRadius: '4px',
                    backgroundColor: scope2Method === 'location' ? 'var(--border-strong)' : 'var(--bg-surface-subtle)',
                    border: '1px solid var(--border-subtle)',
                    fontWeight: 600
                  }}
                >
                  Location-based (Grid)
                </button>
              </div>
            ) : (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Locked: Grid location factor applied</span>
            )}
          </div>

          {/* Slicer 4: Intensity Toggle */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Intensity Index vs Absolute</span>
            <button
              onClick={() => setIntensityMode(!intensityMode)}
              className="btn btn-secondary"
              style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}
            >
              <DollarSign size={14} />
              {intensityMode ? "Displaying Intensity Index" : "Displaying Absolute mtCO2e"}
            </button>
          </div>

        </div>
      </div>

      {/* Page Header */}
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.25rem' }}>
          {isSme ? "AeroLedger Ingestion" : "Google LLC"}{' '}
          <span className="text-brand glow-text">Reporting Matrix</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          {isSme 
            ? "Displaying dynamic carbon estimations compiled from QuickBooks SME ledgers."
            : `Displaying verified emissions data from Google's Sustainability Report for Fiscal Year ${selectedYear}.`}
        </p>
      </div>

      {/* KPI Display Cards */}
      <div className="grid-3">
        {/* KPI 1: Active Carbon Metric */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyItems: 'space-between', gap: '1rem', borderLeft: '4px solid var(--brand-primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{metrics.label}</span>
            <Leaf size={20} className="text-brand" />
          </div>
          <div>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 800, lineHeight: 1 }}>
              {metrics.displayVal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </h2>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{metrics.unit}</span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <span className="badge badge-success">Audited</span>
            <span>{!isSme ? `Google Report FY${selectedYear}` : `Ledger ingest active`}</span>
          </div>
        </div>

        {/* KPI 2: Offsets or Fallback */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderLeft: '4px solid var(--warning)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
              {!isSme ? "Green Power Offsets" : "Spend-Based Fallback"}
            </span>
            {!isSme ? <Zap size={20} className="text-brand" /> : <AlertTriangle size={20} style={{ color: 'var(--warning)' }} />}
          </div>
          <div>
            {!isSme ? (
              <>
                <h2 style={{ fontSize: '2.4rem', fontWeight: 800, lineHeight: 1 }}>
                  {((activeCorpYearData.scope2Location - activeCorpYearData.scope2Market) / 1000000).toFixed(2)}M
                </h2>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>mt CO2e Offset via PPAs</span>
              </>
            ) : (
              <>
                <h2 style={{ fontSize: '2.4rem', fontWeight: 800, lineHeight: 1 }}>{fallbackPercentage}%</h2>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Spend-based fallback rate</span>
              </>
            )}
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {!isSme ? (
              <span style={{ color: 'var(--success)' }}>
                Google matched ~95% of data center power with regional carbon-free energy
              </span>
            ) : (
              <span style={{ color: 'var(--warning)' }}>
                {fallbackPercentage > 20 ? "Moderate uncertainty: missing activity data" : "Excellent: high activity coverage"}
              </span>
            )}
          </div>
        </div>

        {/* KPI 3: Corporate Revenue or spend */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderLeft: '4px solid var(--brand-secondary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
              {!isSme ? "Google LLC Revenue" : "Financial Ingestion"}
            </span>
            <DollarSign size={20} style={{ color: 'var(--brand-secondary)' }} />
          </div>
          <div>
            {!isSme ? (
              <>
                <h2 style={{ fontSize: '2.4rem', fontWeight: 800, lineHeight: 1 }}>
                  ${activeCorpYearData.revenueBillions}B
                </h2>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>USD Annual Corporate Revenue</span>
              </>
            ) : (
              <>
                <h2 style={{ fontSize: '2.4rem', fontWeight: 800, lineHeight: 1 }}>
                  ${smeTotalSpend.toLocaleString()}
                </h2>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Financial Ledger Spend Ingested</span>
              </>
            )}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.85rem' }}>
            <span className="badge badge-info">Financial correlation</span>
            <span style={{ color: 'var(--text-secondary)' }}>Synced Q2</span>
          </div>
        </div>
      </div>

      {/* Dynamic Slicer Visual Chart Output */}
      <div className="grid-2">
        
        {/* Visual Progress Breakdown */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem' }}>Scope Breakdown Analysis</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Comparing Scope proportions under slicer filters.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Scope 1 */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                  <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '3px', backgroundColor: 'var(--scope-1)' }}></span>
                  Scope 1 (Direct Fuel)
                </span>
                <span style={{ fontWeight: 700 }}>
                  {metrics.scope1.toLocaleString(undefined, { maximumFractionDigits: 2 })} {!isSme ? 'mt' : 't'} ({metrics.total > 0 ? Math.round(metrics.scope1 / metrics.total * 100) : 0}%)
                </span>
              </div>
              <div style={{ height: '8px', backgroundColor: 'var(--bg-surface-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${metrics.total > 0 ? (metrics.scope1 / metrics.total) * 100 : 0}%`, backgroundColor: 'var(--scope-1)', transition: 'width 0.5s ease' }}></div>
              </div>
            </div>

            {/* Scope 2 */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                  <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '3px', backgroundColor: 'var(--scope-2)' }}></span>
                  Scope 2 (Electricity)
                </span>
                <span style={{ fontWeight: 700 }}>
                  {metrics.scope2.toLocaleString(undefined, { maximumFractionDigits: 2 })} {!isSme ? 'mt' : 't'} ({metrics.total > 0 ? Math.round(metrics.scope2 / metrics.total * 100) : 0}%)
                </span>
              </div>
              <div style={{ height: '8px', backgroundColor: 'var(--bg-surface-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${metrics.total > 0 ? (metrics.scope2 / metrics.total) * 100 : 0}%`, backgroundColor: 'var(--scope-2)', transition: 'width 0.5s ease' }}></div>
              </div>
            </div>

            {/* Scope 3 */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                  <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '3px', backgroundColor: 'var(--scope-3)' }}></span>
                  Scope 3 (Supply Chain)
                </span>
                <span style={{ fontWeight: 700 }}>
                  {metrics.scope3.toLocaleString(undefined, { maximumFractionDigits: 2 })} {!isSme ? 'mt' : 't'} ({metrics.total > 0 ? Math.round(metrics.scope3 / metrics.total * 100) : 0}%)
                </span>
              </div>
              <div style={{ height: '8px', backgroundColor: 'var(--bg-surface-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${metrics.total > 0 ? (metrics.scope3 / metrics.total) * 100 : 0}%`, backgroundColor: 'var(--scope-3)', transition: 'width 0.5s ease' }}></div>
              </div>
            </div>
          </div>

          {/* Scope 3 Categories breakdown inside the card */}
          {!isSme && activeCorpYearData.scope3Categories && (
            <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
                Key Scope 3 Categories (mt CO2e)
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8rem' }}>
                {activeCorpYearData.scope3Categories.map((c, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{c.category}</span>
                    <span style={{ fontWeight: 600 }}>{c.value.toLocaleString()} mt</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Timeline Chart */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '300px' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem' }}>Emissions Trend Slicer</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              {!isSme ? "Historical Trend (FY20 - FY24)" : "Historical Trend (Dec - May)"}
            </p>
          </div>

          <div style={{ flexGrow: 1, position: 'relative', width: '100%', height: '180px', display: 'flex', alignItems: 'flex-end' }}>
            <svg viewBox="0 0 500 180" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
              <defs>
                <linearGradient id="chart-glow-dynamic" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--brand-primary)" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="var(--brand-primary)" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="30" x2="500" y2="30" stroke="var(--border-subtle)" strokeDasharray="4 4" />
              <line x1="0" y1="80" x2="500" y2="80" stroke="var(--border-subtle)" strokeDasharray="4 4" />
              <line x1="0" y1="130" x2="500" y2="130" stroke="var(--border-subtle)" strokeDasharray="4 4" />
              <line x1="0" y1="170" x2="500" y2="170" stroke="var(--border-strong)" />

              {/* Area Under Path */}
              <path 
                d={timeline.area} 
                fill="url(#chart-glow-dynamic)" 
                style={{ transition: 'd 0.5s ease-in-out' }}
              />

              {/* Glowing Line */}
              <path 
                d={timeline.path} 
                fill="none" 
                stroke="var(--brand-primary)" 
                strokeWidth="3" 
                strokeLinecap="round"
                style={{ transition: 'd 0.5s ease-in-out' }}
              />

              {/* Target Line / Target Goal Bullseye */}
              {isSimulating && timeline.points && timeline.points.length > 1 && (
                <>
                  {/* Trajectory line from base actual to target */}
                  <line 
                    x1={timeline.points[timeline.points.length - 2].x}
                    y1={timeline.points[timeline.points.length - 2].y}
                    x2={timeline.points[timeline.points.length - 1].x}
                    y2={timeline.targetY}
                    stroke="var(--error)"
                    strokeWidth="2.5"
                    strokeDasharray="4 4"
                    style={{ transition: 'y2 0.5s ease-in-out' }}
                  />
                  {/* Target bullseye */}
                  <g style={{ transition: 'transform 0.5s ease-in-out' }}>
                    <circle 
                      cx={timeline.points[timeline.points.length - 1].x}
                      cy={timeline.targetY}
                      r="7"
                      fill="var(--bg-surface)"
                      stroke="var(--error)"
                      strokeWidth="2.5"
                    />
                    <circle 
                      cx={timeline.points[timeline.points.length - 1].x}
                      cy={timeline.targetY}
                      r="2.5"
                      fill="var(--error)"
                    />
                  </g>
                </>
              )}

              {/* Data points */}
              {timeline.points ? (
                timeline.points.map((pt: any, idx: number) => {
                  const isGooglePtSelected = !isSme && idx < activeCorpDataset.length && selectedYear === activeCorpDataset[idx].year;
                  const isSimPt = pt.isSimPoint;
                  return (
                    <g key={idx}>
                      <circle 
                        cx={pt.x} 
                        cy={pt.y} 
                        r={isSimPt ? "6" : "5"} 
                        fill={isSimPt ? 'var(--success)' : (isGooglePtSelected ? 'var(--brand-secondary)' : 'var(--bg-surface)')} 
                        stroke={isSimPt ? 'var(--success)' : 'var(--brand-primary)'} 
                        strokeWidth="2.5" 
                        style={{ cursor: 'pointer', transition: 'cy 0.5s ease-in-out' }}
                        onClick={() => {
                          if (!isSme && !isSimPt && activeCorpDataset[idx]) {
                            setSelectedYear(activeCorpDataset[idx].year);
                          }
                        }}
                      />
                      <text x={pt.x} y={pt.y - 12} fill="var(--text-primary)" fontSize="9" fontWeight="700" textAnchor="middle">
                        {isSimPt ? (
                          intensityMode 
                            ? `${pt.val.toFixed(1)} Sim` 
                            : isSme 
                              ? `${pt.val.toFixed(1)}t`
                              : `${(pt.val / 1000000).toFixed(2)}M`
                        ) : (
                          !isSme && !intensityMode && activeCorpDataset[idx] && (
                            (activeCorpDataset[idx].scope1 + (scope2Method === 'market' ? activeCorpDataset[idx].scope2Market : activeCorpDataset[idx].scope2Location) + activeCorpDataset[idx].scope3 > 1000000 
                             ? `${((activeCorpDataset[idx].scope1 + (scope2Method === 'market' ? activeCorpDataset[idx].scope2Market : activeCorpDataset[idx].scope2Location) + activeCorpDataset[idx].scope3) / 1000000).toFixed(1)}M`
                             : `${Math.round((activeCorpDataset[idx].scope1 + (scope2Method === 'market' ? activeCorpDataset[idx].scope2Market : activeCorpDataset[idx].scope2Location) + activeCorpDataset[idx].scope3) / 1000)}k`)
                          )
                        )}
                      </text>
                    </g>
                  );
                })
              ) : null}

              {/* Labels */}
              {timeline.points ? (
                timeline.points.map((pt: any, idx: number) => (
                  <text key={idx} x={pt.x} y="195" fill="var(--text-muted)" fontSize="9" textAnchor="middle" fontWeight="600">
                    {timeline.xLabels[idx]}
                  </text>
                ))
              ) : null}
            </svg>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <TrendingUp size={12} className="text-brand" /> 
              {isSimulating 
                ? `Scenario projection: Green line shows simulated emissions. Red target point represents the ${targetPct}% reduction target.`
                : (!isSme 
                  ? "Notice: Google LLC experiences absolute emissions growth due to intense computing expansion for AI workloads."
                  : "Notice: Emissions tracking aligned with production increases.")}
            </span>
          </div>
        </div>

      </div>

      {/* Carbon Reduction & Scenario forecasting Simulator */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', borderLeft: '4px solid var(--brand-secondary)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles className="text-brand" style={{ color: 'var(--brand-secondary)' }} size={22} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Carbon Reduction & Scenario Simulator</h2>
          </div>
          
          <button
            onClick={() => setIsSimulating(!isSimulating)}
            className="btn"
            style={{
              padding: '0.5rem 1rem',
              fontSize: '0.85rem',
              borderRadius: '8px',
              backgroundColor: isSimulating ? 'var(--brand-secondary)' : 'var(--bg-surface-subtle)',
              color: isSimulating ? '#000' : 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
              fontWeight: 700,
              boxShadow: isSimulating ? 'var(--shadow-sm)' : 'none'
            }}
          >
            {isSimulating ? "Deactivate Simulator" : "Activate Simulator"}
          </button>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Simulate carbon mitigation paths by adjusting target reduction goals, selecting key corporate initiatives, and analyzing their projected impacts directly on the trend chart.
        </p>

        {isSimulating && (
          <div className="grid-2" style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem', gap: '2rem' }}>
            {/* Left Column: Slicers & Strategy Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {/* Target Year Select */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Target Year Slicer</span>
                  <select
                    value={targetYear}
                    onChange={(e) => setTargetYear(e.target.value)}
                    className="input-field"
                    style={{ padding: '0.5rem', fontSize: '0.85rem', background: 'var(--bg-surface-subtle)' }}
                  >
                    {!isSme ? (
                      <>
                        <option value="2026">2026</option>
                        <option value="2028">2028</option>
                        <option value="2030">2030</option>
                        <option value="2035">2035</option>
                        <option value="2040">2040</option>
                        <option value="2050">2050</option>
                      </>
                    ) : (
                      <>
                        <option value="June">June 2026</option>
                        <option value="July">July 2026</option>
                        <option value="August">August 2026</option>
                        <option value="December">December 2026</option>
                      </>
                    )}
                  </select>
                </div>

                {/* Target Reduction Range */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Target Reduction: {targetPct}%</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', height: '100%' }}>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      step="5"
                      value={targetPct}
                      onChange={(e) => setTargetPct(parseInt(e.target.value))}
                      style={{ flexGrow: 1, accentColor: 'var(--brand-secondary)', cursor: 'pointer' }}
                    />
                  </div>
                </div>
              </div>

              {/* Mitigation Strategies Checklist */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Mitigation Strategy Options</span>
                
                {/* Renewables Strategy */}
                <label style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.75rem', 
                  fontSize: '0.85rem', 
                  padding: '0.6rem 0.8rem', 
                  background: 'var(--bg-surface-subtle)', 
                  border: `1px solid ${renewablesActive ? 'var(--brand-secondary)' : 'var(--border-subtle)'}`,
                  borderRadius: '8px', 
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}>
                  <input
                    type="checkbox"
                    checked={renewablesActive}
                    onChange={(e) => setRenewablesActive(e.target.checked)}
                    style={{ accentColor: 'var(--brand-secondary)', width: '16px', height: '16px' }}
                  />
                  <div>
                    <span style={{ fontWeight: 600, display: 'block' }}>Renewable Energy Transition (PPAs)</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Reduces Purchased Electricity (Scope 2) by 95% - 100%</span>
                  </div>
                </label>

                {/* Fleet Electrification Strategy */}
                <label style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.75rem', 
                  fontSize: '0.85rem', 
                  padding: '0.6rem 0.8rem', 
                  background: 'var(--bg-surface-subtle)', 
                  border: `1px solid ${fleetElectrificationActive ? 'var(--brand-secondary)' : 'var(--border-subtle)'}`,
                  borderRadius: '8px', 
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}>
                  <input
                    type="checkbox"
                    checked={fleetElectrificationActive}
                    onChange={(e) => setFleetElectrificationActive(e.target.checked)}
                    style={{ accentColor: 'var(--brand-secondary)', width: '16px', height: '16px' }}
                  />
                  <div>
                    <span style={{ fontWeight: 600, display: 'block' }}>Electrify Vehicle Fleet & Generators</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Reduces Direct Fuel Combustion (Scope 1) by 80%</span>
                  </div>
                </label>

                {/* Supply Chain Strategy */}
                <label style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.75rem', 
                  fontSize: '0.85rem', 
                  padding: '0.6rem 0.8rem', 
                  background: 'var(--bg-surface-subtle)', 
                  border: `1px solid ${supplyChainActive ? 'var(--brand-secondary)' : 'var(--border-subtle)'}`,
                  borderRadius: '8px', 
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}>
                  <input
                    type="checkbox"
                    checked={supplyChainActive}
                    onChange={(e) => setSupplyChainActive(e.target.checked)}
                    style={{ accentColor: 'var(--brand-secondary)', width: '16px', height: '16px' }}
                  />
                  <div>
                    <span style={{ fontWeight: 600, display: 'block' }}>Green Supply Chain Procurement</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Reduces Purchased Goods & Services (Scope 3 Category 1) by 30%</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Right Column: Live Simulated Calculations & Target Status */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', background: 'oklch(from var(--brand-secondary) l c h / 0.03)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>SIMULATION DECK</span>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--brand-secondary)' }}>Live Scenario Outcomes</h3>
              </div>

              {/* Base vs Simulated Compare */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ padding: '0.75rem', background: 'var(--bg-surface-subtle)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>BASELINE (2024 / May)</span>
                  <span style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                    {baseTotal.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>{!isSme ? 'mt CO2e' : 't CO2e'}</span>
                </div>
                <div style={{ padding: '0.75rem', background: 'var(--bg-surface-subtle)', borderRadius: '8px', borderLeft: '3px solid var(--success)' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>SIMULATED FORECAST</span>
                  <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--success)' }}>
                    {simulatedTotal.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>
                    -{Math.round((1 - simulatedTotal / baseTotal) * 100)}% emissions reduction
                  </span>
                </div>
              </div>

              {/* Goal comparison */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'var(--bg-surface-subtle)', padding: '0.75rem', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Target Threshold:</span>
                  <span style={{ fontWeight: 700, color: 'var(--error)' }}>
                    {targetTotal.toLocaleString(undefined, { maximumFractionDigits: 1 })} {!isSme ? 'mt' : 't'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Simulated Gap:</span>
                  <span style={{ fontWeight: 700, color: isGoalMet ? 'var(--success)' : 'var(--warning)' }}>
                    {isGoalMet 
                      ? `-${Math.abs(targetGap).toLocaleString(undefined, { maximumFractionDigits: 1 })} (SURPLUS)` 
                      : `+${targetGap.toLocaleString(undefined, { maximumFractionDigits: 1 })} (DEFICIT)`
                    }
                  </span>
                </div>
              </div>

              {/* Status Badge */}
              <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', borderRadius: '8px', border: `1px solid ${isGoalMet ? 'var(--success)' : 'var(--warning)'}`, background: isGoalMet ? 'oklch(from var(--success) l c h / 0.05)' : 'oklch(from var(--warning) l c h / 0.05)' }}>
                {isGoalMet ? (
                  <>
                    <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
                    <span style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 700 }}>
                      Goal Achieved! Simulation meets the Net Zero path for {targetYear}.
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle size={18} style={{ color: 'var(--warning)' }} />
                    <span style={{ fontSize: '0.8rem', color: 'var(--warning)', fontWeight: 700 }}>
                      Target Unmet. Activate more strategies to bridge the remaining gap.
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Compliance Framework Section */}
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={24} className="text-brand" /> Regulatory Integration Status
        </h2>

        <div className="grid-2">
          {/* EU CBAM Card */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div>
                <span className="badge badge-info" style={{ marginBottom: '0.5rem' }}>European Union</span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>EU CBAM Readiness</h3>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--brand-secondary)' }}>{cbamScore}%</span>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Verified Rules</div>
              </div>
            </div>
            
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Compliance with the EU Carbon Border Adjustment Mechanism. Mandates reporting of embedded CO2e in specific imported goods.
            </p>

            <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {cbamItems.map(item => (
                <li 
                  key={item.id} 
                  onClick={() => toggleCbam(item.id)}
                  style={{ 
                    display: 'flex', 
                    gap: '0.75rem', 
                    alignItems: 'flex-start', 
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    color: item.completed ? 'var(--text-primary)' : 'var(--text-secondary)',
                    transition: 'color 0.2s'
                  }}
                >
                  {item.completed ? (
                    <CheckCircle2 size={18} style={{ color: 'var(--success)', flexShrink: 0, marginTop: '2px' }} />
                  ) : (
                    <XCircle size={18} style={{ color: 'var(--text-muted)', flexShrink: 0, marginTop: '2px' }} />
                  )}
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* BRSR Core Card */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div>
                <span className="badge badge-info" style={{ marginBottom: '0.5rem' }}>SEBI India</span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>BRSR Core compliance</h3>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--brand-secondary)' }}>{brsrScore}%</span>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>KPIs Met</div>
              </div>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Aligned with India's SEBI Business Responsibility and Sustainability Report. Requires core assurance of value chain transparency.
            </p>

            <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {brsrItems.map(item => (
                <li 
                  key={item.id} 
                  onClick={() => toggleBrsr(item.id)}
                  style={{ 
                    display: 'flex', 
                    gap: '0.75rem', 
                    alignItems: 'flex-start', 
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    color: item.completed ? 'var(--text-primary)' : 'var(--text-secondary)',
                    transition: 'color 0.2s'
                  }}
                >
                  {item.completed ? (
                    <CheckCircle2 size={18} style={{ color: 'var(--success)', flexShrink: 0, marginTop: '2px' }} />
                  ) : (
                    <XCircle size={18} style={{ color: 'var(--text-muted)', flexShrink: 0, marginTop: '2px' }} />
                  )}
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
