import React, { useState, useEffect } from 'react';
import { supabaseSchema } from '../data/schemaData';
import type { SchemaTable } from '../data/schemaData';
import type { Transaction } from '../data/mockTransactions';
import type { AuditLogEntry } from '../App';
import { 
  Database, 
  ShieldCheck, 
  Lock, 
  Code,
  Sliders,
  CheckCircle2,
  ListFilter,
  UserCheck
} from 'lucide-react';

interface DatabaseExplorerProps {
  transactions: Transaction[];
  onUpdateTransaction: (updated: Transaction) => void;
  auditLogs: AuditLogEntry[];
  onCreateAuditLog: (log: AuditLogEntry) => void;
}

export const DatabaseExplorer: React.FC<DatabaseExplorerProps> = ({ 
  transactions, 
  onUpdateTransaction, 
  auditLogs, 
  onCreateAuditLog 
}) => {
  const [activeTab, setActiveTab] = useState<'audit' | 'schema' | 'rls'>('audit');
  const [selectedTxn, setSelectedTxn] = useState<Transaction>(transactions[0] || {} as Transaction);
  const [selectedTable, setSelectedTable] = useState<SchemaTable>(supabaseSchema[2]); // Default 'transactions'

  // Auditor Override Form States
  const [overrideScope, setOverrideScope] = useState<'Scope 1' | 'Scope 2' | 'Scope 3'>('Scope 1');
  const [overrideCategory, setOverrideCategory] = useState('');
  const [overrideCo2e, setOverrideCo2e] = useState(0);
  const [overrideJustification, setOverrideJustification] = useState('');
  const [showOverridePanel, setShowOverridePanel] = useState(false);
  const [overrideSuccess, setOverrideSuccess] = useState(false);

  // Sync form state when active transaction changes
  useEffect(() => {
    if (selectedTxn && selectedTxn.classification) {
      setOverrideScope(selectedTxn.classification.scope);
      setOverrideCategory(selectedTxn.classification.category);
      setOverrideCo2e(selectedTxn.classification.co2e);
      setOverrideJustification('');
      setShowOverridePanel(false);
      setOverrideSuccess(false);
    }
  }, [selectedTxn]);

  const handleCommitOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideJustification.trim()) return;

    // Create updated transaction
    const updatedTxn: Transaction = {
      ...selectedTxn,
      classification: {
        ...selectedTxn.classification,
        scope: overrideScope,
        category: overrideCategory,
        co2e: overrideCo2e,
        auditorNotes: `OVERRIDDEN BY AUDITOR: ${overrideJustification} | Prev Scope: ${selectedTxn.classification.scope}, Prev CO2e: ${selectedTxn.classification.co2e} t.`
      }
    };

    // Commit to state
    onUpdateTransaction(updatedTxn);
    
    // Select the newly updated transaction locally
    setSelectedTxn(updatedTxn);

    // Create log in audit_logs
    const logId = `LOG-${Math.floor(10000 + Math.random() * 90000)}`;
    const timestampStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
    
    onCreateAuditLog({
      id: logId,
      timestamp: timestampStr,
      action: "MANUAL_OVERRIDE",
      performedBy: "Compliance Auditor (ID-8402)",
      details: `Modified calculation for ${selectedTxn.id}: Scope ${selectedTxn.classification.scope} -> ${overrideScope}, Carbon ${selectedTxn.classification.co2e} t -> ${overrideCo2e} t. Justification: "${overrideJustification}"`
    });

    setOverrideSuccess(true);
    setTimeout(() => {
      setOverrideSuccess(false);
      setShowOverridePanel(false);
    }, 1500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.25rem' }}>
          Database & RLS <span className="text-brand glow-text">Explorer</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Audit-ready Supabase PostgreSQL schema with strict Row-Level Security (RLS) and transaction cryptographic isolation.
        </p>
      </div>

      {/* Explorer Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem' }}>
        <button
          onClick={() => setActiveTab('audit')}
          className="btn"
          style={{ 
            backgroundColor: activeTab === 'audit' ? 'var(--bg-surface-subtle)' : 'transparent',
            color: activeTab === 'audit' ? 'var(--brand-primary)' : 'var(--text-secondary)',
            border: activeTab === 'audit' ? '1px solid var(--border-strong)' : '1px solid transparent',
            padding: '0.5rem 1rem',
            fontSize: '0.9rem',
            borderRadius: '6px'
          }}
        >
          <Database size={16} /> Compliance Audit Trail
        </button>
        <button
          onClick={() => setActiveTab('schema')}
          className="btn"
          style={{ 
            backgroundColor: activeTab === 'schema' ? 'var(--bg-surface-subtle)' : 'transparent',
            color: activeTab === 'schema' ? 'var(--brand-primary)' : 'var(--text-secondary)',
            border: activeTab === 'schema' ? '1px solid var(--border-strong)' : '1px solid transparent',
            padding: '0.5rem 1rem',
            fontSize: '0.9rem',
            borderRadius: '6px'
          }}
        >
          <Code size={16} /> Schema DDL Viewer
        </button>
        <button
          onClick={() => setActiveTab('rls')}
          className="btn"
          style={{ 
            backgroundColor: activeTab === 'rls' ? 'var(--bg-surface-subtle)' : 'transparent',
            color: activeTab === 'rls' ? 'var(--brand-primary)' : 'var(--text-secondary)',
            border: activeTab === 'rls' ? '1px solid var(--border-strong)' : '1px solid transparent',
            padding: '0.5rem 1rem',
            fontSize: '0.9rem',
            borderRadius: '6px'
          }}
        >
          <ShieldCheck size={16} /> RLS Security Policies
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'audit' && (
        <div className="grid-3" style={{ gridTemplateColumns: '1.1fr 1.9fr' }}>
          
          {/* Left Panel: Ledger Ingested List & Audit Logs History */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxHeight: '550px' }}>
            
            {/* Transactions Ingest List */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flexGrow: 1, overflowY: 'auto' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Ingested Ledger Items</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {transactions.map(t => (
                  <div 
                    key={t.id} 
                    onClick={() => setSelectedTxn(t)}
                    style={{ 
                      padding: '0.75rem', 
                      borderRadius: '8px', 
                      background: selectedTxn.id === t.id ? 'var(--bg-surface-subtle)' : 'transparent',
                      border: selectedTxn.id === t.id ? '1px solid var(--brand-primary)' : '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{t.id}</span>
                      <span className="badge" style={{ backgroundColor: 'var(--bg-surface-subtle)', fontSize: '0.7rem' }}>
                        {t.ledgerPlatform}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {t.vendor}
                    </span>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <span>{t.date}</span>
                      <span style={{ fontWeight: 600, color: 'var(--brand-primary)' }}>{t.classification.co2e} t CO2e</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audit Logs History Box */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '220px', overflowY: 'auto' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <ListFilter size={16} className="text-brand" /> Database Audit Logs (SQL)
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.75rem' }}>
                {auditLogs.map(log => (
                  <div key={log.id} style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.4rem', lineHeight: '1.4' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                      <span style={{ color: 'var(--brand-secondary)' }}>{log.action}</span>
                      <span style={{ color: 'var(--text-muted)' }}>{log.timestamp.split(' ')[1] || log.timestamp}</span>
                    </div>
                    <p style={{ color: 'var(--text-primary)', marginBlock: '0.15rem' }}>{log.details}</p>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                      <UserCheck size={10} /> {log.performedBy}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Panel: Audit Trail Details & Auditor Override */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', overflowY: 'auto', maxHeight: '550px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem' }}>
              <div>
                <span className="badge badge-info" style={{ marginBottom: '0.25rem' }}>Audit Trail</span>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Audit Logs for {selectedTxn.id}</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Security Scope:</span>
                <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Lock size={12} /> Row-Level Secured
                </span>
              </div>
            </div>

            {selectedTxn && selectedTxn.classification ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                {/* source & value */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'var(--bg-surface-subtle)', padding: '0.85rem', borderRadius: '8px' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>FINANCIAL SOURCE</span>
                    <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>{selectedTxn.ledgerPlatform} API Ingest</span>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Vendor: {selectedTxn.vendor}</span>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>TRANSACTION VALUE</span>
                    <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>${selectedTxn.amount.toFixed(2)} {selectedTxn.currency}</span>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Date Incurred: {selectedTxn.date}</span>
                  </div>
                </div>

                {/* Ingested Description */}
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', fontWeight: 600, marginBottom: '0.25rem' }}>RAW LEDGER LINE ITEM DESCRIPTION</span>
                  <p style={{ fontSize: '0.85rem', padding: '0.75rem', background: 'var(--bg-surface-subtle)', borderRadius: '6px', border: '1px solid var(--border-subtle)', fontFamily: 'var(--font-mono)' }}>
                    "{selectedTxn.description}"
                  </p>
                </div>

                {/* Calculation Details */}
                <div className="grid-2" style={{ gap: '1rem' }}>
                  <div style={{ padding: '0.75rem', background: 'var(--bg-surface-subtle)', borderRadius: '8px', borderLeft: `3px solid var(--scope-${selectedTxn.classification.scope === 'Scope 1' ? '1' : selectedTxn.classification.scope === 'Scope 2' ? '2' : '3'})` }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>GHG PROTOCOL CLASS</span>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{selectedTxn.classification.scope}</span>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{selectedTxn.classification.category}</span>
                  </div>
                  
                  <div style={{ padding: '0.75rem', background: 'var(--bg-surface-subtle)', borderRadius: '8px' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>EMISSION CO2e METRIC</span>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--brand-primary)' }}>{selectedTxn.classification.co2e} t CO2e</span>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Factor: {selectedTxn.classification.emissionFactor}</span>
                  </div>
                </div>

                {/* Database Key Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>RLS Multi-Tenant ID:</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--success)' }}>tenant_id = db59ca2a-48ac-4830-a92c-90cf729e5e31</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Auditor Verification Note:</span>
                    <span style={{ color: 'var(--text-primary)', textAlign: 'right' }}>{selectedTxn.classification.auditorNotes}</span>
                  </div>
                </div>

                {/* manual auditor override tool */}
                <div style={{ borderTop: '1px dashed var(--border-subtle)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                  {!showOverridePanel ? (
                    <button
                      onClick={() => setShowOverridePanel(true)}
                      className="btn btn-secondary"
                      style={{ width: '100%', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                      <Sliders size={14} /> Initiate Auditor Classification Override
                    </button>
                  ) : (
                    <form onSubmit={handleCommitOverride} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', background: 'var(--bg-surface-subtle)', padding: '1.25rem', borderRadius: '8px', border: '1px solid var(--border-strong)' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Sliders size={16} className="text-brand" /> Auditor Manual Override Form
                      </h4>

                      {overrideSuccess ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontSize: '0.85rem', fontWeight: 600, padding: '0.5rem', border: '1px solid var(--success)', borderRadius: '4px', background: 'oklch(from var(--success) l c h / 0.05)' }}>
                          <CheckCircle2 size={16} /> Override Committed successfully! Recalculating dashboard...
                        </div>
                      ) : (
                        <>
                          {/* Scope Select */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '0.75rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>GHG Scope</label>
                              <select
                                value={overrideScope}
                                onChange={e => setOverrideScope(e.target.value as any)}
                                className="input-field"
                                style={{ padding: '0.4rem', fontSize: '0.8rem' }}
                              >
                                <option value="Scope 1">Scope 1 (Direct)</option>
                                <option value="Scope 2">Scope 2 (Electricity)</option>
                                <option value="Scope 3">Scope 3 (Supply Chain)</option>
                              </select>
                            </div>

                            {/* CO2e input */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>CO2e Emissions (Metric Tons)</label>
                              <input
                                type="number"
                                step="0.01"
                                value={overrideCo2e}
                                onChange={e => setOverrideCo2e(Math.max(0, parseFloat(e.target.value) || 0))}
                                className="input-field"
                                style={{ padding: '0.4rem', fontSize: '0.8rem' }}
                                required
                              />
                            </div>
                          </div>

                          {/* Category input */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Activity Category Description</label>
                            <input
                              type="text"
                              value={overrideCategory}
                              onChange={e => setOverrideCategory(e.target.value)}
                              className="input-field"
                              style={{ padding: '0.4rem', fontSize: '0.8rem' }}
                              required
                            />
                          </div>

                          {/* Justification Textarea */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Auditor Override Justification</label>
                            <textarea
                              value={overrideJustification}
                              onChange={e => setOverrideJustification(e.target.value)}
                              placeholder="Describe why this transaction is being reclassified (e.g. verified utility invoice matches Scope 2 conversion factors)..."
                              rows={2}
                              className="input-field"
                              style={{ padding: '0.4rem', fontSize: '0.8rem', resize: 'none' }}
                              required
                            />
                          </div>

                          {/* Actions */}
                          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                            <button
                              type="button"
                              onClick={() => setShowOverridePanel(false)}
                              className="btn btn-secondary"
                              style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem' }}
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="btn btn-primary"
                              style={{ flex: 1.5, padding: '0.4rem', fontSize: '0.8rem' }}
                              disabled={!overrideJustification.trim()}
                            >
                              Commit Override
                            </button>
                          </div>
                        </>
                      )}
                    </form>
                  )}
                </div>

              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No transaction ingested.</p>
            )}

          </div>
        </div>
      )}

      {activeTab === 'schema' && (
        <div className="grid-3" style={{ gridTemplateColumns: '1fr 2.0fr' }}>
          {/* Table List */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '500px', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Database Tables</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {supabaseSchema.map(table => (
                <button
                  key={table.tableName}
                  onClick={() => setSelectedTable(table)}
                  className="btn"
                  style={{
                    justifyContent: 'flex-start',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    background: selectedTable.tableName === table.tableName ? 'var(--bg-surface-subtle)' : 'transparent',
                    border: selectedTable.tableName === table.tableName ? '1px solid var(--brand-primary)' : '1px solid var(--border-subtle)',
                    color: selectedTable.tableName === table.tableName ? 'var(--text-primary)' : 'var(--text-secondary)',
                    textAlign: 'left'
                  }}
                >
                  <Database size={16} style={{ color: selectedTable.tableName === table.tableName ? 'var(--brand-primary)' : 'var(--text-muted)' }} />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{table.tableName}</span>
                </button>
              ))}
            </div>
          </div>

          {/* DDL Viewer Panel */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Table DDL: <span className="text-brand">{selectedTable.tableName}</span></h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{selectedTable.description}</p>
            </div>

            <div style={{ position: 'relative' }}>
              <pre style={{ 
                background: 'var(--bg-surface-subtle)', 
                color: 'var(--text-primary)', 
                padding: '1.25rem', 
                borderRadius: '8px', 
                border: '1px solid var(--border-subtle)', 
                fontSize: '0.85rem', 
                fontFamily: 'var(--font-mono)', 
                overflowX: 'auto',
                lineHeight: 1.5
              }}>
                <code>{selectedTable.ddl}</code>
              </pre>
            </div>

            {/* RLS Policies */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>Active RLS Policies ({selectedTable.rlsPolicies.length})</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {selectedTable.rlsPolicies.map((p, idx) => (
                  <div key={idx} style={{ border: '1px solid var(--border-subtle)', padding: '0.75rem', borderRadius: '6px', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                      <span style={{ fontWeight: 700, color: 'var(--brand-secondary)' }}>{p.name}</span>
                      <span className="badge badge-success">{p.action}</span>
                    </div>
                    <code style={{ display: 'block', padding: '0.4rem', background: 'var(--bg-surface-subtle)', borderRadius: '4px', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--warning)', marginBlock: '0.4rem' }}>
                      {p.definition}
                    </code>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{p.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'rls' && (
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.25rem' }}>Multi-Tenant Row-Level Security Isolation</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>How AeroLedger guarantees auditor trust and data privacy at the relational level.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr', gap: '2rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.9rem', lineHeight: 1.6 }}>
              <div style={{ padding: '1rem', background: 'var(--bg-surface-subtle)', borderLeft: '4px solid var(--success)', borderRadius: '4px' }}>
                <h4 style={{ fontWeight: 700, marginBottom: '0.25rem', color: 'var(--success)' }}>Auditor Trust Boundary</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  By implementing Row-Level Security (RLS) at the database layer rather than relying on application code filters, we make it mathematically impossible for one tenant to leak data into another, satisfying strict SOC2 and ESG verification criteria.
                </p>
              </div>

              <div style={{ padding: '1rem', background: 'var(--bg-surface-subtle)', borderLeft: '4px solid var(--brand-secondary)', borderRadius: '4px' }}>
                <h4 style={{ fontWeight: 700, marginBottom: '0.25rem', color: 'var(--brand-secondary)' }}>Supabase Auth Integration</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Supabase Auth maps user logins to a global schema. JWT tokens are verified using ECDSA encryption, certifying that the token credentials contain the valid tenant signatures.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ 
                background: 'var(--bg-surface-subtle)', 
                border: '1px solid var(--border-subtle)', 
                borderRadius: '8px', 
                padding: '1rem',
                fontSize: '0.85rem',
                color: 'var(--text-primary)',
                lineHeight: 1.5
              }}>
                <h4 style={{ fontWeight: 700, borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <ShieldCheck size={16} className="text-brand" /> PostgreSQL Security DDL Example
                </h4>
                <pre style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--warning)', overflowX: 'auto' }}>
{`-- Enable Row Level Security
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Create policy matching JWT token tenant
CREATE POLICY tenant_isolation_policy ON transactions
  FOR ALL
  USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid)
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);`}
                </pre>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                *Note: The \`USING\` clause filters rows on SELECT, UPDATE, and DELETE. The \`WITH CHECK\` clause validates that newly created/updated records match the tenant context.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
