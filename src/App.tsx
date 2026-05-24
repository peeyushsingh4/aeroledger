import { useState, useEffect } from 'react';
import { Dashboard } from './components/Dashboard';
import { ClassificationSandbox } from './components/ClassificationSandbox';
import { DatabaseExplorer } from './components/DatabaseExplorer';
import { ApiSandbox } from './components/ApiSandbox';
import { mockTransactions } from './data/mockTransactions';
import type { Transaction } from './data/mockTransactions';
import { 
  LayoutDashboard, 
  Bot, 
  Database, 
  Terminal, 
  Sun, 
  Moon, 
  ArrowRightLeft,
  CheckCircle2,
  Lock,
  ChevronRight
} from 'lucide-react';
import './App.css';

type TabType = 'dashboard' | 'classification' | 'database' | 'api';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  performedBy: string;
  details: string;
}

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(true);
  
  // Lifted transaction state
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  
  // Lifted simulated database audit log state
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([
    {
      id: "LOG-10029",
      timestamp: "2026-05-24 11:15:20",
      action: "API_INGESTION",
      performedBy: "OAuth Sync Agent (Tally)",
      details: "Successfully ingested and verified 3 ledger entries from Tally Books. Cryptographic hash certified."
    },
    {
      id: "LOG-10030",
      timestamp: "2026-05-24 12:42:05",
      action: "API_INGESTION",
      performedBy: "OAuth Sync Agent (QuickBooks)",
      details: "Ingested 2 ledger items from QuickBooks. Mapped Scope 3 Category 1 with spend-based EEIO fallback."
    }
  ]);

  // Synchronize theme
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.style.colorScheme = 'dark';
      document.body.classList.add('dark-theme');
      document.body.classList.remove('light-theme');
    } else {
      root.style.colorScheme = 'light';
      document.body.classList.add('light-theme');
      document.body.classList.remove('dark-theme');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  // Transaction Update Handler (Auditor Override)
  const handleUpdateTransaction = (updatedTxn: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === updatedTxn.id ? updatedTxn : t));
  };

  // Audit Log Creation Handler
  const handleCreateAuditLog = (newLog: AuditLogEntry) => {
    setAuditLogs(prev => [newLog, ...prev]);
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        {/* Brand Identity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            borderRadius: '10px', 
            backgroundColor: 'var(--brand-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-glow)'
          }}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="var(--bg-app)" strokeWidth="2.5">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1 }}>Aero<span className="text-brand glow-text">Ledger</span></h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>CARBON ACCOUNTING API</span>
          </div>
        </div>

        {/* Sidebar Navigation Links */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <button
            onClick={() => setActiveTab('dashboard')}
            className="btn"
            style={{
              justifyContent: 'flex-start',
              padding: '0.8rem 1rem',
              borderRadius: '8px',
              backgroundColor: activeTab === 'dashboard' ? 'var(--bg-surface-subtle)' : 'transparent',
              border: activeTab === 'dashboard' ? '1px solid var(--border-strong)' : '1px solid transparent',
              color: activeTab === 'dashboard' ? 'var(--brand-primary)' : 'var(--text-secondary)'
            }}
          >
            <LayoutDashboard size={18} />
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Dashboard</span>
            {activeTab === 'dashboard' && <ChevronRight size={16} style={{ marginLeft: 'auto' }} />}
          </button>

          <button
            onClick={() => setActiveTab('classification')}
            className="btn"
            style={{
              justifyContent: 'flex-start',
              padding: '0.8rem 1rem',
              borderRadius: '8px',
              backgroundColor: activeTab === 'classification' ? 'var(--bg-surface-subtle)' : 'transparent',
              border: activeTab === 'classification' ? '1px solid var(--border-strong)' : '1px solid transparent',
              color: activeTab === 'classification' ? 'var(--brand-primary)' : 'var(--text-secondary)'
            }}
          >
            <Bot size={18} />
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>AI Classification</span>
            {activeTab === 'classification' && <ChevronRight size={16} style={{ marginLeft: 'auto' }} />}
          </button>

          <button
            onClick={() => setActiveTab('database')}
            className="btn"
            style={{
              justifyContent: 'flex-start',
              padding: '0.8rem 1rem',
              borderRadius: '8px',
              backgroundColor: activeTab === 'database' ? 'var(--bg-surface-subtle)' : 'transparent',
              border: activeTab === 'database' ? '1px solid var(--border-strong)' : '1px solid transparent',
              color: activeTab === 'database' ? 'var(--brand-primary)' : 'var(--text-secondary)'
            }}
          >
            <Database size={18} />
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Database & RLS</span>
            {activeTab === 'database' && <ChevronRight size={16} style={{ marginLeft: 'auto' }} />}
          </button>

          <button
            onClick={() => setActiveTab('api')}
            className="btn"
            style={{
              justifyContent: 'flex-start',
              padding: '0.8rem 1rem',
              borderRadius: '8px',
              backgroundColor: activeTab === 'api' ? 'var(--bg-surface-subtle)' : 'transparent',
              border: activeTab === 'api' ? '1px solid var(--border-strong)' : '1px solid transparent',
              color: activeTab === 'api' ? 'var(--brand-primary)' : 'var(--text-secondary)'
            }}
          >
            <Terminal size={18} />
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>API Sandbox</span>
            {activeTab === 'api' && <ChevronRight size={16} style={{ marginLeft: 'auto' }} />}
          </button>
        </nav>

        {/* OAuth Integration Sync Status */}
        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem', background: 'var(--bg-surface-subtle)', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <ArrowRightLeft size={12} /> Bookkeeping OAuth Sync
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>QuickBooks</span>
              <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}>
                <CheckCircle2 size={12} /> Connected
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Tally Ledger</span>
              <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}>
                <CheckCircle2 size={12} /> Sync Active
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Zoho Books</span>
              <span style={{ color: 'var(--text-muted)' }}>Idle</span>
            </div>
          </div>
        </div>

        {/* Footer controls & theme switch */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            <Lock size={12} />
            <span>Multi-Tenant RLS</span>
          </div>
          
          <button 
            onClick={toggleTheme}
            className="btn btn-secondary"
            style={{ padding: '0.5rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title="Toggle Light/Dark Theme"
          >
            {isDarkMode ? <Sun size={14} style={{ color: 'var(--warning)' }} /> : <Moon size={14} />}
          </button>
        </div>
      </aside>

      {/* Main Content viewport */}
      <main style={{ padding: '2.5rem', overflowY: 'auto', height: '100dvh' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {activeTab === 'dashboard' && (
            <Dashboard transactions={transactions} />
          )}
          {activeTab === 'classification' && (
            <ClassificationSandbox />
          )}
          {activeTab === 'database' && (
            <DatabaseExplorer 
              transactions={transactions} 
              onUpdateTransaction={handleUpdateTransaction}
              auditLogs={auditLogs}
              onCreateAuditLog={handleCreateAuditLog}
            />
          )}
          {activeTab === 'api' && (
            <ApiSandbox />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
