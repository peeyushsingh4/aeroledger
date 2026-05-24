import React, { useState } from 'react';
import { 
  Bot, 
  AlertTriangle, 
  CheckCircle, 
  Sparkles,
  Calculator,
  RefreshCw
} from 'lucide-react';

interface ClassificationResult {
  scope: 'Scope 1' | 'Scope 2' | 'Scope 3';
  category: string;
  activityValue: number;
  activityUnit: string;
  emissionFactor: number;
  factorUnit: string;
  co2e: number;
  isFallback: boolean;
  factorSource: string;
  explanation: string;
  confidence: number;
}

export const ClassificationSandbox: React.FC = () => {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState<number>(250);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ClassificationResult | null>(null);

  const presets = [
    {
      label: "Factory Electricity",
      text: "Factory assembly line power consumption - Meter ID #F-92 - 14,500 kWh",
      amount: 2150
    },
    {
      label: "Fleet Gasoline",
      text: "Premium petrol fuel for delivery trucks - 450 gallons",
      amount: 1480
    },
    {
      label: "Office Laptops",
      text: "IT hardware: Bulk purchase of 10 Apple MacBooks for developers",
      amount: 15000
    },
    {
      label: "Canteen Fuel (Missing Activity)",
      text: "General canteen operating expenses and kitchen supplier billing",
      amount: 680
    }
  ];

  const handlePreset = (p: typeof presets[0]) => {
    setDescription(p.text);
    setAmount(p.amount);
    setResult(null);
  };

  const handleClassify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setIsLoading(true);
    setResult(null);

    // Simulate AI classification delay
    setTimeout(() => {
      const descLower = description.toLowerCase();
      let mockRes: ClassificationResult;

      if (descLower.includes("kwh") || descLower.includes("electricity") || descLower.includes("power")) {
        // Extract kWh if present
        const kwhMatch = description.match(/([\d,]+)\s*kwh/i);
        const kwhVal = kwhMatch ? parseFloat(kwhMatch[1].replace(/,/g, '')) : (amount * 6.5);
        const factor = 0.385; // kg CO2e / kWh
        const co2eVal = (kwhVal * factor) / 1000; // to MT

        mockRes = {
          scope: 'Scope 2',
          category: 'Purchased Electricity (Location-based)',
          activityValue: Math.round(kwhVal),
          activityUnit: 'kWh',
          emissionFactor: factor,
          factorUnit: 'kg CO2e / kWh',
          co2e: parseFloat(co2eVal.toFixed(3)),
          isFallback: false,
          factorSource: 'eGRID US Regional Power Grid Factors (2025)',
          explanation: "NLP classification mapped raw ledger items mentioning 'power' or 'electricity' to Scope 2 (Indirect Utilities). Exact activity data (kWh) extracted from ledger description.",
          confidence: 0.98
        };
      } else if (descLower.includes("gallon") || descLower.includes("diesel") || descLower.includes("petrol") || descLower.includes("fuel") || descLower.includes("gasoline")) {
        // Extract gallons or liters
        const gallonsMatch = description.match(/([\d,]+)\s*(gallons|gallon|liters|liter|l)/i);
        const volume = gallonsMatch ? parseFloat(gallonsMatch[1].replace(/,/g, '')) : (amount * 0.3);
        const factor = descLower.includes("diesel") ? 10.15 : 8.89; // kg CO2e per gallon
        const co2eVal = (volume * factor) / 1000;

        mockRes = {
          scope: 'Scope 1',
          category: 'Mobile Combustion (Fleet)',
          activityValue: Math.round(volume),
          activityUnit: descLower.includes("liter") ? 'Liters' : 'Gallons',
          emissionFactor: factor,
          factorUnit: `kg CO2e / ${descLower.includes("liter") ? 'Liter' : 'Gallon'}`,
          co2e: parseFloat(co2eVal.toFixed(3)),
          isFallback: false,
          factorSource: 'US EPA GHG Factors for Mobile Sources (2025)',
          explanation: "Mapped to Scope 1 Mobile Combustion. Identified combustible fossil fuels purchase in company fleet description. Volume activity data mapped to EPA emission database.",
          confidence: 0.96
        };
      } else if (descLower.includes("hardware") || descLower.includes("laptop") || descLower.includes("macbook") || descLower.includes("desk") || descLower.includes("supply")) {
        // Mapped to Scope 3 Category 1
        const factor = 0.245; // kg CO2e / USD Spend
        const co2eVal = (amount * factor) / 1000;

        mockRes = {
          scope: 'Scope 3',
          category: 'Category 1: Purchased Goods & Services',
          activityValue: amount,
          activityUnit: 'USD (Spend)',
          emissionFactor: factor,
          factorUnit: 'kg CO2e / USD Spend',
          co2e: parseFloat(co2eVal.toFixed(3)),
          isFallback: true,
          factorSource: 'US EEIO Supply Chain Database v1.2 (EXIOBASE)',
          explanation: "Identified IT hardware/goods procurement. Mapped to Scope 3 Category 1. Missing material weight or carbon footprint certificate; fell back to spend-based EEIO calculation.",
          confidence: 0.76
        };
      } else {
        // General fallback
        const factor = 0.210; // kg CO2e / USD Spend
        const co2eVal = (amount * factor) / 1000;

        mockRes = {
          scope: 'Scope 3',
          category: 'Category 1: Purchased Goods & Services',
          activityValue: amount,
          activityUnit: 'USD (Spend)',
          emissionFactor: factor,
          factorUnit: 'kg CO2e / USD Spend',
          co2e: parseFloat(co2eVal.toFixed(3)),
          isFallback: true,
          factorSource: 'Global EXIOBASE EEIO Tables v3.8 (General Fallback)',
          explanation: "General office operating expense detected. Mapped to Scope 3 Category 1. No physical activity data detected; applying standard financial spend-based conversion tables. Elevated uncertainty.",
          confidence: 0.68
        };
      }

      setResult(mockRes);
      setIsLoading(false);
    }, 1200);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.25rem' }}>
          AI Classification <span className="text-brand glow-text">Sandbox</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Write custom ledger descriptions and test how our NLP classification maps entries to specific GHG Scopes and factors.
        </p>
      </div>

      <div className="grid-2">
        {/* Form panel */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bot size={20} className="text-brand" /> Transaction Classifier
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Simulate raw ledger ingestion inputs.</p>
          </div>

          {/* Preset Buttons */}
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
              Select a Preset Transaction
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', borderRadius: '6px' }}
                  onClick={() => handlePreset(preset)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleClassify} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Description Textarea */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label htmlFor="description" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Ledger Description (Raw Text)
              </label>
              <textarea
                id="description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="e.g., Facility cooling unit maintenance invoice #401 - purchased 50kg R134a refrigerant gas"
                rows={4}
                className="input-field"
                style={{ resize: 'none', fontSize: '0.9rem', lineHeight: '1.4' }}
                required
              />
            </div>

            {/* Amount input */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label htmlFor="amount" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Amount ($ USD)
              </label>
              <input
                id="amount"
                type="number"
                value={amount}
                onChange={e => setAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                className="input-field"
                style={{ fontSize: '0.9rem' }}
                required
              />
            </div>

            {/* Run Button */}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading || !description.trim()}
              style={{ width: '100%' }}
            >
              {isLoading ? (
                <>
                  <RefreshCw className="spinner" size={18} style={{ animation: 'spin 1.5s linear infinite' }} />
                  Processing NLP Classification...
                </>
              ) : (
                <>
                  <Sparkles size={18} /> Run AI Classification
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Panel */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '350px', position: 'relative' }}>
          {isLoading && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
              <Bot size={40} className="text-brand" style={{ animation: 'pulse 1.5s ease-in-out infinite' }} />
              <p style={{ fontSize: '0.9rem', fontWeight: 500 }}>AeroLedger is analyzing terminology, checking localized emission databases, and compiling audit trails...</p>
            </div>
          )}

          {!isLoading && !result && (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
              <Calculator size={48} style={{ strokeWidth: 1, margin: '0 auto 1rem', display: 'block' }} />
              <h4 style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Ready for Ledger Ingestion</h4>
              <p style={{ fontSize: '0.85rem' }}>Provide raw financial ledgers or select a preset to see calculations in action.</p>
            </div>
          )}

          {!isLoading && result && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Classification Badges */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Audit Result</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Calculation ref: AL-NLP-{Math.floor(1000 + Math.random() * 9000)}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {result.isFallback ? (
                    <span className="badge badge-warning">
                      <AlertTriangle size={12} style={{ marginRight: '4px' }} /> Spend-Based Fallback
                    </span>
                  ) : (
                    <span className="badge badge-success">
                      <CheckCircle size={12} style={{ marginRight: '4px' }} /> Activity-Based
                    </span>
                  )}
                  <span className="badge badge-info">Confidence: {Math.round(result.confidence * 100)}%</span>
                </div>
              </div>

              {/* Carbon KPI */}
              <div style={{ background: 'var(--bg-surface-subtle)', padding: '1rem', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Calculated Carbon Output
                  </span>
                  <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--brand-primary)' }}>{result.co2e} <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-secondary)' }}>t CO2e</span></span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span 
                    className="badge" 
                    style={{ 
                      backgroundColor: `var(--scope-${result.scope === 'Scope 1' ? '1' : result.scope === 'Scope 2' ? '2' : '3'})`,
                      color: '#000',
                      fontWeight: 700
                    }}
                  >
                    {result.scope}
                  </span>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{result.category}</span>
                </div>
              </div>

              {/* Calculations audit info */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
                <div>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Ingested Activity:</span>{' '}
                  <span>{result.activityValue.toLocaleString()} {result.activityUnit}</span>
                </div>
                <div>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Assigned Emission Factor:</span>{' '}
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{result.emissionFactor} {result.factorUnit}</span>
                </div>
                <div>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Source Database:</span>{' '}
                  <span style={{ textDecoration: 'underline' }}>{result.factorSource}</span>
                </div>
                <div style={{ borderTop: '1px dashed var(--border-subtle)', paddingTop: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>AI Auditor Trail Reasoning:</span>
                  {result.explanation}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.05); }
        }
        .spinner {
          display: inline-block;
        }
      `}</style>
    </div>
  );
};
