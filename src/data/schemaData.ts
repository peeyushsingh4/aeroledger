export interface SchemaTable {
  tableName: string;
  description: string;
  ddl: string;
  rlsPolicies: {
    name: string;
    action: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'ALL';
    definition: string;
    description: string;
  }[];
}

export const supabaseSchema: SchemaTable[] = [
  {
    tableName: "tenants",
    description: "Stores small-and-medium enterprises (SMEs) accounts, managing their billing status, default currencies, and metadata.",
    ddl: `CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name VARCHAR(255) NOT NULL,
  default_currency CHAR(3) DEFAULT 'USD',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);`,
    rlsPolicies: [
      {
        name: "tenants_read_own",
        action: "SELECT",
        definition: "USING (id = (auth.jwt() ->> 'tenant_id')::uuid)",
        description: "Enables users to view only their own tenant profile."
      },
      {
        name: "tenants_write_own",
        action: "UPDATE",
        definition: "USING (id = (auth.jwt() ->> 'tenant_id')::uuid)",
        description: "Allows authenticated admins of the tenant to update settings."
      }
    ]
  },
  {
    tableName: "ledgers",
    description: "Represents OAuth connection credentials and sync sync states for integrated bookkeeping platforms (Tally, QuickBooks, Zoho).",
    ddl: `CREATE TABLE ledgers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
  platform VARCHAR(50) NOT NULL, -- 'QuickBooks', 'Tally', 'Zoho Books'
  connection_status VARCHAR(50) NOT NULL, -- 'ACTIVE', 'REVOKED', 'EXPIRED'
  sync_frequency VARCHAR(20) DEFAULT 'DAILY',
  last_synced_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);`,
    rlsPolicies: [
      {
        name: "ledgers_tenant_isolation",
        action: "ALL",
        definition: "USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid)",
        description: "Isolates ledger integration credentials by tenant."
      }
    ]
  },
  {
    tableName: "transactions",
    description: "Ingested raw ledger transaction entries from OAuth accounting sources. Immutable once synchronized.",
    ddl: `CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
  ledger_id UUID REFERENCES ledgers(id) ON DELETE SET NULL,
  external_txn_id VARCHAR(100) NOT NULL, -- Transaction ID in external platform
  transaction_date DATE NOT NULL,
  vendor VARCHAR(255),
  description TEXT NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  currency CHAR(3) NOT NULL,
  hash_signature CHAR(64) NOT NULL, -- For cryptographic audit integrity
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE (tenant_id, external_txn_id) -- Prevents duplicate ingestions
);`,
    rlsPolicies: [
      {
        name: "transactions_tenant_isolation",
        action: "ALL",
        definition: "USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid)",
        description: "Ensures financial transactions are strictly segregated by tenant."
      }
    ]
  },
  {
    tableName: "calculations",
    description: "Stores computed CO2e greenhouse gas metrics for each transaction, tracking classifications, emission factors, and auditor trails.",
    ddl: `CREATE TABLE calculations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
  transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE NOT NULL UNIQUE,
  scope VARCHAR(10) CHECK (scope IN ('Scope 1', 'Scope 2', 'Scope 3')) NOT NULL,
  category VARCHAR(150) NOT NULL,
  activity_data_value DECIMAL(12, 4),
  activity_data_unit VARCHAR(50),
  emission_factor_value DECIMAL(12, 6) NOT NULL,
  emission_factor_unit VARCHAR(100) NOT NULL,
  emission_factor_source VARCHAR(255) NOT NULL,
  co2e_metric_tons DECIMAL(12, 6) NOT NULL,
  is_fallback BOOLEAN DEFAULT FALSE NOT NULL,
  nlp_confidence_score DECIMAL(5, 4) NOT NULL,
  idempotency_key VARCHAR(128) UNIQUE, -- Guarantees retry safety
  auditor_notes TEXT,
  calculated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);`,
    rlsPolicies: [
      {
        name: "calculations_tenant_isolation",
        action: "ALL",
        definition: "USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid)",
        description: "Isolates audit-ready CO2e calculations strictly by tenant ID."
      }
    ]
  },
  {
    tableName: "audit_logs",
    description: "Tracks any modifications, manual overrides, or exports performed on calculations for strict compliance reporting.",
    ddl: `CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
  performed_by_user_id UUID NOT NULL,
  action VARCHAR(100) NOT NULL, -- 'MANUAL_OVERRIDE', 'REPORT_EXPORT', 'API_RECLASSIFY'
  target_table VARCHAR(100) NOT NULL,
  target_id UUID NOT NULL,
  old_data JSONB,
  new_data JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);`,
    rlsPolicies: [
      {
        name: "audit_logs_read_only",
        action: "SELECT",
        definition: "USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid)",
        description: "Allows compliance auditors to view audit logs."
      },
      {
        name: "audit_logs_write_only",
        action: "INSERT",
        definition: "WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid)",
        description: "Allows inserting log records, but prevents updating or deleting existing logs."
      }
    ]
  }
];

export const rlsExplanation = `
### Supabase Row-Level Security (RLS) Mechanics

AeroLedger relies on strict **Row-Level Security (RLS)** in PostgreSQL to enforce multi-tenant isolation.
Every API request from a client is authenticated via Supabase Auth, which yields a cryptographically verified JWT.

1. **JWT Custom Claims**:
   The JWT contains a custom \`tenant_id\` claim inject by Supabase hooks, representing the company profile.

2. **Policy Invocations**:
   Whenever a query is executed, PostgreSQL evaluates the rule:
   \`(tenant_id = (auth.jwt() ->> 'tenant_id')::uuid)\`
   If the rows do not match, they are silently filtered out at the database level.

3. **Performance Optimization**:
   Every table is indexed on the tenant-isolating column (\`tenant_id\`) to ensure that RLS evaluations have negligible performance overhead:
   \`CREATE INDEX idx_transactions_tenant ON transactions(tenant_id);\`
`;
