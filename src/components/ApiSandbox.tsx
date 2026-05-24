import React, { useState } from 'react';
import { 
  Terminal, 
  Send, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle,
  Copy,
  Check
} from 'lucide-react';

interface RequestLog {
  timestamp: string;
  url: string;
  method: 'POST';
  idempotencyKey: string;
  status: number;
  cacheStatus: 'MISS' | 'HIT';
  requestBody: any;
  responseBody: any;
}

export const ApiSandbox: React.FC = () => {
  const [idempotencyKey, setIdempotencyKey] = useState("idemp-key-sme-83a19b0f");
  const [selectedPreset, setSelectedPreset] = useState<'diesel' | 'paper'>('diesel');
  const [isSending, setIsSending] = useState(false);
  const [logs, setLogs] = useState<RequestLog[]>([]);
  const [copiedKey, setCopiedKey] = useState(false);

  const presets = {
    diesel: {
      vendor: "Metro Fuels Ltd.",
      description: "Diesel fuel purchase for heavy backup generators - 1,500 liters",
      amount: 1950.00,
      currency: "USD",
      external_id: "TXN-84920"
    },
    paper: {
      vendor: "Apex Office Supplies",
      description: "Bulk purchase of stationary, print paper, and general office desks",
      amount: 1200.00,
      currency: "USD",
      external_id: "TXN-84924"
    }
  };

  const generateNewKey = () => {
    const randomHex = Math.random().toString(16).substring(2, 10);
    setIdempotencyKey(`idemp-key-sme-${randomHex}`);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(idempotencyKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleSend = () => {
    setIsSending(true);

    setTimeout(() => {
      const activePayload = presets[selectedPreset];
      const existingLog = logs.find(l => l.idempotencyKey === idempotencyKey);
      
      let responseBody: any;
      let status: number;
      let cacheStatus: 'MISS' | 'HIT';

      if (existingLog) {
        // Idempotent cache HIT
        status = 200;
        cacheStatus = 'HIT';
        responseBody = {
          ...existingLog.responseBody,
          _metadata: {
            idempotency_cached: true,
            cached_at: existingLog.timestamp,
            serving_node: "aeroledger-api-edge-3"
          }
        };
      } else {
        // Cache MISS - Fresh Calculation
        status = 201;
        cacheStatus = 'MISS';
        
        const isDiesel = selectedPreset === 'diesel';
        const co2e = isDiesel ? 4.02 : 0.294;
        const scope = isDiesel ? "Scope 1" : "Scope 3";
        const category = isDiesel ? "Stationary Combustion" : "Category 1: Purchased Goods & Services";
        const factor = isDiesel ? "2.68 kg CO2e / Liter" : "0.245 kg CO2e / USD Spend";

        responseBody = {
          success: true,
          calculation_id: `calc_${Math.random().toString(36).substring(2, 12)}`,
          transaction_id: `txn_${Math.random().toString(36).substring(2, 12)}`,
          external_txn_id: activePayload.external_id,
          calculation: {
            scope: scope,
            category: category,
            co2e_metric_tons: co2e,
            emission_factor: factor,
            is_fallback: !isDiesel,
            nlp_confidence_score: isDiesel ? 0.98 : 0.74
          },
          audit_signature: `sha256:${Math.random().toString(16).substring(2, 32)}`,
          created_at: new Date().toISOString()
        };
      }

      const newLog: RequestLog = {
        timestamp: new Date().toLocaleTimeString(),
        url: "/api/v1/ledger-items",
        method: 'POST',
        idempotencyKey: idempotencyKey,
        status: status,
        cacheStatus: cacheStatus,
        requestBody: activePayload,
        responseBody: responseBody
      };

      setLogs(prev => [newLog, ...prev]);
      setIsSending(false);
    }, 800);
  };

  const clearLogs = () => setLogs([]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.25rem' }}>
          API Sandbox & <span className="text-brand glow-text">Idempotency</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Interact with AeroLedger's API endpoints. Test idempotency keys to ensure network retries never double-count carbon emissions.
        </p>
      </div>

      <div className="grid-3" style={{ gridTemplateColumns: '1.2fr 1.8fr' }}>
        {/* API Form Controller */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>Request Parameters</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Set API headers and request payload.</p>
          </div>

          {/* Preset Ingestion Selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Select Ingestion Payload</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn"
                onClick={() => setSelectedPreset('diesel')}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  fontSize: '0.8rem',
                  backgroundColor: selectedPreset === 'diesel' ? 'var(--bg-surface-subtle)' : 'transparent',
                  border: selectedPreset === 'diesel' ? '1px solid var(--brand-primary)' : '1px solid var(--border-subtle)',
                  color: selectedPreset === 'diesel' ? 'var(--text-primary)' : 'var(--text-secondary)'
                }}
              >
                Diesel Purchase
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setSelectedPreset('paper')}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  fontSize: '0.8rem',
                  backgroundColor: selectedPreset === 'paper' ? 'var(--bg-surface-subtle)' : 'transparent',
                  border: selectedPreset === 'paper' ? '1px solid var(--brand-primary)' : '1px solid var(--border-subtle)',
                  color: selectedPreset === 'paper' ? 'var(--text-primary)' : 'var(--text-secondary)'
                }}
              >
                Office Desks Spend
              </button>
            </div>
          </div>

          {/* Idempotency Key Setup */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="idemp-key" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Idempotency-Key Header
              </label>
              <button 
                onClick={generateNewKey}
                style={{ fontSize: '0.75rem', color: 'var(--brand-primary)', fontWeight: 600, cursor: 'pointer' }}
              >
                Generate New
              </button>
            </div>
            
            <div style={{ display: 'flex', gap: '0.25rem' }}>
              <input
                id="idemp-key"
                type="text"
                value={idempotencyKey}
                onChange={e => setIdempotencyKey(e.target.value)}
                className="input-field"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', padding: '0.5rem' }}
              />
              <button
                onClick={copyToClipboard}
                className="btn btn-secondary"
                style={{ padding: '0.5rem' }}
                title="Copy Idempotency Key"
              >
                {copiedKey ? <Check size={16} style={{ color: 'var(--success)' }} /> : <Copy size={16} />}
              </button>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Using the same key simulates network retry scenarios. Re-sending will result in a cached response.
            </p>
          </div>

          {/* Dispatch Button */}
          <button
            onClick={handleSend}
            disabled={isSending}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            {isSending ? (
              <>
                <RefreshCw className="spinner" size={16} style={{ animation: 'spin 1.5s linear infinite' }} />
                Sending API Request...
              </>
            ) : (
              <>
                <Send size={16} /> POST Ingest Request
              </>
            )}
          </button>
        </div>

        {/* Code Terminal Display */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '400px', backgroundColor: 'var(--bg-app)' }}>
          {/* Terminal Title Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 600 }}>
              <Terminal size={16} className="text-brand" /> Interactive Shell Console
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                onClick={clearLogs}
                style={{ fontSize: '0.75rem', color: 'var(--text-muted)', cursor: 'pointer' }}
                disabled={logs.length === 0}
              >
                Clear Output
              </button>
            </div>
          </div>

          {/* Output Logs Scroll Area */}
          <div style={{ flexGrow: 1, overflowY: 'auto', maxHeight: '420px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {logs.length === 0 ? (
              <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <code style={{ fontFamily: 'var(--font-mono)' }}>curl -X POST "/api/v1/ledger-items" \</code>
                <code style={{ fontFamily: 'var(--font-mono)', paddingLeft: '20px' }}>-H "Authorization: Bearer $JWT_TOKEN" \</code>
                <code style={{ fontFamily: 'var(--font-mono)', paddingLeft: '20px' }}>-H "Idempotency-Key: {idempotencyKey}"</code>
                <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Click "POST Ingest Request" to initiate.</p>
              </div>
            ) : (
              logs.map((log, idx) => (
                <div key={idx} style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {/* Status header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>[{log.timestamp}]</span>
                      <span style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--brand-secondary)' }}>POST {log.url}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span 
                        style={{ 
                          fontSize: '0.8rem', 
                          fontWeight: 700, 
                          color: log.status === 201 ? 'var(--success)' : 'var(--warning)' 
                        }}
                      >
                        HTTP {log.status}
                      </span>
                      <span 
                        className={`badge ${log.cacheStatus === 'HIT' ? 'badge-warning' : 'badge-success'}`}
                        style={{ fontSize: '0.7rem' }}
                      >
                        Cache {log.cacheStatus}
                      </span>
                    </div>
                  </div>

                  {/* Idempotency Alert description */}
                  {log.cacheStatus === 'HIT' ? (
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'flex-start', background: 'oklch(from var(--warning) l c h / 0.05)', border: '1px solid oklch(from var(--warning) l c h / 0.15)', padding: '0.5rem', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--warning)', lineHeight: '1.4' }}>
                      <AlertCircle size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
                      <span>
                        <strong>Idempotent Protection Triggered:</strong> Subapase calculations match cache for key <code>{log.idempotencyKey}</code>. Returned cached response. Prevents duplicate carbon accounting entries in compliance database.
                      </span>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'flex-start', background: 'oklch(from var(--success) l c h / 0.05)', border: '1px solid oklch(from var(--success) l c h / 0.15)', padding: '0.5rem', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--success)', lineHeight: '1.4' }}>
                      <CheckCircle size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
                      <span>
                        <strong>Fresh Processing Completed:</strong> Unique API key ingested. Mapped transaction and committed record to Supabase database.
                      </span>
                    </div>
                  )}

                  {/* JSON Code body toggles */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '0.5rem' }}>
                    <div>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>Headers Sent</span>
                      <pre style={{ background: 'var(--bg-surface)', padding: '0.4rem', borderRadius: '4px', border: '1px solid var(--border-subtle)', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', overflowX: 'auto' }}>
{`Idempotency-Key: ${log.idempotencyKey}
Content-Type: application/json
Authorization: Bearer eyJhbGci...`}
                      </pre>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>Response JSON</span>
                      <pre style={{ background: 'var(--bg-surface)', padding: '0.4rem', borderRadius: '4px', border: '1px solid var(--border-subtle)', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--brand-primary)', overflowX: 'auto', maxHeight: '120px' }}>
                        <code>{JSON.stringify(log.responseBody, null, 2)}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
